import bcrypt from 'bcryptjs';
import {
  applyCors,
  executeBatch,
  executeSql,
  readJsonBody,
  verifyRequestUser,
} from '../../_lib/turso.js';

const OPTIONAL_TABLES = new Set(['diet_logs', 'scan_usage']);

export default async function handler(req, res) {
  applyCors(req, res, 'POST,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    const parsedBody = readJsonBody(req);
    if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
    const { password, confirmPhrase } = parsedBody.body;

    const rs = await executeSql(
      'SELECT id, email, password_hash, clerk_id FROM users WHERE id = ?',
      [authUser.id]
    );
    const user = rs.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });

    const isClerkAccount = Boolean(user.clerk_id);
    if (isClerkAccount) {
      if (String(confirmPhrase || '').trim().toUpperCase() !== 'DELETE MY ACCOUNT') {
        return res.status(400).json({ error: 'Please type DELETE MY ACCOUNT to confirm' });
      }
    } else {
      if (typeof password !== 'string' || !password) {
        return res.status(400).json({ error: 'Password is required to delete your account' });
      }
      const valid = user.password_hash
        ? await bcrypt.compare(password, user.password_hash)
        : false;
      if (!valid) {
        return res.status(401).json({ error: 'Incorrect password' });
      }
    }

    const tablesRs = await executeSql(
      `SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`
    );
    const existingTables = new Set((tablesRs.rows || []).map((r) => r.name));

    const statements = [
      {
        sql: 'DELETE FROM set_logs WHERE session_id IN (SELECT id FROM workout_sessions WHERE user_id = ?)',
        args: [user.id],
      },
      { sql: 'DELETE FROM workout_sessions WHERE user_id = ?', args: [user.id] },
    ];

    for (const optTable of OPTIONAL_TABLES) {
      if (existingTables.has(optTable)) {
        statements.push({ sql: `DELETE FROM ${optTable} WHERE user_id = ?`, args: [user.id] });
      } else {
        console.log('delete-account: skipping optional missing table:', optTable);
      }
    }

    statements.push(
      { sql: 'DELETE FROM community_comments WHERE user_id = ?', args: [user.id] },
      { sql: 'DELETE FROM community_posts WHERE user_id = ?', args: [user.id] },
      { sql: 'DELETE FROM encrypted_media WHERE user_id = ?', args: [user.id] }
    );

    if (user.email) {
      statements.push({
        sql: 'UPDATE payment_events SET email = NULL WHERE LOWER(email) = LOWER(?)',
        args: [user.email],
      });
    }

    statements.push({ sql: 'DELETE FROM users WHERE id = ?', args: [user.id] });

    await executeBatch(statements);

    return res.status(200).json({ deleted: true, message: 'Account and personal data deleted' });
  } catch (err) {
    console.error('Vercel delete-account error:', err);
    return res.status(500).json({ error: 'Failed to delete account' });
  }
}
