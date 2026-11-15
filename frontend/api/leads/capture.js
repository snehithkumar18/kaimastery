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
      createdAt: new Date().toISOString()
    };

    // Helper to escape CSV field safely
    const escapeCsv = (val) => {
      const s = String(val == null ? '' : val);
      return `"${s.replace(/"/g, '""')}"`;
    };

    // CSV format: id,name,email,country_code,contact_number,source,created_at
    const timestampId = Date.now();
    const csvLine = [
      escapeCsv(timestampId),
      escapeCsv(lead.name),
      escapeCsv(lead.email),
      escapeCsv(lead.countryCode),
      escapeCsv(lead.contactNumber),
      escapeCsv(lead.source),
      escapeCsv(lead.createdAt)
    ].join(',');

    // 1. Direct GitHub Repository CSV Sync
    // When GITHUB_TOKEN or GH_TOKEN is provided in Vercel environment variables,
    // each lead is automatically appended to leads.csv directly in the GitHub repo!
    const ghToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
    const repoOwner = process.env.GITHUB_REPO_OWNER || 'snehithkumar18';
    const repoName = process.env.GITHUB_REPO_NAME || 'kaimastery';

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

          await fetch(fileUrl, {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${ghToken}`,
              'Accept': 'application/vnd.github.v3+json',
              'Content-Type': 'application/json',
              'User-Agent': 'Kai-Mastery-App'
            },
            body: JSON.stringify({
              message: `feat(leads): new athlete lead from Instagram - ${lead.name}`,
              content: Buffer.from(updatedText).toString('base64'),
              sha: fileData.sha,
              branch: 'main'
            })
          });
        }
      } catch (ghErr) {
        console.warn('GitHub leads.csv update warning:', ghErr);
      }
    }

    // 2. Forward to external webhook if configured (Google Sheets, Discord, Make, Zapier)
    const webhookUrl = process.env.LEADS_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(lead)
        });
      } catch (webhookErr) {
        console.warn('Webhook forwarding warning:', webhookErr);
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Full guide will be sent to you via email soon. Catch our upcoming updates below.',
      lead
    });
  } catch (error) {
    console.error('Vercel serverless lead error:', error);
    return res.status(500).json({ error: 'Internal server error processing lead' });
  }
}
