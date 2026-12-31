import {
  applyCors,
  ensureProSchema,
  executeSql,
  getSafeUserById,
  parseUserPrefs,
  readJsonBody,
  verifyRequestUser,
} from '../../_lib/turso.js';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,PATCH,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST' && req.method !== 'PATCH') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    await ensureProSchema();
    const user = await getSafeUserById(authUser.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const current = parseUserPrefs(user.prefs);
    const parsedBody = readJsonBody(req);
    if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
    const body = parsedBody.body;
    const nextPrefs = {
      hideNumbers: typeof body.hideNumbers === 'boolean' ? body.hideNumbers : current.hideNumbers,
      disclaimerAccepted:
        typeof body.disclaimerAccepted === 'boolean'
          ? body.disclaimerAccepted
          : current.disclaimerAccepted,
    };

    await executeSql(`UPDATE users SET prefs = ? WHERE id = ?`, [
      JSON.stringify(nextPrefs),
      authUser.id,
    ]);

    const updatedUser = await getSafeUserById(authUser.id);
    return res.status(200).json({ prefs: nextPrefs, user: updatedUser });
  } catch (err) {
    console.error('Vercel auth/prefs error:', err);
    return res.status(500).json({ error: 'Failed to update preferences' });
  }
}
