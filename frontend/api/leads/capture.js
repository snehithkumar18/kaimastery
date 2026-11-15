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
      countryCode: countryCode || '+1',
      contactNumber: contactNumber.trim(),
      source: source || 'instagram',
      createdAt: new Date().toISOString()
    };

    // Forward to external webhook if configured in Vercel environment variables (e.g. Google Sheets, Make, Zapier, Discord)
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
