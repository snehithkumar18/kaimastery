import { applyCors, executeSql, readJsonBody, verifyRequestUser } from '../../_lib/turso.js';

async function ensureDietTable() {
  await executeSql(`
    CREATE TABLE IF NOT EXISTS diet_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      log_date TEXT NOT NULL,
      name TEXT NOT NULL,
      serving TEXT NOT NULL,
      calories INTEGER DEFAULT 0,
      protein INTEGER DEFAULT 0,
      carbs INTEGER DEFAULT 0,
      fats INTEGER DEFAULT 0,
      source TEXT DEFAULT 'quick',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

export default async function handler(req, res) {
  applyCors(req, res, 'GET,POST,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    await ensureDietTable();

    if (req.method === 'GET') {
      const date = String(req.query?.date || new Date().toISOString().slice(0, 10)).slice(0, 10);
      const rs = await executeSql(
        'SELECT id, log_date, name, serving, calories, protein, carbs, fats, source, created_at FROM diet_logs WHERE user_id = ? AND log_date = ? ORDER BY id DESC LIMIT 100',
        [authUser.id, date]
      );
      return res.status(200).json({ logs: rs.rows });
    }

    if (req.method === 'POST') {
      const parsedBody = readJsonBody(req);
      if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
      const { date, name, serving, calories, protein, carbs, fats, source } = parsedBody.body;
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Food name is required' });
      }
      const logDate = String(date || new Date().toISOString().slice(0, 10)).slice(0, 10);
      const ins = await executeSql(
        `INSERT INTO diet_logs (user_id, log_date, name, serving, calories, protein, carbs, fats, source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          authUser.id,
          logDate,
          name.trim().slice(0, 120),
          String(serving || '1 serving').slice(0, 80),
          Math.max(0, Math.min(5000, Math.round(Number(calories) || 0))),
          Math.max(0, Math.min(500, Math.round(Number(protein) || 0))),
          Math.max(0, Math.min(800, Math.round(Number(carbs) || 0))),
          Math.max(0, Math.min(500, Math.round(Number(fats) || 0))),
          String(source || 'quick').slice(0, 20),
        ]
      );

      return res.status(201).json({
        log: {
          id: String(ins.lastInsertRowid),
          log_date: logDate,
          name: name.trim().slice(0, 120),
          serving: String(serving || '1 serving').slice(0, 80),
          calories: Math.max(0, Math.min(5000, Math.round(Number(calories) || 0))),
          protein: Math.max(0, Math.min(500, Math.round(Number(protein) || 0))),
          carbs: Math.max(0, Math.min(800, Math.round(Number(carbs) || 0))),
          fats: Math.max(0, Math.min(500, Math.round(Number(fats) || 0))),
          source: String(source || 'quick').slice(0, 20),
        },
      });
    }

    if (req.method === 'DELETE') {
      const parsedBody = readJsonBody(req);
      if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
      const id = Number(req.query?.id || parsedBody.body?.id);
      if (!id) return res.status(400).json({ error: 'Valid log id is required' });

      await executeSql('DELETE FROM diet_logs WHERE id = ? AND user_id = ?', [id, authUser.id]);
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Vercel diet/logs error:', err);
    return res.status(500).json({ error: 'Failed to process diet logs' });
  }
}
