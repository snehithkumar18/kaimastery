import { applyCors, executeSql, readJsonBody, verifyRequestUser } from '../../_lib/turso.js';

// Automatically hide a post pending review once it receives 3 distinct user reports.
export const AUTO_HIDE_REPORT_THRESHOLD = 3;

export async function ensureModerationTables() {
  await executeSql(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reporter_user_id INTEGER NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      reason TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await executeSql(
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_reports_unique_target
     ON reports(reporter_user_id, target_type, target_id)`
  );
  await executeSql(`
    CREATE TABLE IF NOT EXISTS blocked_users (
      blocker_user_id INTEGER NOT NULL,
      blocked_user_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (blocker_user_id, blocked_user_id)
    );
  `);
}

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    const parsedBody = readJsonBody(req);
    if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
    const { targetType, targetId, reason } = parsedBody.body;
    if (targetType !== 'post' && targetType !== 'comment') {
      return res.status(400).json({ error: 'targetType must be post or comment' });
    }
    const safeTargetId = String(targetId || '').trim().slice(0, 64);
    if (!safeTargetId) {
      return res.status(400).json({ error: 'targetId is required' });
    }
    const safeReason =
      typeof reason === 'string' && reason.trim()
        ? reason.trim().slice(0, 300)
        : 'Inappropriate content';

    await ensureModerationTables();

    const ins = await executeSql(
      `INSERT OR IGNORE INTO reports (reporter_user_id, target_type, target_id, reason)
       VALUES (?, ?, ?, ?)`,
      [authUser.id, targetType, safeTargetId, safeReason]
    );

    let hidden = false;
    if (targetType === 'post') {
      const countRs = await executeSql(
        `SELECT COUNT(DISTINCT reporter_user_id) AS report_count
         FROM reports
         WHERE target_type = 'post' AND target_id = ?`,
        [safeTargetId]
      );
      const reportCount = Number(countRs.rows?.[0]?.report_count || 0);
      if (reportCount >= AUTO_HIDE_REPORT_THRESHOLD) {
        await executeSql(`UPDATE community_posts SET hidden = 1 WHERE id = ?`, [Number(safeTargetId) || safeTargetId]);
        hidden = true;
      }
    }

    return res.status(200).json({
      reported: true,
      duplicate: ins.affectedRowCount === 0,
      hidden,
    });
  } catch (err) {
    console.error('Vercel community/report error:', err);
    return res.status(500).json({ error: 'Failed to submit report' });
  }
}
