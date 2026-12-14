import { applyCors, executeSql, verifyRequestUser } from '../../_lib/turso.js';
import { encryptImageDataUrl } from '../../_lib/cryptoMedia.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '3mb',
    },
  },
};

async function ensureCommunityTables() {
  await executeSql(`
    CREATE TABLE IF NOT EXISTS encrypted_media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      mime_type TEXT NOT NULL,
      encrypted_blob TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await executeSql(`
    CREATE TABLE IF NOT EXISTS community_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      author_name TEXT NOT NULL,
      author_avatar TEXT NOT NULL,
      tier TEXT DEFAULT 'KAI Athlete',
      image_url TEXT DEFAULT '/poses/straddle_planche.jpg',
      caption TEXT NOT NULL,
      likes_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await executeSql(`
    CREATE TABLE IF NOT EXISTS community_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      author_name TEXT NOT NULL,
      author_avatar TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

export default async function handler(req, res) {
  applyCors(req, res, 'GET,POST,PATCH,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await ensureCommunityTables();

    if (req.method === 'GET') {
      const postsRs = await executeSql(
        'SELECT id, user_id, author_name, author_avatar, tier, image_url, caption, likes_count, created_at FROM community_posts ORDER BY id DESC LIMIT 30'
      );
      const commentsRs = await executeSql(
        'SELECT id, post_id, author_name, author_avatar, text, created_at FROM community_comments ORDER BY id ASC LIMIT 200'
      );

      const commentsByPost = new Map();
      for (const c of commentsRs.rows) {
        const list = commentsByPost.get(c.post_id) || [];
        list.push({
          id: String(c.id),
          author: c.author_name,
          avatar: c.author_avatar,
          text: c.text,
          timeAgo: c.created_at,
        });
        commentsByPost.set(c.post_id, list);
      }

      const posts = postsRs.rows.map((p) => {
        const comments = commentsByPost.get(p.id) || [];
        return {
          id: String(p.id),
          author: p.author_name,
          avatar: p.author_avatar,
          tier: p.tier || 'KAI Athlete',
          image: p.image_url || '/poses/straddle_planche.jpg',
          caption: p.caption,
          likes: Number(p.likes_count || 0),
          commentsCount: comments.length,
          isLiked: false,
          isBookmarked: false,
          isFollowing: false,
          timeAgo: p.created_at,
          comments,
        };
      });

      return res.status(200).json({ posts });
    }

    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    if (req.method === 'POST') {
      const { caption, image, uploadedImageDataUrl, tier } = req.body || {};
      if (typeof caption !== 'string' || !caption.trim() || caption.trim().length > 1000) {
        return res.status(400).json({ error: 'Valid post caption (1-1000 chars) is required' });
      }

      const authorName = String(authUser.name || 'Athlete').slice(0, 80);
      const authorAvatar = authorName.slice(0, 2).toUpperCase();
      let safeImage = typeof image === 'string' && image.startsWith('/poses/') ? image.slice(0, 120) : '/poses/straddle_planche.jpg';
      const safeTier = typeof tier === 'string' ? tier.slice(0, 60) : 'KAI Athlete';

      if (typeof uploadedImageDataUrl === 'string' && uploadedImageDataUrl.startsWith('data:image/')) {
        const { mimeType, encryptedBlob } = encryptImageDataUrl(uploadedImageDataUrl);
        const mediaIns = await executeSql(
          'INSERT INTO encrypted_media (user_id, mime_type, encrypted_blob) VALUES (?, ?, ?)',
          [authUser.id, mimeType, encryptedBlob]
        );
        safeImage = `/api/community/media?id=${mediaIns.lastInsertRowid}`;
      }

      const ins = await executeSql(
        `INSERT INTO community_posts (user_id, author_name, author_avatar, tier, image_url, caption, likes_count)
         VALUES (?, ?, ?, ?, ?, ?, 0)`,
        [authUser.id, authorName, authorAvatar, safeTier, safeImage, caption.trim()]
      );

      return res.status(201).json({
        post: {
          id: String(ins.lastInsertRowid),
          author: authorName,
          avatar: authorAvatar,
          tier: safeTier,
          image: safeImage,
          caption: caption.trim(),
          likes: 0,
          commentsCount: 0,
          isLiked: false,
          isBookmarked: false,
          isFollowing: false,
          timeAgo: 'Just now',
          comments: [],
        },
      });
    }

    if (req.method === 'PATCH') {
      const { postId, delta } = req.body || {};
      const id = Number(postId);
      if (!id) return res.status(400).json({ error: 'Valid postId is required' });
      const step = Number(delta) < 0 ? -1 : 1;

      await executeSql(
        'UPDATE community_posts SET likes_count = MAX(0, likes_count + ?) WHERE id = ?',
        [step, id]
      );
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Vercel community/posts error:', err);
    return res.status(500).json({ error: 'Failed to process community posts' });
  }
}
