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
    const { name, email, password, fitnessGoal, fitnessLevel } = parsedBody.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (String(name).trim().length > 120 || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid name and email address' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await executeSql('SELECT id FROM users WHERE LOWER(email) = LOWER(?)', [normalizedEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const insert = await executeSql(
      `INSERT INTO users (name, email, password_hash, fitness_goal, fitness_level, active_skill_id, mastered_skills, diagnostic_completed)
       VALUES (?, ?, ?, ?, ?, 'push_up', '[]', 0)`,
      [
        String(name).trim(),
        normalizedEmail,
        passwordHash,
        String(fitnessGoal || 'Calisthenics Mastery').slice(0, 80),
        String(fitnessLevel || 'Beginner').slice(0, 40),
      ]
    );

    const newUser = await getSafeUserById(insert.lastInsertRowid);
    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, name: newUser.name },
      getJwtSecret(),
      { expiresIn: '30d' }
    );

    return res.status(201).json({ message: 'Account created successfully', user: newUser, token });
  } catch (err) {
    console.error('Vercel signup error:', err);
    return res.status(500).json({ error: 'Failed to create account. Please try again.' });
  }
}
