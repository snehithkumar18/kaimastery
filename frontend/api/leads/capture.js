import { readJsonBody } from '../_lib/turso.js';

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
    const parsedBody = readJsonBody(req);
    if (!parsedBody.ok) return res.status(400).json({ error: 'invalid_json' });
    const { name, email, countryCode, contactNumber, source } = parsedBody.body;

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

    // Optional auto-email disabled by default — we collect leads now and send bulk updates later via Resend.
    let emailSent = false;
    const resendKey = (process.env.RESEND_API_KEY || '').trim();
    const resendFrom = (process.env.RESEND_FROM_EMAIL || 'KAI Mastery <onboarding@resend.dev>').trim();
    const autoSendOnCapture = process.env.RESEND_AUTO_SEND_ON_CAPTURE === 'true';
    if (resendKey && autoSendOnCapture) {
      const safeName = lead.name.replace(/[<>]/g, '');
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [lead.email],
            subject: 'Your Free 7-Skill Calisthenics Master Guide — KAI Mastery',
            html: `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:28px;color:#111;background:#fff;border:1px solid #e5e7eb;border-radius:16px;">
              <p style="color:#ED1C24;font-weight:800;font-size:12px;letter-spacing:0.15em;text-transform:uppercase;margin:0 0 8px;">KAI MASTERY</p>
              <h1 style="font-size:24px;margin:0 0 12px;">Welcome, ${safeName}!</h1>
              <p style="font-size:15px;line-height:1.6;color:#334155;margin:0 0 20px;">Here is your free <strong>7-Skill Calisthenics Master Guide</strong>. Follow the step-by-step progressions from Push-Up Foundation through the Elbow Lever and beyond.</p>
              <a href="https://kaimastery.vercel.app/guide/index.html" style="display:inline-block;background:#ED1C24;color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 24px;border-radius:12px;">Open Your Free 7-Skill Guide →</a>
              <p style="font-size:13px;line-height:1.6;color:#64748b;margin:22px 0 0;">Ready to train with guided timers &amp; smooth animations? Levels 1–5 (including the Elbow Lever) are free inside the app:<br><a href="https://kaimastery.vercel.app" style="color:#111;font-weight:700;">kaimastery.vercel.app</a></p>
            </div>`
          })
        });
        emailSent = emailRes.ok;
        if (!emailRes.ok) {
          console.error('Resend send failed:', emailRes.status, await emailRes.text());
        }
      } catch (emailErr) {
        console.error('Resend guide email error:', emailErr);
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Details received! Your free guide is ready to download below.',
      syncedToTurso: true,
      emailSent,
      lead
    });
  } catch (error) {
    console.error('Lead capture error:', error);
    return res.status(500).json({ error: 'Internal server error processing lead' });
  }
}
