import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { applyCors, executeSql, getJwtSecret, getSafeUserById, readJsonBody, SAFE_USER_COLS } from '../../_lib/turso.js';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const clerkSecret = process.env.CLERK_SECRET_KEY;
    if (!clerkSecret) {
      return res.status(503).json({ error: 'Clerk verification is not configured on server' });
    }

    const parsedBody = readJsonBody(req);
    if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
    const reqBody = parsedBody.body;

    const authHeader = req.headers.authorization || '';
    const clerkToken = (authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '') || reqBody?.clerkToken;
    if (!clerkToken) {
      return res.status(401).json({ error: 'Clerk session token required' });
    }

    const decodedHeader = jwt.decode(clerkToken, { complete: true });
    const kid = decodedHeader?.header?.kid;
    if (!kid) {
      return res.status(401).json({ error: 'Invalid Clerk token header' });
    }

    const jwksRes = await fetch('https://api.clerk.com/v1/jwks', {
      headers: { Authorization: `Bearer ${clerkSecret}` },
    });
    if (!jwksRes.ok) {
      return res.status(502).json({ error: 'Failed to verify Clerk signing keys' });
    }
    const { keys = [] } = await jwksRes.json();
    const jwk = keys.find((k) => k.kid === kid);
    if (!jwk) {
      return res.status(401).json({ error: 'Unknown Clerk signing key' });
    }

    const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    const verifiedPayload = jwt.verify(clerkToken, publicKey, { algorithms: ['RS256'] });
    const verifiedClerkId = verifiedPayload?.sub;
    if (!verifiedClerkId) {
      return res.status(401).json({ error: 'Invalid Clerk session subject' });
    }

    const clerkUserRes = await fetch(`https://api.clerk.com/v1/users/${encodeURIComponent(verifiedClerkId)}`, {
      headers: { Authorization: `Bearer ${clerkSecret}` },
    });
    if (!clerkUserRes.ok) {
      return res.status(401).json({ error: 'Failed to fetch verified Clerk user' });
    }
    const clerkUser = await clerkUserRes.json();
    const primaryEmailObj =
      (clerkUser.email_addresses || []).find((e) => e.id === clerkUser.primary_email_address_id) ||
      clerkUser.email_addresses?.[0];
    const verifiedEmail = primaryEmailObj?.email_address;
    if (!verifiedEmail) {
      return res.status(400).json({ error: 'Verified Clerk email is required' });
    }

    const cleanEmail = verifiedEmail.toLowerCase().trim();
    const verifiedName =
      [clerkUser.first_name, clerkUser.last_name].filter(Boolean).join(' ') || reqBody?.name || 'Athlete';
    const avatarUrl = clerkUser.image_url || '';

    let user = (await executeSql(`SELECT ${SAFE_USER_COLS} FROM users WHERE clerk_id = ?`, [verifiedClerkId])).rows[0];
    if (user) {
      await executeSql(
        'UPDATE users SET name = COALESCE(?, name), avatar_url = COALESCE(?, avatar_url) WHERE clerk_id = ?',
        [verifiedName, avatarUrl || user.avatar_url, verifiedClerkId]
      );
      user = await getSafeUserById(user.id);
    } else {
      const byEmail = (await executeSql(`SELECT id FROM users WHERE LOWER(email) = LOWER(?)`, [cleanEmail])).rows[0];
      if (byEmail) {
        await executeSql(
          'UPDATE users SET clerk_id = ?, avatar_url = COALESCE(?, avatar_url) WHERE id = ?',
          [verifiedClerkId, avatarUrl, byEmail.id]
        );
        user = await getSafeUserById(byEmail.id);
      } else {
        const ins = await executeSql(
          `INSERT INTO users (name, email, password_hash, fitness_goal, fitness_level, active_skill_id, mastered_skills, diagnostic_completed, clerk_id, avatar_url)
           VALUES (?, ?, 'clerk_authenticated', 'Calisthenics Mastery', 'Beginner', 'push_up', '[]', 0, ?, ?)`,
          [verifiedName, cleanEmail, verifiedClerkId, avatarUrl]
        );
        user = await getSafeUserById(ins.lastInsertRowid);
      }
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, clerkId: user.clerk_id },
      getJwtSecret(),
      { expiresIn: '30d' }
    );

    return res.status(200).json({ message: 'Clerk authentication synced successfully', user, token });
  } catch (err) {
    console.error('Vercel Clerk sync error:', err);
    return res.status(500).json({ error: 'Failed to sync Clerk account' });
  }
}
