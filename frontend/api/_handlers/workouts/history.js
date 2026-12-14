import { applyCors, executeSql, verifyRequestUser } from '../../_lib/turso.js';

export default async function handler(req, res) {
  applyCors(req, res, 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    const historyRs = await executeSql(
      'SELECT * FROM workout_sessions WHERE user_id = ? ORDER BY completed_at DESC LIMIT 20',
      [authUser.id]
    );
    const countRs = await executeSql(
      'SELECT COUNT(*) as total_sessions FROM workout_sessions WHERE user_id = ?',
      [authUser.id]
    );
    const setsRs = await executeSql(
      'SELECT SUM(sets_completed) as total_sets FROM workout_sessions WHERE user_id = ?',
      [authUser.id]
    );

    return res.status(200).json({
      history: historyRs.rows,
      stats: {
        totalSessions: countRs.rows[0] ? Number(countRs.rows[0].total_sessions || 0) : 0,
        totalSets: setsRs.rows[0] ? Number(setsRs.rows[0].total_sets || 0) : 0,
      },
    });
  } catch (err) {
    console.error('Vercel workouts/history error:', err);
    return res.status(500).json({ error: 'Failed to fetch workout history' });
  }
}
