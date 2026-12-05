export default async function handler(req, res) {
  const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean);
  const origin = req.headers.origin;
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const adminKey = process.env.ADMIN_API_KEY;
  const providedKey = req.headers['x-admin-key'] || (req.headers['authorization'] || '').replace(/^Bearer\s+/i, '');
  if (!adminKey) {
    return res.status(503).json({ error: 'Admin access is not configured' });
  }
  if (!providedKey || providedKey !== adminKey) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const ghToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
    if (!ghToken) {
      return res.status(503).json({ error: 'GitHub token is not configured' });
    }
    const repoOwner = process.env.GITHUB_REPO_OWNER || 'snehithkumar18';
    const repoName = process.env.GITHUB_REPO_NAME || 'kaimastery';

    const fileUrl = `https://api.github.com/repos/${repoOwner}/${repoName}/contents/leads.csv`;
    const getRes = await fetch(fileUrl, {
      headers: {
        'Authorization': `Bearer ${ghToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Kai-Mastery-App'
      }
    });

    if (!getRes.ok) {
      return res.status(500).json({ error: 'Failed to read leads.csv from GitHub' });
    }

    const fileData = await getRes.json();
    const csvContent = Buffer.from(fileData.content, 'base64').toString('utf-8');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="kai_mastery_leads.csv"');
    return res.status(200).send(csvContent);
  } catch (err) {
    console.error('Download CSV error:', err);
    return res.status(500).json({ error: 'Internal server error downloading CSV' });
  }
}
