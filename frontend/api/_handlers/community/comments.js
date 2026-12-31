import { applyCors, executeSql, readJsonBody, verifyRequestUser } from '../../_lib/turso.js';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    const parsedBody = readJsonBody(req);
    if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
    const { postId, text } = parsedBody.body;
    const id = Number(postId);
    if (!id || typeof text !== 'string' || !text.trim() || text.trim().length > 500) {
      return res.status(400).json({ error: 'Valid postId and comment text (1-500 chars) required' });
    }

    const authorName = String(authUser.name || 'Athlete').slice(0, 80);
    const authorAvatar = authorName.slice(0, 2).toUpperCase();

    const ins = await executeSql(
      `INSERT INTO community_comments (post_id, user_id, author_name, author_avatar, text)
       VALUES (?, ?, ?, ?, ?)`,
      [id, authUser.id, authorName, authorAvatar, text.trim()]
    );

    return res.status(201).json({
      comment: {
        id: String(ins.lastInsertRowid),
        author: authorName,
        avatar: authorAvatar,
        text: text.trim(),
        timeAgo: 'Just now',
      },
    });
  } catch (err) {
    console.error('Vercel community/comments error:', err);
    return res.status(500).json({ error: 'Failed to save comment' });
  }
}
