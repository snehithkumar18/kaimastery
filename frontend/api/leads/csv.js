import crypto from 'node:crypto';
import { applyCors } from '../_lib/turso.js';

function isValidAdminKey(provided, expected) {
  if (!expected || typeof provided !== 'string') return false;
  const bufA = Buffer.from(provided, 'utf8');
  const bufB = Buffer.from(expected, 'utf8');
  return bufA.length > 0 && bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

export default async function handler(req, res) {
  applyCors(req, res, 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const adminKey = process.env.ADMIN_API_KEY;
  const providedKey = String(req.headers['x-admin-key'] || (req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
  if (!isValidAdminKey(providedKey, adminKey)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const tursoUrl = (process.env.TURSO_DATABASE_URL || '').trim().replace(/^["']|["']$/g, '');
    const tursoToken = (process.env.TURSO_AUTH_TOKEN || '').trim().replace(/^["']|["']$/g, '');
    if (!tursoUrl || !tursoToken) {
      return res.status(500).json({ error: 'Turso database not configured' });
    }

    const httpUrl = tursoUrl.replace(/^libsql:\/\//i, 'https://').replace(/\/$/, '') + '/v2/pipeline';
    const tursoRes = await fetch(httpUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tursoToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        requests: [
          {
            type: 'execute',
            stmt: {
              sql: 'SELECT created_at, name, email, country_code, contact_number, source FROM leads ORDER BY created_at DESC'
            }
          },
          { type: 'close' }
        ]
      })
    });

    if (!tursoRes.ok) {
      return res.status(500).json({ error: 'Failed to read leads from Turso' });
    }

    const data = await tursoRes.json();
    const rows = data?.results?.[0]?.response?.result?.rows || [];
    const escapeCsv = (val) => {
      let s = String(val == null ? '' : val);
      if (/^[=@\t\r-]/.test(s) || (/^\+/.test(s) && !/^\+\d{1,4}$/.test(s))) {
        s = `'${s}`;
      }
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };

    const csvLines = ['Timestamp,Name,Email,CountryCode,ContactNumber,Source'];
    for (const row of rows) {
      csvLines.push(row.map(cell => escapeCsv(cell?.value ?? '')).join(','));
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="kai_mastery_leads.csv"');
    return res.status(200).send(csvLines.join('\n') + '\n');
  } catch (err) {
    console.error('Download CSV error:', err);
    return res.status(500).json({ error: 'Internal server error downloading CSV' });
  }
}
