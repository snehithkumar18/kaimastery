const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

// Local SQLite database stored strictly inside the project folder
const dbPath = path.join(__dirname, 'kai_mastery.db');
const db = new DatabaseSync(dbPath);

// Local CSV file stored strictly inside the project folder
const leadsCsvPath = path.join(__dirname, 'leads.csv');
const rootLeadsCsvPath = path.join(__dirname, '..', 'leads.csv');

function escapeCsvField(val) {
  const str = String(val ?? '');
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

// Ensure CSV file exists with header on module load
try {
  const header = 'Timestamp,Name,Email,CountryCode,ContactNumber,Source\n';
  for (const p of [leadsCsvPath, rootLeadsCsvPath]) {
    if (!fs.existsSync(p)) {
      fs.writeFileSync(p, header, 'utf8');
    }
  }
} catch (e) {
  console.error('Error initializing leads.csv:', e);
}

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    fitness_goal TEXT DEFAULT 'Calisthenics Mastery',
    fitness_level TEXT DEFAULT 'Beginner',
    streak_days INTEGER DEFAULT 1,
    avatar_url TEXT DEFAULT '',
    active_skill_id TEXT DEFAULT '',
    mastered_skills TEXT DEFAULT '[]',
    diagnostic_completed INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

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

// Gracefully add any columns if upgrading existing table
try {
  db.exec("ALTER TABLE users ADD COLUMN active_skill_id TEXT DEFAULT '';");
} catch (_) {}
try {
  db.exec("ALTER TABLE users ADD COLUMN mastered_skills TEXT DEFAULT '[]';");
} catch (_) {}
try {
  db.exec("ALTER TABLE users ADD COLUMN diagnostic_completed INTEGER DEFAULT 0;");
} catch (_) {}

const getUserByEmail = (email) => {
  const query = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)');
  return query.get(email);
};

const getUserById = (id) => {
  const query = db.prepare(`
    SELECT id, name, email, fitness_goal, fitness_level, streak_days, avatar_url,
           active_skill_id, mastered_skills, diagnostic_completed, created_at
    FROM users WHERE id = ?
  `);
  return query.get(id);
};

const createUser = ({ name, email, passwordHash, fitnessGoal = 'Calisthenics Mastery', fitnessLevel = 'Beginner' }) => {
  const insert = db.prepare(`
    INSERT INTO users (name, email, password_hash, fitness_goal, fitness_level, active_skill_id, mastered_skills, diagnostic_completed)
    VALUES (?, ?, ?, ?, ?, '', '[]', 0)
  `);
  const result = insert.run(name, email.toLowerCase().trim(), passwordHash, fitnessGoal, fitnessLevel);
  return getUserById(result.lastInsertRowid);
};

const updateUserSkillProgress = (userId, { activeSkillId, masteredSkills, diagnosticCompleted }) => {
  const stmt = db.prepare(`
    UPDATE users 
    SET active_skill_id = COALESCE(?, active_skill_id),
        mastered_skills = COALESCE(?, mastered_skills),
        diagnostic_completed = COALESCE(?, diagnostic_completed)
    WHERE id = ?
  `);
  stmt.run(
    activeSkillId,
    typeof masteredSkills === 'object' ? JSON.stringify(masteredSkills) : masteredSkills,
    diagnosticCompleted ? 1 : 0,
    userId
  );
  return getUserById(userId);
};

const saveWorkoutSession = ({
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
  const insertSession = db.prepare(`
    INSERT INTO workout_sessions (user_id, skill_id, stage_id, template_name, duration_seconds, sets_completed, effort_rating, discomfort_flag, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = insertSession.run(
    userId,
    skillId,
    stageId,
    templateName,
    durationSeconds,
    setsCompleted,
    effortRating,
    discomfortFlag ? 1 : 0,
    notes
  );

  const sessionId = result.lastInsertRowid;

  if (sets && sets.length > 0) {
    const insertSet = db.prepare(`
      INSERT INTO set_logs (session_id, exercise_id, set_number, reps, seconds, effort, clean_form)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (let i = 0; i < sets.length; i++) {
      const s = sets[i];
      insertSet.run(
        sessionId,
        s.exerciseId,
        s.setNumber || i + 1,
        s.reps || 0,
        s.seconds || 0,
        s.effort || 'Good',
        s.cleanForm !== false ? 1 : 0
      );
    }
  }

  // Increment streak if session successfully finished
  db.prepare('UPDATE users SET streak_days = streak_days + 1 WHERE id = ?').run(userId);

  return { sessionId, success: true };
};

const getWorkoutHistory = (userId) => {
  const query = db.prepare(`
    SELECT * FROM workout_sessions WHERE user_id = ? ORDER BY completed_at DESC LIMIT 20
  `);
  return query.all(userId);
};

const getUserStats = (userId) => {
  const sessionCount = db.prepare('SELECT COUNT(*) as total_sessions FROM workout_sessions WHERE user_id = ?').get(userId);
  const totalSets = db.prepare('SELECT SUM(sets_completed) as total_sets FROM workout_sessions WHERE user_id = ?').get(userId);
  return {
    totalSessions: sessionCount ? sessionCount.total_sessions : 0,
    totalSets: totalSets ? totalSets.total_sets : 0
  };
};

const saveLead = ({ name, email, countryCode, contactNumber, source = 'instagram' }) => {
  const createdAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const stmt = db.prepare(`
    INSERT INTO leads (name, email, country_code, contact_number, source, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(name, email, countryCode, contactNumber, source, createdAt);

  // Append lead directly to local CSV file in project folder
  appendLeadToCsv({ name, email, countryCode, contactNumber, source, createdAt });

  return { id: result.lastInsertRowid, success: true };
};

const getLeads = () => {
  return db.prepare('SELECT * FROM leads ORDER BY created_at DESC').all();
};

module.exports = {
  db,
  dbPath,
  leadsCsvPath,
  rootLeadsCsvPath,
  getUserByEmail,
  getUserById,
  createUser,
  updateUserSkillProgress,
  saveWorkoutSession,
  getWorkoutHistory,
  getUserStats,
  saveLead,
  getLeads
};
