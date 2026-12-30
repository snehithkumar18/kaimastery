-- Migration 001: Missing tables referenced in frontend/api/
-- Column definitions taken directly from frontend/api/_handlers/diet/logs.js,
-- frontend/api/_handlers/nutrition/scan-food.js, and frontend/api/_handlers/community/report.js.

CREATE TABLE IF NOT EXISTS diet_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  log_date TEXT NOT NULL,
  name TEXT NOT NULL,
  serving TEXT NOT NULL,
  calories INTEGER DEFAULT 0,
  protein INTEGER DEFAULT 0,
  carbs INTEGER DEFAULT 0,
  fats INTEGER DEFAULT 0,
  source TEXT DEFAULT 'quick',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scan_usage (
  user_id INTEGER,
  day TEXT,
  count INTEGER,
  PRIMARY KEY (user_id, day)
);

CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reporter_user_id INTEGER NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_reports_unique_target
  ON reports(reporter_user_id, target_type, target_id);

CREATE TABLE IF NOT EXISTS blocked_users (
  blocker_user_id INTEGER NOT NULL,
  blocked_user_id INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (blocker_user_id, blocked_user_id)
);
