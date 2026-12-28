import { applyCors, executeSql } from '../../_lib/turso.js';
import { decryptImageBlob } from '../../_lib/cryptoMedia.js';

export default async function handler(req, res) {
  applyCors(req, res, 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const id = Number(req.query?.id);
    if (!id) return res.status(400).json({ error: 'Valid media id is required' });

    const rs = await executeSql(
      'SELECT mime_type, encrypted_blob FROM encrypted_media WHERE id = ?',
      [id]
    );
    const row = rs.rows[0];
    if (!row) return res.status(404).json({ error: 'Media not found' });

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
