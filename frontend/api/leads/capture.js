export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, countryCode, contactNumber, source } = req.body || {};

    if (!name || !email || !contactNumber) {
      return res.status(400).json({ error: 'Name, email, and contact number are required' });
    }

    const tursoUrl = (process.env.TURSO_DATABASE_URL || '').trim().replace(/^["']|["']$/g, '');
    const tursoToken = (process.env.TURSO_AUTH_TOKEN || '').trim().replace(/^["']|["']$/g, '');

    if (!tursoUrl || !tursoToken) {
      console.error('Turso credentials missing on server');
      return res.status(500).json({ error: 'Lead storage is not configured' });
    }

    const lead = {
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      countryCode: String(countryCode || '+91').trim(),
      contactNumber: String(contactNumber).trim(),
      source: String(source || 'instagram').trim(),
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19)
    };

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
              sql: `CREATE TABLE IF NOT EXISTS leads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                country_code TEXT DEFAULT '+91',
                contact_number TEXT NOT NULL,
                source TEXT DEFAULT 'instagram',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
              )`
            }
          },
          {
            type: 'execute',
            stmt: {
              sql: `INSERT INTO leads (name, email, country_code, contact_number, source, created_at)
                    VALUES (?, ?, ?, ?, ?, ?)`,
              args: [
                { type: 'text', value: lead.name },
                { type: 'text', value: lead.email },
                { type: 'text', value: lead.countryCode },
                { type: 'text', value: lead.contactNumber },
                { type: 'text', value: lead.source },
                { type: 'text', value: lead.createdAt }
              ]
            }
          },
          { type: 'close' }
        ]
      })
    });

    if (!tursoRes.ok) {
      const errText = await tursoRes.text();
      console.error('Turso lead insert failed:', tursoRes.status, errText);
      return res.status(500).json({ error: 'Failed to save lead to database' });
    }

    const tursoData = await tursoRes.json();
    const insertResult = tursoData?.results?.[1];
    if (insertResult?.type === 'error') {
      console.error('Turso pipeline error:', insertResult.error);
      return res.status(500).json({ error: 'Failed to save lead to database' });
    }

    return res.status(201).json({
      success: true,
      message: 'Full guide will be sent to you via email soon. Catch our upcoming updates below.',
      syncedToTurso: true,
      lead
    });
  } catch (error) {
    console.error('Lead capture error:', error);
    return res.status(500).json({ error: 'Internal server error processing lead' });
  }
}
