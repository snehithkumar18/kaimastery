import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { applyCors, executeSql, getJwtSecret, getSafeUserById, isValidEmail, readJsonBody } from '../../_lib/turso.js';

export default async function handler(req, res) {
  applyCors(req, res, 'POST,OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const parsedBody = readJsonBody(req);
    if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
    const { email, password } = parsedBody.body;
    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const rs = await executeSql('SELECT id, password_hash FROM users WHERE LOWER(email) = LOWER(?)', [email.trim()]);
    const row = rs.rows[0];
    if (!row || !row.password_hash) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(String(password), row.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const safeUser = await getSafeUserById(row.id);
    const token = jwt.sign(
      { id: safeUser.id, email: safeUser.email, name: safeUser.name },
      getJwtSecret(),
      { expiresIn: '30d' }
    );

    return res.status(200).json({ message: 'Logged in successfully', user: safeUser, token });
  } catch (err) {
    console.error('Vercel login error:', err);
    return res.status(500).json({ error: 'Internal server error during login' });
  }
}
