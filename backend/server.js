const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const fs = require('node:fs');
require('dotenv').config();

const {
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

    const prompt = `You are a precision sports nutritionist AI (like Cal AI). Analyze this food photo and return ONLY valid JSON (no markdown, no backticks) with this exact schema:
{
  "name": "Short dish/food name",
  "serving": "Estimated portion size (e.g. 1 plate ~350g, 2 eggs, 1 bowl)",
  "confidence": 85,
  "calories": 420,
  "caloriesRange": [370, 470],
  "protein": 26,
  "proteinRange": [22, 30],
  "carbs": 48,
  "carbsRange": [42, 54],
  "fats": 14,
  "fatsRange": [11, 18],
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
        temperature: 0.2,
        max_tokens: 400,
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
    const estimate = JSON.parse(cleaned);
    return res.status(200).json({ success: true, estimate });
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

    res.status(201).json({
      success: true,
      message: 'The Master Skill-Based Guide will be delivered to your email!',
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

// Start Server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`⚡ KAI Mastery Backend running at http://localhost:${PORT}`);
    console.log(process.env.TURSO_DATABASE_URL ? '☁️ Connected to Turso Cloud Database' : `📁 Local SQLite database at: ${dbPath}`);
  });
}

module.exports = app;
