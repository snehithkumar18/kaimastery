import { applyCors, executeSql } from '../../_lib/turso.js';
import { decryptImageBlob } from '../../_lib/cryptoMedia.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req, res) {
  applyCors(req, res, 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const publicId = String(req.query?.public_id || req.query?.id || '').trim();
    if (!UUID_REGEX.test(publicId)) {
      return res.status(400).json({ error: 'Valid media UUID is required' });
    }

    const rs = await executeSql(
      `SELECT em.mime_type, em.encrypted_blob, cp.hidden AS post_hidden
       FROM encrypted_media em
       LEFT JOIN community_posts cp ON cp.image_url = ('/api/community/media?id=' || em.public_id)
       WHERE em.public_id = ?
       LIMIT 1`,
      [publicId]
    );
    const row = rs.rows[0];
    if (!row || Number(row.post_hidden || 0) === 1) {
      return res.status(404).json({ error: 'Media not found' });
    }

    const plainBuffer = decryptImageBlob(row.encrypted_blob);
    res.setHeader('Content-Type', row.mime_type || 'image/jpeg');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(plainBuffer);
  } catch (err) {
    console.error('Encrypted media read error:', err);
    return res.status(500).json({ error: 'Failed to decrypt media' });
  }
}
