import { applyCors, executeSql, getSafeUserById, verifyRequestUser } from '../../_lib/turso.js';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    const { currentSkillId, nextSkillId } = req.body || {};
    const user = await getSafeUserById(authUser.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    let mastered = [];
    try {
      mastered = JSON.parse(user.mastered_skills || '[]');
    } catch {
      mastered = [];
    }

    if (typeof currentSkillId === 'string' && currentSkillId.trim() && !mastered.includes(currentSkillId.trim())) {
      mastered.push(currentSkillId.trim().slice(0, 64));
    }

    const active = typeof nextSkillId === 'string' && nextSkillId.trim()
      ? nextSkillId.trim().slice(0, 64)
      : (typeof currentSkillId === 'string' ? currentSkillId.trim().slice(0, 64) : user.active_skill_id);

    await executeSql(
      `UPDATE users SET active_skill_id = ?, mastered_skills = ?, diagnostic_completed = 1 WHERE id = ?`,
      [active, JSON.stringify(mastered), authUser.id]
    );

    const updatedUser = await getSafeUserById(authUser.id);
    return res.status(200).json({
      message: 'Skill verified and next rank unlocked!',
      user: updatedUser,
    });
  } catch (err) {
    console.error('Vercel verify-mastery error:', err);
    return res.status(500).json({ error: 'Failed to update mastery status' });
  }
}
