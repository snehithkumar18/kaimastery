import jwt from 'jsonwebtoken';

export function getTursoConfig() {
  const tursoUrl = (process.env.TURSO_DATABASE_URL || '').trim().replace(/^["']|["']$/g, '');
  const tursoToken = (process.env.TURSO_AUTH_TOKEN || '').trim().replace(/^["']|["']$/g, '');
  if (!tursoUrl || !tursoToken) {
    throw new Error('TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be configured');
  }
  const httpUrl = tursoUrl.replace(/^libsql:\/\//i, 'https://').replace(/\/$/, '') + '/v2/pipeline';
  return { httpUrl, tursoToken };
}

function toArg(val) {
  if (val === null || val === undefined) return { type: 'null' };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { type: 'integer', value: String(val) } : { type: 'float', value: val };
  }
  if (typeof val === 'boolean') {
    return { type: 'integer', value: val ? '1' : '0' };
  }
  return { type: 'text', value: String(val) };
}

function decodeRow(cols, row) {
  const obj = {};
  for (let i = 0; i < cols.length; i++) {
    const name = cols[i].name;
    const cell = row[i];
    if (!cell || cell.type === 'null') {
      obj[name] = null;
    } else if (cell.type === 'integer') {
      obj[name] = Number(cell.value);
    } else if (cell.type === 'float') {
      obj[name] = Number(cell.value);
    } else {
      obj[name] = cell.value;
    }
  }
  return obj;
}

export async function executeSql(sql, args = []) {
  const { httpUrl, tursoToken } = getTursoConfig();
  const res = await fetch(httpUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tursoToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        { type: 'execute', stmt: { sql, args: args.map(toArg) } },
        { type: 'close' },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Turso HTTP error ${res.status}: ${text}`);
  }

  const data = await res.json();
  const first = data?.results?.[0];
  if (first?.type === 'error') {
    throw new Error(first.error?.message || 'Turso query error');
  }
  const result = first?.response?.result;
  if (!result) return { rows: [], lastInsertRowid: null };

  const cols = result.cols || [];
  const rows = (result.rows || []).map((r) => decodeRow(cols, r));
  return {
    rows,
    lastInsertRowid: result.last_insert_rowid != null ? Number(result.last_insert_rowid) : null,
    affectedRowCount: result.affected_row_count != null ? Number(result.affected_row_count) : 0,
  };
}

export async function executeBatch(statements = []) {
  if (!Array.isArray(statements) || statements.length === 0) {
    return [];
  }
  const { httpUrl, tursoToken } = getTursoConfig();
  const requests = statements.map((s) => ({
    type: 'execute',
    stmt: { sql: s.sql, args: (s.args || []).map(toArg) },
  }));
  requests.push({ type: 'close' });

  const res = await fetch(httpUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tursoToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ requests }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Turso HTTP error ${res.status}: ${text}`);
  }

  const data = await res.json();
  return statements.map((_, idx) => {
    const item = data?.results?.[idx];
    if (item?.type === 'error') {
      throw new Error(item.error?.message || 'Turso batch query error');
    }
    const result = item?.response?.result;
    if (!result) return { rows: [], lastInsertRowid: null, affectedRowCount: 0 };
    const cols = result.cols || [];
    const rows = (result.rows || []).map((r) => decodeRow(cols, r));
    return {
      rows,
      lastInsertRowid: result.last_insert_rowid != null ? Number(result.last_insert_rowid) : null,
      affectedRowCount: result.affected_row_count != null ? Number(result.affected_row_count) : 0,
    };
  });
}

export function applyCors(req, res, methods = 'GET,POST,OPTIONS') {
  const allowed = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  const origin = req.headers.origin;
  if (origin && (allowed.includes(origin) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
}

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET must be configured');
  }
  return secret;
}

export function verifyRequestUser(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;
  try {
    return jwt.verify(token, getJwtSecret());
  } catch {
    return null;
  }
}

export const FREE_MAX_LEVEL = 5;

export function isProActive(user) {
  if (!user || !user.is_pro) return false;
  if (user.pro_tier === 'monarch_lifetime' || user.pro_tier === 'lifetime') return true;
  if (!user.pro_expires_at) return false;
  const expiresMs = Date.parse(user.pro_expires_at);
  return Number.isFinite(expiresMs) && expiresMs > Date.now();
}

export function isLevelAllowedForUser(levelNumber, user) {
  return Number(levelNumber) <= FREE_MAX_LEVEL || isProActive(user);
}

let proSchemaEnsured = false;
export async function ensureProSchema() {
  if (proSchemaEnsured) return;
  try {
    const info = await executeSql(`PRAGMA table_info(users)`);
    const colNames = (info.rows || []).map((r) => r.name);
    if (!colNames.includes('pro_expires_at')) {
      await executeSql(`ALTER TABLE users ADD COLUMN pro_expires_at TEXT`);
    }
    if (!colNames.includes('prefs')) {
      await executeSql(`ALTER TABLE users ADD COLUMN prefs TEXT`);
    }
    await executeSql(
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_events_event_id ON payment_events(event_id)`
    );
    proSchemaEnsured = true;
  } catch (err) {
    console.error('ensureProSchema error:', err);
  }
}

export const SAFE_USER_COLS = `id, clerk_id, name, email, fitness_goal, fitness_level, streak_days, avatar_url, active_skill_id, mastered_skills, diagnostic_completed, is_pro, pro_tier, pro_expires_at, prefs, created_at`;

export function parseUserPrefs(rawPrefs) {
  if (rawPrefs && typeof rawPrefs === 'object') {
    return { hideNumbers: Boolean(rawPrefs.hideNumbers), disclaimerAccepted: Boolean(rawPrefs.disclaimerAccepted) };
  }
  if (typeof rawPrefs === 'string' && rawPrefs.trim()) {
    try {
      const parsed = JSON.parse(rawPrefs);
      return {
        hideNumbers: Boolean(parsed?.hideNumbers),
        disclaimerAccepted: Boolean(parsed?.disclaimerAccepted),
      };
    } catch {
      // ignore invalid json
    }
  }
  return { hideNumbers: false, disclaimerAccepted: false };
}

export async function getSafeUserById(id) {
  await ensureProSchema();
  const rs = await executeSql(`SELECT ${SAFE_USER_COLS} FROM users WHERE id = ?`, [id]);
  const user = rs.rows[0] || null;
  if (!user) return null;
  return {
    ...user,
    is_pro: isProActive(user) ? 1 : 0,
    prefs: parseUserPrefs(user.prefs),
  };
}

export function isValidEmail(email) {
  return typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function readJsonBody(req) {
  try {
    const raw = req?.body;
    if (raw === undefined || raw === null) return { ok: true, body: {} };
    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (!trimmed) return { ok: true, body: {} };
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === 'object' ? { ok: true, body: parsed } : { ok: false, body: null };
    }
    if (typeof raw === 'object') return { ok: true, body: raw };
    return { ok: false, body: null };
  } catch {
    return { ok: false, body: null };
  }
}
