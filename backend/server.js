const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const fs = require('node:fs');
require('dotenv').config();

const {
  client,
  dbPath,
  leadsCsvPath,
  getUserByEmail,
  getUserById,
  getUserByClerkId,
  createUser,
  upsertClerkUser,
  updateUserSkillProgress,
  saveWorkoutSession,
  getWorkoutHistory,
  getUserStats,
  saveLead,
  getLeads,
  recordPaymentAndGrantPro
} = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || (
  process.env.NODE_ENV === 'production'
    ? (() => { throw new Error('JWT_SECRET must be set in production'); })()
    : crypto.randomBytes(32).toString('hex')
);

const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.length > 0) {
      return callback(null, allowedOrigins.includes(origin));
    }
    if (/^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/i.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS origin not allowed'));
  }
}));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

const createRateLimiter = ({ windowMs, max }) => {
  const hits = new Map();
  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const record = hits.get(ip);
    if (!record || now > record.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (record.count >= max) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }
    record.count += 1;
    return next();
  };
};

const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 20 });
const leadLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10 });
const webhookLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 60 });

const isValidEmail = (email) => typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const EXPECTED_PLAN_PRICES = {
  hunter_pass: { INR: 499, USD: 19.99 },
  monarch_lifetime: { INR: 1499, USD: 49.99 },
};

// Verified Payment Webhook (raw body required for HMAC signature check)
app.post('/api/payments/webhook', webhookLimiter, express.raw({ type: 'application/json', limit: '100kb' }), async (req, res) => {
  try {
    const secret = process.env.PAYMENT_WEBHOOK_SECRET;
    if (!secret) {
      return res.status(503).json({ error: 'Payment webhook secret not configured' });
    }

    const sigHeader = req.headers['x-webhook-signature'] || req.headers['webhook-signature'] || '';
    if (!sigHeader || !Buffer.isBuffer(req.body)) {
      return res.status(401).json({ error: 'Missing webhook signature' });
    }

    const expectedSig = crypto.createHmac('sha256', secret).update(req.body).digest('hex');
    const providedBuf = Buffer.from(String(sigHeader).trim(), 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }

    const payload = JSON.parse(req.body.toString('utf8'));
    const { eventId, provider = 'gateway', orderId = '', email, tier, amount, currency } = payload;
    if (!eventId || !isValidEmail(email) || !EXPECTED_PLAN_PRICES[tier]) {
      return res.status(400).json({ error: 'Invalid payment webhook payload' });
    }

    const expectedAmount = EXPECTED_PLAN_PRICES[tier][currency];
    if (!expectedAmount || Number(amount) < expectedAmount) {
      return res.status(400).json({ error: 'Amount or currency mismatch' });
    }

    const result = await recordPaymentAndGrantPro({
      eventId: String(eventId),
      provider: String(provider),
      orderId: String(orderId),
      email,
      tier,
      amount: Number(amount),
      currency: String(currency),
    });

    return res.status(200).json({ received: true, ...result });
  } catch (error) {
    console.error('Payment webhook error:', error);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
});

app.use(express.json({ limit: '100kb' }));

const requireAdminKey = (req, res, next) => {
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) {
    return res.status(503).json({ error: 'Admin access is not configured' });
  }
  const provided = req.headers['x-admin-key'] || (req.headers['authorization'] || '').replace(/^Bearer\s+/i, '');
  if (!provided || provided !== adminKey) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Healthcheck
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    message: 'KAI Mastery API is running with Turso / LibSQL',
    database: {
      type: process.env.TURSO_DATABASE_URL ? 'Turso Cloud (LibSQL)' : 'Local SQLite (LibSQL)',
      target: process.env.TURSO_DATABASE_URL ? 'Remote Cloud' : dbPath
    }
  });
});

// Signup
app.post('/api/auth/signup', authLimiter, async (req, res) => {
  try {
    const { name, email, password, fitnessGoal, fitnessLevel } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (String(name).trim().length > 120 || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid name and email address' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await createUser({
      name: name.trim(),
      email: email.trim(),
      passwordHash,
      fitnessGoal: fitnessGoal || 'Calisthenics Mastery',
      fitnessLevel: fitnessLevel || 'Beginner'
    });

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      message: 'Account created successfully',
      user: newUser,
      token
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create account. Please try again.' });
  }
});

// Login
app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const safeUser = await getUserById(user.id);
    const token = jwt.sign(
      { id: safeUser.id, email: safeUser.email, name: safeUser.name },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      message: 'Logged in successfully',
      user: safeUser,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error during login' });
  }
});

// Clerk Authentication Sync (1-Tap Google / Apple / Email SSO)
app.post('/api/auth/clerk-sync', authLimiter, async (req, res) => {
  try {
    const clerkSecret = process.env.CLERK_SECRET_KEY;
    if (!clerkSecret) {
      return res.status(503).json({ error: 'Clerk verification is not configured on server' });
    }

    const authHeader = req.headers['authorization'];
    const clerkToken = (authHeader && authHeader.split(' ')[1]) || req.body?.clerkToken;
    if (!clerkToken) {
      return res.status(401).json({ error: 'Clerk session token required' });
    }

    const decodedHeader = jwt.decode(clerkToken, { complete: true });
    const kid = decodedHeader?.header?.kid;
    if (!kid) {
      return res.status(401).json({ error: 'Invalid Clerk token header' });
    }

    const jwksRes = await fetch('https://api.clerk.com/v1/jwks', {
      headers: { Authorization: `Bearer ${clerkSecret}` }
    });
    if (!jwksRes.ok) {
      return res.status(502).json({ error: 'Failed to verify Clerk signing keys' });
    }
    const { keys = [] } = await jwksRes.json();
    const jwk = keys.find((k) => k.kid === kid);
    if (!jwk) {
      return res.status(401).json({ error: 'Unknown Clerk signing key' });
    }

    const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    const verifiedPayload = jwt.verify(clerkToken, publicKey, { algorithms: ['RS256'] });
    const verifiedClerkId = verifiedPayload?.sub;
    if (!verifiedClerkId) {
      return res.status(401).json({ error: 'Invalid Clerk session subject' });
    }

    const clerkUserRes = await fetch(`https://api.clerk.com/v1/users/${encodeURIComponent(verifiedClerkId)}`, {
      headers: { Authorization: `Bearer ${clerkSecret}` }
    });
    if (!clerkUserRes.ok) {
      return res.status(401).json({ error: 'Failed to fetch verified Clerk user' });
    }
    const clerkUser = await clerkUserRes.json();
    const primaryEmailObj = (clerkUser.email_addresses || []).find(
      (e) => e.id === clerkUser.primary_email_address_id
    ) || clerkUser.email_addresses?.[0];
    const verifiedEmail = primaryEmailObj?.email_address;
    if (!verifiedEmail) {
      return res.status(400).json({ error: 'Verified Clerk email is required' });
    }

    const verifiedName = [clerkUser.first_name, clerkUser.last_name].filter(Boolean).join(' ') || req.body?.name || 'Athlete';
    const user = await upsertClerkUser({
      clerkId: verifiedClerkId,
      email: verifiedEmail.toLowerCase().trim(),
      name: verifiedName,
      avatarUrl: clerkUser.image_url || ''
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, clerkId: user.clerk_id },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      message: 'Clerk authentication synced successfully',
      user,
      token
    });
  } catch (error) {
    console.error('Clerk sync error:', error);
    res.status(500).json({ error: 'Failed to sync Clerk account' });
  }
});

// Get Current User Profile
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// Calibrate Calisthenics Skill Ladder from Diagnostic Questions
app.post('/api/skills/calibrate-ladder', authenticateToken, async (req, res) => {
  try {
    const { activeSkillId, masteredSkills } = req.body;

    if (typeof activeSkillId !== 'string' || !activeSkillId.trim() || activeSkillId.length > 64) {
      return res.status(400).json({ error: 'Valid activeSkillId is required' });
    }
    const safeMastered = Array.isArray(masteredSkills)
      ? masteredSkills.filter((s) => typeof s === 'string' && s.length <= 64).slice(0, 50)
      : [];

    const updatedUser = await updateUserSkillProgress(req.user.id, {
      activeSkillId: activeSkillId.trim(),
      masteredSkills: safeMastered,
      diagnosticCompleted: 1
    });

    res.json({
      message: 'Diagnostic completed and skill ladder calibrated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Calibrate ladder error:', error);
    res.status(500).json({ error: 'Failed to calibrate skill ladder' });
  }
});

// Unlock Next Skill Upon Verified Mastery
app.post('/api/skills/verify-mastery', authenticateToken, async (req, res) => {
  try {
    const { currentSkillId, nextSkillId } = req.body;
    const user = await getUserById(req.user.id);

    let mastered = [];
    try {
      mastered = JSON.parse(user.mastered_skills || '[]');
    } catch (_) {
      mastered = [];
    }

    if (currentSkillId && !mastered.includes(currentSkillId)) {
      mastered.push(currentSkillId);
    }

    const updatedUser = await updateUserSkillProgress(req.user.id, {
      activeSkillId: nextSkillId || currentSkillId,
      masteredSkills: mastered,
      diagnosticCompleted: 1
    });

    res.json({
      message: 'Skill verified and next rank unlocked!',
      user: updatedUser
    });
  } catch (error) {
    console.error('Verify mastery error:', error);
    res.status(500).json({ error: 'Failed to update mastery status' });
  }
});

// Reset Diagnostic
app.post('/api/skills/reset-diagnostic', authenticateToken, async (req, res) => {
  try {
    const updatedUser = await updateUserSkillProgress(req.user.id, {
      activeSkillId: 'push_up',
      masteredSkills: [],
      diagnosticCompleted: 0
    });
    res.json({ message: 'Diagnostic reset', user: updatedUser });
  } catch (error) {
    console.error('Reset diagnostic error:', error);
    res.status(500).json({ error: 'Failed to reset diagnostic' });
  }
});

// Log a Workout Session
app.post('/api/workouts/log', authenticateToken, async (req, res) => {
  try {
    const {
      skillId,
      stageId,
      templateName,
      durationSeconds,
      setsCompleted,
      effortRating,
      discomfortFlag,
      notes,
      sets
    } = req.body;

    const safeDuration = Math.max(0, Math.min(86400, Number(durationSeconds) || 0));
    const safeSetsCompleted = Math.max(0, Math.min(200, Number(setsCompleted) || 0));
    const safeEffort = Math.max(1, Math.min(5, Number(effortRating) || 3));
    const safeNotes = typeof notes === 'string' ? notes.slice(0, 1000) : '';
    const safeSets = Array.isArray(sets) ? sets.slice(0, 100) : [];

    const result = await saveWorkoutSession({
      userId: req.user.id,
      skillId: typeof skillId === 'string' ? skillId.slice(0, 64) : 'push_up',
      stageId: typeof stageId === 'string' ? stageId.slice(0, 64) : 'stage_1',
      templateName: typeof templateName === 'string' ? templateName.slice(0, 120) : 'Calisthenics Session',
      durationSeconds: safeDuration,
      setsCompleted: safeSetsCompleted,
      effortRating: safeEffort,
      discomfortFlag: Boolean(discomfortFlag),
      notes: safeNotes,
      sets: safeSets
    });

    const updatedUser = await getUserById(req.user.id);
    res.status(201).json({
      message: 'Workout saved successfully',
      sessionId: result.sessionId,
      user: updatedUser
    });
  } catch (error) {
    console.error('Save workout error:', error);
    res.status(500).json({ error: 'Failed to save workout session' });
  }
});

// Get Workout History
app.get('/api/workouts/history', authenticateToken, async (req, res) => {
  try {
    const history = await getWorkoutHistory(req.user.id);
    const stats = await getUserStats(req.user.id);
    res.json({ history, stats });
  } catch (error) {
    console.error('Fetch history error:', error);
    res.status(500).json({ error: 'Failed to fetch workout history' });
  }
});

// AI Food Photo Scanner (Cal AI style - requires 4mb limit for base64 food photo)
app.post('/api/nutrition/scan-food', leadLimiter, express.json({ limit: '4mb' }), async (req, res) => {
  try {
    const { imageBase64 } = req.body || {};
    if (typeof imageBase64 !== 'string' || imageBase64.length < 50) {
      return res.status(400).json({ error: 'Valid food photo is required' });
    }
    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) {
      return res.status(503).json({
        error: 'Food photo AI scanner is not configured (missing GROQ_API_KEY). Use Quick Add or Search below.',
      });
    }

    const prompt = `You are a strict, honest sports nutritionist AI (like Cal AI).
First inspect whether the image actually shows real food or a beverage and whether it is clear enough to analyze.
Return ONLY valid JSON (no markdown, no backticks) matching ONE of these 3 cases:

Case 1 — Image is NOT food or drink (e.g. person, wall, object, text, empty plate, gym equipment):
{
  "status": "not_food",
  "message": "This is not a food image. Please take or upload a photo of your meal."
}

Case 2 — Image is too blurry, dark, obstructed, or unclear to identify food reliably:
{
  "status": "unclear",
  "message": "Image is not clear enough to identify the food. Please take a sharper, well-lit photo."
}

Case 3 — Clear food or drink:
{
  "status": "ok",
  "name": "Short dish/food name",
  "serving": "Estimated portion size (e.g. 1 plate ~250g, 2 boiled eggs, 1 glass ~250ml)",
  "isMeasurableByWeight": true,
  "unitLabel": "g",
  "estimatedGrams": 250,
  "confidence": 85,
  "calories": 325,
  "caloriesRange": [290, 360],
  "protein": 7,
  "proteinRange": [6, 9],
  "carbs": 70,
  "carbsRange": [62, 78],
  "fats": 1,
  "fatsRange": [0, 2],
  "notes": "Brief 1-sentence breakdown of visible ingredients"
}`;

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        temperature: 0.1,
        max_tokens: 450,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: {
                  url: imageBase64.startsWith('data:')
                    ? imageBase64
                    : `data:image/jpeg;base64,${imageBase64}`,
                },
              },
            ],
          },
        ],
      }),
    });

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      throw new Error(`Vision API error ${groqRes.status}: ${errText}`);
    }

    const data = await groqRes.json();
    const raw = data?.choices?.[0]?.message?.content || '';
    const cleaned = raw.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
    const result = JSON.parse(cleaned);
    if (result?.status === 'not_food' || result?.status === 'unclear') {
      return res.status(200).json({ success: false, status: result.status, message: result.message });
    }
    return res.status(200).json({ success: true, status: 'ok', estimate: result });
  } catch (error) {
    console.error('Food scan error:', error);
    return res.status(500).json({ error: 'Could not analyze food photo. Please try again or use Quick Add.' });
  }
});

// Capture Lead from Landing Page
app.post('/api/leads/capture', leadLimiter, async (req, res) => {
  try {
    const { name, email, countryCode, contactNumber, source } = req.body;
    if (!name || !email || !contactNumber) {
      return res.status(400).json({ error: 'Name, email, and contact number are required' });
    }
    if (String(name).trim().length > 120 || !isValidEmail(email) || String(contactNumber).trim().length > 25) {
      return res.status(400).json({ error: 'Invalid lead input format or length' });
    }
    const result = await saveLead({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      countryCode: countryCode || '+91',
      contactNumber: contactNumber.trim(),
      source: source || 'instagram'
    });

    // Forward to Google Sheets Webhook asynchronously
    const GOOGLE_SHEETS_WEBHOOK = 'https://script.google.com/macros/s/AKfycbzz5x8U8keee9wx-jmMi2aVcFPsVe15xHpcBVGVN1OyyvWwBjp1QfEcdFFntsKtm6YJ/exec';
    fetch(GOOGLE_SHEETS_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        countryCode: countryCode || '+91',
        contactNumber: contactNumber.trim(),
        source: source || 'instagram'
      })
    }).catch(() => {});

    // Optional auto-email disabled by default — we collect leads now and send bulk updates later via Resend.
    const resendKey = (process.env.RESEND_API_KEY || '').trim();
    const resendFrom = (process.env.RESEND_FROM_EMAIL || 'KAI Mastery <onboarding@resend.dev>').trim();
    const autoSendOnCapture = process.env.RESEND_AUTO_SEND_ON_CAPTURE === 'true';
    const safeLeadEmail = email.trim().toLowerCase();
    const safeLeadName = name.trim().replace(/[<>]/g, '');
    if (resendKey && autoSendOnCapture) {
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [safeLeadEmail],
          subject: 'Your Free 7-Skill Calisthenics Master Guide — KAI Mastery',
          html: `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:28px;color:#111;background:#fff;border:1px solid #e5e7eb;border-radius:16px;">
            <p style="color:#ED1C24;font-weight:800;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;margin:0 0 8px;">KAI MASTERY</p>
            <h1 style="font-size:24px;margin:0 0 12px;">Welcome, ${safeLeadName}!</h1>
            <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 20px;">Here is your free <strong>7-Skill Calisthenics Master Guide</strong>. Follow the step-by-step progressions from Push-Up Foundation through the Elbow Lever and beyond.</p>
            <a href="https://kaimastery.vercel.app/guide/index.html" style="display:inline-block;background:#ED1C24;color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 24px;border-radius:12px;">Open Your Free 7-Skill Guide →</a>
            <p style="font-size:13px;line-height:1.6;color:#64748b;margin:22px 0 0;">Ready to train with guided timers &amp; smooth animations? Levels 1–5 (including the Elbow Lever) are free inside the app:<br><a href="https://kaimastery.vercel.app" style="color:#111;font-weight:700;">kaimastery.vercel.app</a></p>
          </div>`,
        }),
      }).catch((err) => console.error('Resend guide email error:', err));
    }

    res.status(201).json({
      success: true,
      message: 'Details received! Your free guide is ready to download below.',
      leadId: result.id
    });
  } catch (error) {
    console.error('Lead capture error:', error);
    res.status(500).json({ error: 'Failed to record details. Please try again.' });
  }
});

// View Captured Leads (Admin Only)
app.get('/api/leads', requireAdminKey, async (req, res) => {
  try {
    const leads = await getLeads();
    res.json({ leads, count: leads.length });
  } catch (error) {
    console.error('Fetch leads error:', error);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

// Download Leads as CSV File from Project Folder (Admin Only)
app.get('/api/leads/csv', requireAdminKey, (req, res) => {
  try {
    if (fs.existsSync(leadsCsvPath)) {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="kai_leads.csv"');
      return res.sendFile(leadsCsvPath);
    }
    res.status(404).json({ error: 'leads.csv not found' });
  } catch (error) {
    console.error('Download leads CSV error:', error);
    res.status(500).json({ error: 'Failed to download leads CSV' });
  }
});

// Community Posts & Comments (Turso Cloud)
app.get('/api/community/posts', async (req, res) => {
  try {
    await client.execute(`CREATE TABLE IF NOT EXISTS community_posts (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, author_name TEXT NOT NULL, author_avatar TEXT NOT NULL, tier TEXT DEFAULT 'KAI Athlete', image_url TEXT DEFAULT '/poses/straddle_planche.jpg', caption TEXT NOT NULL, likes_count INTEGER DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);`);
    await client.execute(`CREATE TABLE IF NOT EXISTS community_comments (id INTEGER PRIMARY KEY AUTOINCREMENT, post_id INTEGER NOT NULL, user_id INTEGER NOT NULL, author_name TEXT NOT NULL, author_avatar TEXT NOT NULL, text TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);`);
    const postsRs = await client.execute('SELECT id, user_id, author_name, author_avatar, tier, image_url, caption, likes_count, created_at FROM community_posts ORDER BY id DESC LIMIT 30');
    const commentsRs = await client.execute('SELECT id, post_id, author_name, author_avatar, text, created_at FROM community_comments ORDER BY id ASC LIMIT 200');
    const byPost = new Map();
    for (const c of commentsRs.rows) {
      const list = byPost.get(c.post_id) || [];
      list.push({ id: String(c.id), author: c.author_name, avatar: c.author_avatar, text: c.text, timeAgo: c.created_at });
      byPost.set(c.post_id, list);
    }
    const posts = postsRs.rows.map((p) => {
      const comments = byPost.get(p.id) || [];
      return {
        id: String(p.id),
        author: p.author_name,
        avatar: p.author_avatar,
        tier: p.tier || 'KAI Athlete',
        image: p.image_url || '/poses/straddle_planche.jpg',
        caption: p.caption,
        likes: Number(p.likes_count || 0),
        commentsCount: comments.length,
        isLiked: false,
        isBookmarked: false,
        isFollowing: false,
        timeAgo: p.created_at,
        comments,
      };
    });
    res.json({ posts });
  } catch (err) {
    console.error('Community GET error:', err);
    res.status(500).json({ error: 'Failed to load community posts' });
  }
});

app.post('/api/community/posts', express.json({ limit: '3mb' }), authenticateToken, async (req, res) => {
  try {
    await client.execute(`CREATE TABLE IF NOT EXISTS encrypted_media (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, mime_type TEXT NOT NULL, encrypted_blob TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);`);
    const { caption, image, uploadedImageDataUrl, tier } = req.body || {};
    if (typeof caption !== 'string' || !caption.trim() || caption.trim().length > 1000) {
      return res.status(400).json({ error: 'Valid caption required' });
    }
    const authorName = String(req.user.name || 'Athlete').slice(0, 80);
    const authorAvatar = authorName.slice(0, 2).toUpperCase();
    let safeImage = typeof image === 'string' && image.startsWith('/poses/') ? image.slice(0, 120) : '/poses/straddle_planche.jpg';
    const safeTier = typeof tier === 'string' ? tier.slice(0, 60) : 'KAI Athlete';

    if (typeof uploadedImageDataUrl === 'string' && uploadedImageDataUrl.startsWith('data:image/')) {
      const match = uploadedImageDataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/i);
      if (!match) return res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are allowed' });
      const plainBuf = Buffer.from(match[2], 'base64');
      if (plainBuf.length === 0 || plainBuf.length > 1_500_000) {
        return res.status(400).json({ error: 'Image size must be under 1.5 MB' });
      }
      const key = crypto.createHash('sha256').update(process.env.IMAGE_ENCRYPTION_KEY || JWT_SECRET).digest();
      const iv = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
      const enc = Buffer.concat([cipher.update(plainBuf), cipher.final()]);
      const tag = cipher.getAuthTag();
      const blob = `${iv.toString('base64')}:${tag.toString('base64')}:${enc.toString('base64')}`;
      const mIns = await client.execute({
        sql: 'INSERT INTO encrypted_media (user_id, mime_type, encrypted_blob) VALUES (?, ?, ?)',
        args: [req.user.id, match[1].toLowerCase(), blob],
      });
      safeImage = `/api/community/media?id=${mIns.lastInsertRowid}`;
    }

    const ins = await client.execute({
      sql: 'INSERT INTO community_posts (user_id, author_name, author_avatar, tier, image_url, caption, likes_count) VALUES (?, ?, ?, ?, ?, ?, 0)',
      args: [req.user.id, authorName, authorAvatar, safeTier, safeImage, caption.trim()],
    });
    res.status(201).json({
      post: { id: String(ins.lastInsertRowid), author: authorName, avatar: authorAvatar, tier: safeTier, image: safeImage, caption: caption.trim(), likes: 0, commentsCount: 0, isLiked: false, isBookmarked: false, isFollowing: false, timeAgo: 'Just now', comments: [] },
    });
  } catch (err) {
    console.error('Community POST error:', err);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

app.get('/api/community/media', async (req, res) => {
  try {
    const id = Number(req.query?.id);
    if (!id) return res.status(400).json({ error: 'Valid media id required' });
    const rs = await client.execute({ sql: 'SELECT mime_type, encrypted_blob FROM encrypted_media WHERE id = ?', args: [id] });
    const row = rs.rows[0];
    if (!row) return res.status(404).json({ error: 'Media not found' });
    const [ivB64, tagB64, dataB64] = String(row.encrypted_blob || '').split(':');
    const key = crypto.createHash('sha256').update(process.env.IMAGE_ENCRYPTION_KEY || JWT_SECRET).digest();
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64'));
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
    const plain = Buffer.concat([decipher.update(Buffer.from(dataB64, 'base64')), decipher.final()]);
    res.setHeader('Content-Type', row.mime_type || 'image/jpeg');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(plain);
  } catch (err) {
    console.error('Media decrypt error:', err);
    res.status(500).json({ error: 'Failed to decrypt media' });
  }
});

app.patch('/api/community/posts', authenticateToken, async (req, res) => {
  try {
    const id = Number(req.body?.postId);
    const step = Number(req.body?.delta) < 0 ? -1 : 1;
    if (!id) return res.status(400).json({ error: 'Valid postId required' });
    await client.execute({ sql: 'UPDATE community_posts SET likes_count = MAX(0, likes_count + ?) WHERE id = ?', args: [step, id] });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update likes' });
  }
});

app.post('/api/community/comments', authenticateToken, async (req, res) => {
  try {
    const id = Number(req.body?.postId);
    const text = req.body?.text;
    if (!id || typeof text !== 'string' || !text.trim() || text.trim().length > 500) {
      return res.status(400).json({ error: 'Valid postId and comment required' });
    }
    const authorName = String(req.user.name || 'Athlete').slice(0, 80);
    const authorAvatar = authorName.slice(0, 2).toUpperCase();
    const ins = await client.execute({
      sql: 'INSERT INTO community_comments (post_id, user_id, author_name, author_avatar, text) VALUES (?, ?, ?, ?, ?)',
      args: [id, req.user.id, authorName, authorAvatar, text.trim()],
    });
    res.status(201).json({ comment: { id: String(ins.lastInsertRowid), author: authorName, avatar: authorAvatar, text: text.trim(), timeAgo: 'Just now' } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// Diet Logs (Turso Cloud)
app.get('/api/diet/logs', authenticateToken, async (req, res) => {
  try {
    await client.execute(`CREATE TABLE IF NOT EXISTS diet_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, log_date TEXT NOT NULL, name TEXT NOT NULL, serving TEXT NOT NULL, calories INTEGER DEFAULT 0, protein INTEGER DEFAULT 0, carbs INTEGER DEFAULT 0, fats INTEGER DEFAULT 0, source TEXT DEFAULT 'quick', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);`);
    const date = String(req.query?.date || new Date().toISOString().slice(0, 10)).slice(0, 10);
    const rs = await client.execute({ sql: 'SELECT id, log_date, name, serving, calories, protein, carbs, fats, source, created_at FROM diet_logs WHERE user_id = ? AND log_date = ? ORDER BY id DESC LIMIT 100', args: [req.user.id, date] });
    res.json({ logs: rs.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load diet logs' });
  }
});

app.post('/api/diet/logs', authenticateToken, async (req, res) => {
  try {
    await client.execute(`CREATE TABLE IF NOT EXISTS diet_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, log_date TEXT NOT NULL, name TEXT NOT NULL, serving TEXT NOT NULL, calories INTEGER DEFAULT 0, protein INTEGER DEFAULT 0, carbs INTEGER DEFAULT 0, fats INTEGER DEFAULT 0, source TEXT DEFAULT 'quick', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);`);
    const { date, name, serving, calories, protein, carbs, fats, source } = req.body || {};
    if (typeof name !== 'string' || !name.trim()) return res.status(400).json({ error: 'Food name required' });
    const logDate = String(date || new Date().toISOString().slice(0, 10)).slice(0, 10);
    const ins = await client.execute({
      sql: 'INSERT INTO diet_logs (user_id, log_date, name, serving, calories, protein, carbs, fats, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      args: [req.user.id, logDate, name.trim().slice(0, 120), String(serving || '1 serving').slice(0, 80), Math.round(Number(calories) || 0), Math.round(Number(protein) || 0), Math.round(Number(carbs) || 0), Math.round(Number(fats) || 0), String(source || 'quick').slice(0, 20)],
    });
    res.status(201).json({ log: { id: String(ins.lastInsertRowid), log_date: logDate, name: name.trim(), serving: String(serving || '1 serving'), calories: Math.round(Number(calories) || 0), protein: Math.round(Number(protein) || 0), carbs: Math.round(Number(carbs) || 0), fats: Math.round(Number(fats) || 0), source: String(source || 'quick') } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save diet log' });
  }
});

app.delete('/api/diet/logs', authenticateToken, async (req, res) => {
  try {
    const id = Number(req.query?.id || req.body?.id);
    if (!id) return res.status(400).json({ error: 'Valid id required' });
    await client.execute({ sql: 'DELETE FROM diet_logs WHERE id = ? AND user_id = ?', args: [id, req.user.id] });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete diet log' });
  }
});

// Start Server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`⚡ KAI Mastery Backend running at http://localhost:${PORT}`);
    console.log(process.env.TURSO_DATABASE_URL ? '☁️ Connected to Turso Cloud Database' : `📁 Local SQLite database at: ${dbPath}`);
  });
}

module.exports = app;
