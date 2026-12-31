import {
  applyCors,
  executeSql,
  getSafeUserById,
  isLevelAllowedForUser,
  readJsonBody,
  verifyRequestUser,
} from '../../_lib/turso.js';
import { getSkillLevel } from '../../_lib/skillLevels.js';
import { getSkillThreshold } from '../../_lib/skillThresholds.js';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    const parsedBody = readJsonBody(req);
    if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
    const { currentSkillId, nextSkillId } = parsedBody.body;
    if (typeof currentSkillId !== 'string' || !currentSkillId.trim() || currentSkillId.length > 64) {
      return res.status(400).json({ error: 'Valid currentSkillId is required' });
    }
    const trimmedCurrent = currentSkillId.trim();
    const trimmedNext =
      typeof nextSkillId === 'string' && nextSkillId.trim()
        ? nextSkillId.trim().slice(0, 64)
        : null;

    const user = await getSafeUserById(authUser.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (!isLevelAllowedForUser(getSkillLevel(trimmedCurrent), user)) {
      return res.status(403).json({ error: 'Pro pass required for this level' });
    }

    const threshold = getSkillThreshold(trimmedCurrent);
    const evidenceRs = await executeSql(
      `SELECT ws.id, COUNT(sl.id) AS qualifying_sets
       FROM workout_sessions ws
       JOIN set_logs sl ON sl.session_id = ws.id
       WHERE ws.user_id = ?
         AND (ws.skill_id = ? OR sl.exercise_id = ?)
         AND (COALESCE(sl.reps, 0) >= ? OR COALESCE(sl.seconds, 0) >= ?)
         AND (? = 0 OR sl.clean_form = 1)
       GROUP BY ws.id
       HAVING COUNT(sl.id) >= ?
       LIMIT 1`,
      [
        authUser.id,
        trimmedCurrent,
        trimmedCurrent,
        threshold.minRepsOrSeconds,
        threshold.minRepsOrSeconds,
        threshold.requireCleanForm ? 1 : 0,
        threshold.minSets,
      ]
    );

    if (!evidenceRs.rows || evidenceRs.rows.length === 0) {
      return res.status(400).json({
        error: 'Mastery not yet verified',
        required: threshold,
      });
    }

    let mastered = [];
    try {
      mastered = JSON.parse(user.mastered_skills || '[]');
    } catch {
      mastered = [];
    }

    if (!mastered.includes(trimmedCurrent)) {
      mastered.push(trimmedCurrent);
    }

    const highestMasteredLevel = Math.max(
      0,
      ...mastered.map((id) => getSkillLevel(id))
    );

    let active = user.active_skill_id;
    if (trimmedNext) {
      const nextLevel = getSkillLevel(trimmedNext);
      if (nextLevel > highestMasteredLevel + 1) {
        return res.status(400).json({ error: 'Cannot skip skill levels' });
      }
      if (!isLevelAllowedForUser(nextLevel, user)) {
        return res.status(403).json({ error: 'Pro pass required for this level' });
      }
      active = trimmedNext;
    } else {
      active = trimmedCurrent;
    }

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
