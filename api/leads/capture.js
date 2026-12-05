export default async function handler(req, res) {
  // CORS configuration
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

    const lead = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      countryCode: countryCode || '+91',
      contactNumber: contactNumber.trim(),
      source: source || 'instagram',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19)
    };

    // Helper to escape CSV field safely and prevent CSV formula injection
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

    // Format matching leads.csv: Timestamp,Name,Email,CountryCode,ContactNumber,Source
    const csvLine = [
      escapeCsv(lead.createdAt),
      escapeCsv(lead.name),
      escapeCsv(lead.email),
      escapeCsv(lead.countryCode),
      escapeCsv(lead.contactNumber),
      escapeCsv(lead.source)
    ].join(',');

    // 0. Save directly to Turso Cloud (LibSQL HTTP pipeline) if configured
    let syncedToTurso = false;
    const tursoUrl = process.env.TURSO_DATABASE_URL;
    const tursoToken = process.env.TURSO_AUTH_TOKEN;
    if (tursoUrl && tursoToken) {
      try {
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
        if (tursoRes.ok) {
          syncedToTurso = true;
        }
      } catch (tursoErr) {
        console.warn('Turso lead sync error:', tursoErr);
      }
    }

    // 1. Live Google Sheets Webhook Delivery (Real-time Sheet row)
    const GOOGLE_SHEETS_WEBHOOK = 'https://script.google.com/macros/s/AKfycbzz5x8U8keee9wx-jmMi2aVcFPsVe15xHpcBVGVN1OyyvWwBjp1QfEcdFFntsKtm6YJ/exec';
    const webhookUrl = process.env.LEADS_WEBHOOK_URL || GOOGLE_SHEETS_WEBHOOK;
    let syncedToGoogleSheet = false;

    if (webhookUrl) {
      try {
        const sheetRes = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(lead)
        });
        if (sheetRes.ok) {
          syncedToGoogleSheet = true;
        }
      } catch (webhookErr) {
        console.warn('Google Sheet webhook error:', webhookErr);
      }
    }

    // 2. Direct GitHub Repository CSV Sync (requires env var, never hardcoded)
    const ghToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
    const repoOwner = process.env.GITHUB_REPO_OWNER || 'snehithkumar18';
    const repoName = process.env.GITHUB_REPO_NAME || 'kaimastery';

    let syncedToGithub = false;

    if (ghToken) {
      try {
        const fileUrl = `https://api.github.com/repos/${repoOwner}/${repoName}/contents/leads.csv`;
        const getRes = await fetch(fileUrl, {
          headers: {
            'Authorization': `Bearer ${ghToken}`,
            'Accept': 'application/vnd.github.v3+json',
            'User-Agent': 'Kai-Mastery-App'
          }
        });

        if (getRes.ok) {
          const fileData = await getRes.json();
          const existingText = Buffer.from(fileData.content, 'base64').toString('utf-8');
          const updatedText = existingText.trimEnd() + '\n' + csvLine + '\n';

          const putRes = await fetch(fileUrl, {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${ghToken}`,
              'Accept': 'application/vnd.github.v3+json',
              'Content-Type': 'application/json',
              'User-Agent': 'Kai-Mastery-App'
            },
            body: JSON.stringify({
              message: `feat(leads): capture new athlete lead - ${lead.name}`,
              content: Buffer.from(updatedText).toString('base64'),
              sha: fileData.sha,
              branch: 'main'
            })
          });

          if (putRes.ok) {
            syncedToGithub = true;
          }
        }
      } catch (ghErr) {
        console.warn('GitHub leads.csv sync error:', ghErr);
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Full guide will be sent to you via email soon. Catch our upcoming updates below.',
      syncedToTurso,
      syncedToGoogleSheet,
      syncedToGithub,
      lead
    });
  } catch (error) {
    console.error('Lead capture error:', error);
    return res.status(500).json({ error: 'Internal server error processing lead' });
  }
}
