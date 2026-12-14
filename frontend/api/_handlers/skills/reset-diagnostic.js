import { applyCors, executeSql, getSafeUserById, verifyRequestUser } from '../../_lib/turso.js';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    await executeSql(
      `UPDATE users SET active_skill_id = 'push_up', mastered_skills = '[]', diagnostic_completed = 0 WHERE id = ?`,
      [authUser.id]
    );
    const updatedUser = await getSafeUserById(authUser.id);
    return res.status(200).json({ message: 'Diagnostic reset', user: updatedUser });
  } catch (err) {
    console.error('Vercel reset-diagnostic error:', err);
    return res.status(500).json({ error: 'Failed to reset diagnostic' });
  }
}
