import {
  applyCors,
  executeBatch,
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

    const {
      skillId,
      stageId,
      templateName,
      durationSeconds,
      setsCompleted,
      effortRating,
      discomfortFlag,
      notes,
      sets,
    } = parsedBody.body;

    const safeSkillId = typeof skillId === 'string' && skillId.trim() ? skillId.trim().slice(0, 64) : 'push_up';
    const user = await getSafeUserById(authUser.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (!isLevelAllowedForUser(getSkillLevel(safeSkillId), user)) {
      return res.status(403).json({ error: 'Pro pass required for this level' });
    }

    const safeDuration = Math.max(0, Math.min(86400, Number(durationSeconds) || 0));
    const safeSetsCompleted = Math.max(0, Math.min(200, Number(setsCompleted) || 0));
    const safeEffort = Math.max(1, Math.min(5, Number(effortRating) || 3));
    const safeNotes = typeof notes === 'string' ? notes.slice(0, 1000) : '';
    const safeSets = Array.isArray(sets) ? sets.slice(0, 100) : [];

    const result = await executeSql(
      `INSERT INTO workout_sessions (user_id, skill_id, stage_id, template_name, duration_seconds, sets_completed, effort_rating, discomfort_flag, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        authUser.id,
        typeof skillId === 'string' ? skillId.slice(0, 64) : 'push_up',
        typeof stageId === 'string' ? stageId.slice(0, 64) : 'stage_1',
        typeof templateName === 'string' ? templateName.slice(0, 120) : 'Calisthenics Session',
        safeDuration,
        safeSetsCompleted,
        safeEffort,
        discomfortFlag ? 1 : 0,
        safeNotes,
      ]
    );

    const sessionId = result.lastInsertRowid;
    if (safeSets.length > 0) {
      const statements = safeSets.map((s = {}, i) => ({
        sql: `INSERT INTO set_logs (session_id, exercise_id, set_number, reps, seconds, effort, clean_form)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [
          sessionId,
          typeof s.exerciseId === 'string' ? s.exerciseId.slice(0, 64) : 'exercise',
          Number(s.setNumber) || i + 1,
          Number(s.reps) || 0,
          Number(s.seconds) || 0,
          typeof s.effort === 'string' ? s.effort.slice(0, 32) : 'Good',
          s.cleanForm !== false ? 1 : 0,
        ],
      }));
      await executeBatch(statements);
    }

    await executeSql('UPDATE users SET streak_days = streak_days + 1 WHERE id = ?', [authUser.id]);
    const updatedUser = await getSafeUserById(authUser.id);

    return res.status(201).json({
      message: 'Workout saved successfully',
      sessionId,
      user: updatedUser,
    });
  } catch (err) {
    console.error('Vercel workouts/log error:', err);
    return res.status(500).json({ error: 'Failed to save workout session' });
  }
}
