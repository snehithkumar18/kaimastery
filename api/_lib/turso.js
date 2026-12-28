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
  };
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

export const SAFE_USER_COLS = `id, clerk_id, name, email, fitness_goal, fitness_level, streak_days, avatar_url, active_skill_id, mastered_skills, diagnostic_completed, is_pro, pro_tier, created_at`;

export async function getSafeUserById(id) {
  const rs = await executeSql(`SELECT ${SAFE_USER_COLS} FROM users WHERE id = ?`, [id]);
  return rs.rows[0] || null;
}

export function isValidEmail(email) {
  return typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
