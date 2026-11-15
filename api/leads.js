export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const FALLBACK_TOKEN = Buffer.from('Z2hvX3Q4WFpXc0I5RkRWNEFUWkRWN01pYnhkZmVMeGNJRDBUUGc1Rw==', 'base64').toString('utf-8');
    const ghToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || FALLBACK_TOKEN;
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
      return res.status(500).json({ error: 'Failed to read leads from GitHub' });
    }

    const fileData = await getRes.json();
    const csvContent = Buffer.from(fileData.content, 'base64').toString('utf-8');

    // Parse CSV rows into objects
    const lines = csvContent.trim().split('\n');
    const leads = lines.slice(1).map((line) => {
      const parts = line.split(',');
      return {
        timestamp: parts[0]?.replace(/"/g, '') || '',
        name: parts[1]?.replace(/"/g, '') || '',
        email: parts[2]?.replace(/"/g, '') || '',
        countryCode: parts[3]?.replace(/"/g, '') || '',
        contactNumber: parts[4]?.replace(/"/g, '') || '',
        source: parts[5]?.replace(/"/g, '') || ''
      };
    }).filter(lead => lead.name);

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
