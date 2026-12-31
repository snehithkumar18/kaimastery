import {
  applyCors,
  executeSql,
  getSafeUserById,
  isLevelAllowedForUser,
  readJsonBody,
  verifyRequestUser,
} from '../../_lib/turso.js';
import { getSkillLevel } from '../../_lib/skillLevels.js';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    const parsedBody = readJsonBody(req);
    if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
    const { activeSkillId, masteredSkills } = parsedBody.body;
    if (typeof activeSkillId !== 'string' || !activeSkillId.trim() || activeSkillId.length > 64) {
      return res.status(400).json({ error: 'Valid activeSkillId is required' });
    }

    const user = await getSafeUserById(authUser.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const trimmedSkillId = activeSkillId.trim();
    const skillLevel = getSkillLevel(trimmedSkillId);
    if (!isLevelAllowedForUser(skillLevel, user)) {
      return res.status(403).json({ error: 'Pro pass required for this level' });
    }

    const safeMastered = Array.isArray(masteredSkills)
      ? masteredSkills.filter((s) => typeof s === 'string' && s.length <= 64).slice(0, 50)
      : [];

    await executeSql(
      `UPDATE users SET active_skill_id = ?, mastered_skills = ?, diagnostic_completed = 1 WHERE id = ?`,
      [trimmedSkillId, JSON.stringify(safeMastered), authUser.id]
    );

    const updatedUser = await getSafeUserById(authUser.id);
    return res.status(200).json({
      message: 'Diagnostic completed and skill ladder calibrated successfully',
      user: updatedUser,
    });
  } catch (err) {
    console.error('Vercel calibrate-ladder error:', err);
    return res.status(500).json({ error: 'Failed to calibrate skill ladder' });
  }
}
