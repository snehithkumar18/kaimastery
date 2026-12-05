const { createClient } = require('@libsql/client');
const path = require('node:path');
const fs = require('node:fs');
require('dotenv').config();

// Local SQLite database fallback path
const dbPath = path.join(__dirname, 'kai_mastery.db');

// Connect to Turso Cloud if credentials exist, otherwise fallback to local file
const tursoUrl = process.env.TURSO_DATABASE_URL;
const tursoAuthToken = process.env.TURSO_AUTH_TOKEN;

const client = createClient({
  url: tursoUrl || ('file:' + dbPath.replace(/\\/g, '/')),
  authToken: tursoAuthToken || undefined,
});

// Local CSV file stored strictly inside the project folder
const leadsCsvPath = path.join(__dirname, 'leads.csv');
const rootLeadsCsvPath = path.join(__dirname, '..', 'leads.csv');

function escapeCsvField(val) {
  let str = String(val ?? '');
  if (/^[=@\t\r-]/.test(str) || (/^\+/.test(str) && !/^\+\d{1,4}$/.test(str))) {
    str = `'${str}`;
  }
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function appendLeadToCsv({ name, email, countryCode, contactNumber, source, createdAt }) {
  const row = [
    escapeCsvField(createdAt || new Date().toISOString()),
    escapeCsvField(name),
    escapeCsvField(email),
    escapeCsvField(countryCode),
    escapeCsvField(contactNumber),
    escapeCsvField(source || 'instagram')
  ].join(',') + '\n';

  const header = 'Timestamp,Name,Email,CountryCode,ContactNumber,Source\n';

  for (const p of [leadsCsvPath, rootLeadsCsvPath]) {
    try {
      if (!fs.existsSync(p)) {
        fs.writeFileSync(p, header, 'utf8');
      }
      fs.appendFileSync(p, row, 'utf8');
    } catch (err) {
      console.error(`Error appending to ${p}:`, err);
    }
  }
}

// Initialize tables asynchronously
async function initSchema() {
  try {
    await client.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        clerk_id TEXT UNIQUE,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        fitness_goal TEXT DEFAULT 'Calisthenics Mastery',
        fitness_level TEXT DEFAULT 'Beginner',
        streak_days INTEGER DEFAULT 1,
        avatar_url TEXT DEFAULT '',
        active_skill_id TEXT DEFAULT 'push_up',
        mastered_skills TEXT DEFAULT '[]',
        diagnostic_completed INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS workout_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        skill_id TEXT NOT NULL,
        stage_id TEXT NOT NULL,
        template_name TEXT NOT NULL,
        duration_seconds INTEGER DEFAULT 0,
        sets_completed INTEGER DEFAULT 0,
        effort_rating INTEGER DEFAULT 3,
        discomfort_flag INTEGER DEFAULT 0,
        notes TEXT DEFAULT '',
        completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS set_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER NOT NULL,
        exercise_id TEXT NOT NULL,
        set_number INTEGER NOT NULL,
        reps INTEGER DEFAULT 0,
        seconds INTEGER DEFAULT 0,
        effort TEXT DEFAULT 'Good',
        clean_form INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(session_id) REFERENCES workout_sessions(id) ON DELETE CASCADE
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        country_code TEXT NOT NULL,
        contact_number TEXT NOT NULL,
        source TEXT DEFAULT 'instagram',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.execute(`
      CREATE TABLE IF NOT EXISTS payment_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id TEXT UNIQUE NOT NULL,
        provider TEXT NOT NULL,
        order_id TEXT DEFAULT '',
        email TEXT NOT NULL,
        tier TEXT NOT NULL,
        amount INTEGER NOT NULL,
        currency TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure clerk_id, is_pro, pro_tier columns exist
    try {
      await client.execute("ALTER TABLE users ADD COLUMN clerk_id TEXT UNIQUE;");
    } catch (_) {}
    try {
      await client.execute("ALTER TABLE users ADD COLUMN is_pro INTEGER DEFAULT 0;");
    } catch (_) {}
    try {
      await client.execute("ALTER TABLE users ADD COLUMN pro_tier TEXT DEFAULT '';");
    } catch (_) {}

    console.log(tursoUrl ? '⚡ Connected to TURSO Cloud Database' : '⚡ Connected to Local SQLite Database via LibSQL');
  } catch (err) {
    console.error('Database initialization error:', err);
  }
}

// Run schema initialization
initSchema();

const getUserByEmail = async (email) => {
  const rs = await client.execute({
    sql: 'SELECT * FROM users WHERE LOWER(email) = LOWER(?)',
    args: [email]
  });
  return rs.rows[0] || null;
};

const getUserById = async (id) => {
  const rs = await client.execute({
    sql: `SELECT id, clerk_id, name, email, fitness_goal, fitness_level, streak_days, avatar_url,
                 active_skill_id, mastered_skills, diagnostic_completed, is_pro, pro_tier, created_at
          FROM users WHERE id = ?`,
    args: [id]
  });
  return rs.rows[0] || null;
};

const getUserByClerkId = async (clerkId) => {
  const rs = await client.execute({
    sql: `SELECT id, clerk_id, name, email, fitness_goal, fitness_level, streak_days, avatar_url,
                 active_skill_id, mastered_skills, diagnostic_completed, is_pro, pro_tier, created_at
          FROM users WHERE clerk_id = ?`,
    args: [clerkId]
  });
  return rs.rows[0] || null;
};

const createUser = async ({ name, email, passwordHash = '', fitnessGoal = 'Calisthenics Mastery', fitnessLevel = 'Beginner', clerkId = null, avatarUrl = '' }) => {
  const rs = await client.execute({
    sql: `INSERT INTO users (name, email, password_hash, fitness_goal, fitness_level, active_skill_id, mastered_skills, diagnostic_completed, clerk_id, avatar_url)
          VALUES (?, ?, ?, ?, ?, 'push_up', '[]', 0, ?, ?)`,
    args: [name, email.toLowerCase().trim(), passwordHash, fitnessGoal, fitnessLevel, clerkId, avatarUrl]
  });
  const newId = Number(rs.lastInsertRowid);
  return getUserById(newId);
};

const upsertClerkUser = async ({ clerkId, email, name, avatarUrl = '' }) => {
  let user = await getUserByClerkId(clerkId);
  if (user) {
    await client.execute({
      sql: 'UPDATE users SET name = COALESCE(?, name), avatar_url = COALESCE(?, avatar_url) WHERE clerk_id = ?',
      args: [name || user.name, avatarUrl || user.avatar_url, clerkId]
    });
    return getUserById(user.id);
  }

  // Check by email
  user = await getUserByEmail(email);
  if (user) {
    await client.execute({
      sql: 'UPDATE users SET clerk_id = ?, avatar_url = COALESCE(?, avatar_url) WHERE id = ?',
      args: [clerkId, avatarUrl, user.id]
    });
    return getUserById(user.id);
  }

  // Create new user for Clerk
  return createUser({
    name: name || 'Athlete',
    email,
    passwordHash: 'clerk_authenticated',
    clerkId,
    avatarUrl
  });
};

const updateUserSkillProgress = async (userId, { activeSkillId, masteredSkills, diagnosticCompleted }) => {
  await client.execute({
    sql: `UPDATE users 
          SET active_skill_id = COALESCE(?, active_skill_id),
              mastered_skills = COALESCE(?, mastered_skills),
              diagnostic_completed = COALESCE(?, diagnostic_completed)
          WHERE id = ?`,
    args: [
      activeSkillId || null,
      masteredSkills ? (typeof masteredSkills === 'object' ? JSON.stringify(masteredSkills) : masteredSkills) : null,
      diagnosticCompleted !== undefined ? (diagnosticCompleted ? 1 : 0) : null,
      userId
    ]
  });
  return getUserById(userId);
};

const saveWorkoutSession = async ({
  userId,
  skillId = 'push_up',
  stageId = 'stage_1',
  templateName = 'Calisthenics Session',
  durationSeconds = 0,
  setsCompleted = 0,
  effortRating = 3,
  discomfortFlag = 0,
  notes = '',
  sets = []
}) => {
  const result = await client.execute({
    sql: `INSERT INTO workout_sessions (user_id, skill_id, stage_id, template_name, duration_seconds, sets_completed, effort_rating, discomfort_flag, notes)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [userId, skillId, stageId, templateName, durationSeconds, setsCompleted, effortRating, discomfortFlag ? 1 : 0, notes]
  });

  const sessionId = Number(result.lastInsertRowid);

  if (sets && sets.length > 0) {
    for (let i = 0; i < sets.length; i++) {
      const s = sets[i];
      await client.execute({
        sql: `INSERT INTO set_logs (session_id, exercise_id, set_number, reps, seconds, effort, clean_form)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [
          sessionId,
          s.exerciseId,
          s.setNumber || i + 1,
          s.reps || 0,
          s.seconds || 0,
          s.effort || 'Good',
          s.cleanForm !== false ? 1 : 0
        ]
      });
    }
  }

  // Increment streak if session successfully finished
  await client.execute({
    sql: 'UPDATE users SET streak_days = streak_days + 1 WHERE id = ?',
    args: [userId]
  });

  return { sessionId, success: true };
};

const getWorkoutHistory = async (userId) => {
  const rs = await client.execute({
    sql: 'SELECT * FROM workout_sessions WHERE user_id = ? ORDER BY completed_at DESC LIMIT 20',
    args: [userId]
  });
  return rs.rows;
};

const getUserStats = async (userId) => {
  const sc = await client.execute({
    sql: 'SELECT COUNT(*) as total_sessions FROM workout_sessions WHERE user_id = ?',
    args: [userId]
  });
  const st = await client.execute({
    sql: 'SELECT SUM(sets_completed) as total_sets FROM workout_sessions WHERE user_id = ?',
    args: [userId]
  });

  return {
    totalSessions: sc.rows[0] ? Number(sc.rows[0].total_sessions || 0) : 0,
    totalSets: st.rows[0] ? Number(st.rows[0].total_sets || 0) : 0
  };
};

const saveLead = async ({ name, email, countryCode, contactNumber, source = 'instagram' }) => {
  const createdAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const result = await client.execute({
    sql: `INSERT INTO leads (name, email, country_code, contact_number, source, created_at)
          VALUES (?, ?, ?, ?, ?, ?)`,
    args: [name, email, countryCode, contactNumber, source, createdAt]
  });

  appendLeadToCsv({ name, email, countryCode, contactNumber, source, createdAt });

  return { id: Number(result.lastInsertRowid), success: true };
};

const getLeads = async () => {
  const rs = await client.execute('SELECT * FROM leads ORDER BY created_at DESC');
  return rs.rows;
};

const recordPaymentAndGrantPro = async ({ eventId, provider, orderId = '', email, tier, amount, currency }) => {
  const existing = await client.execute({
    sql: 'SELECT id FROM payment_events WHERE event_id = ?',
    args: [eventId]
  });
  if (existing.rows.length > 0) {
    return { alreadyProcessed: true };
  }

  await client.execute({
    sql: `INSERT INTO payment_events (event_id, provider, order_id, email, tier, amount, currency)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    args: [eventId, provider, orderId, email.toLowerCase().trim(), tier, amount, currency]
  });

  await client.execute({
    sql: `UPDATE users SET is_pro = 1, pro_tier = ? WHERE LOWER(email) = LOWER(?)`,
    args: [tier, email.trim()]
  });

  return { alreadyProcessed: false, granted: true };
};

module.exports = {
  client,
  dbPath,
  leadsCsvPath,
  rootLeadsCsvPath,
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
};
