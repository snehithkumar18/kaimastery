import { applyCors, executeSql, readJsonBody, verifyRequestUser } from '../../_lib/turso.js';
import { ensureModerationTables } from './report.js';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    const parsedBody = readJsonBody(req);
    if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
    const { blockedUserId } = parsedBody.body;
    const targetUserId = Number(blockedUserId);
    if (!targetUserId || targetUserId === Number(authUser.id)) {
      return res.status(400).json({ error: 'Valid blockedUserId is required' });
    }

    await ensureModerationTables();

    await executeSql(
      `INSERT OR IGNORE INTO blocked_users (blocker_user_id, blocked_user_id)
       VALUES (?, ?)`,
      [authUser.id, targetUserId]
    );

    return res.status(200).json({ blocked: true, blockedUserId: String(targetUserId) });
  } catch (err) {
    console.error('Vercel community/block error:', err);
    return res.status(500).json({ error: 'Failed to block user' });
  }
}
