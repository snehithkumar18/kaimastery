export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const adminKey = process.env.ADMIN_API_KEY;
  const providedKey = req.headers['x-admin-key'] || (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!adminKey || providedKey !== adminKey) {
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
              sql: 'SELECT id, name, email, country_code, contact_number, source, created_at FROM leads ORDER BY created_at DESC'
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
    const result = data?.results?.[0]?.response?.result;
    const cols = (result?.cols || []).map(c => c.name);
    const leads = (result?.rows || []).map(row => {
      const obj = {};
      cols.forEach((col, i) => {
        obj[col] = row[i]?.value ?? null;
      });
      return obj;
    });

    return res.status(200).json({
      success: true,
      count: leads.length,
      leads
    });
  } catch (err) {
    console.error('Leads fetch error:', err);
    return res.status(500).json({ error: 'Internal server error reading leads' });
  }
}
