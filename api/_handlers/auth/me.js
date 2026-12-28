import { applyCors, getSafeUserById, verifyRequestUser } from '../../_lib/turso.js';

export default async function handler(req, res) {
  applyCors(req, res, 'GET,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const authUser = verifyRequestUser(req);
    if (!authUser?.id) return res.status(401).json({ error: 'Access token required' });

    const user = await getSafeUserById(authUser.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.status(200).json({ user });
  } catch (err) {
    console.error('Vercel auth/me error:', err);
    return res.status(500).json({ error: 'Failed to fetch user profile' });
  }
}
