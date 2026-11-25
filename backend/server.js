const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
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
  getLeads
} = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'kai_mastery_secret_super_key_2026';

app.use(cors());
app.use(express.json());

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
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password, fitnessGoal, fitnessLevel } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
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
app.post('/api/auth/login', async (req, res) => {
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
app.post('/api/auth/clerk-sync', async (req, res) => {
  try {
    const { clerkId, email, name, avatarUrl } = req.body;

    if (!clerkId || !email) {
      return res.status(400).json({ error: 'clerkId and email are required' });
    }

    const user = await upsertClerkUser({
      clerkId,
      email: email.toLowerCase().trim(),
      name: name || 'Athlete',
      avatarUrl: avatarUrl || ''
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

    if (!activeSkillId) {
      return res.status(400).json({ error: 'activeSkillId is required' });
    }

    const updatedUser = await updateUserSkillProgress(req.user.id, {
      activeSkillId,
      masteredSkills: masteredSkills || [],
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

    const result = await saveWorkoutSession({
      userId: req.user.id,
      skillId,
      stageId,
      templateName,
      durationSeconds,
      setsCompleted,
      effortRating,
      discomfortFlag,
      notes,
      sets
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

// Capture Lead from Landing Page
app.post('/api/leads/capture', async (req, res) => {
  try {
    const { name, email, countryCode, contactNumber, source } = req.body;
    if (!name || !email || !contactNumber) {
      return res.status(400).json({ error: 'Name, email, and contact number are required' });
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

// View Captured Leads
app.get('/api/leads', async (req, res) => {
  try {
    const leads = await getLeads();
    res.json({ leads, count: leads.length });
  } catch (error) {
    console.error('Fetch leads error:', error);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

// Download Leads as CSV File from Project Folder
app.get('/api/leads/csv', (req, res) => {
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
