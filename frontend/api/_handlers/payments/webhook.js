import crypto from 'node:crypto';

export const config = {
  api: {
    bodyParser: false,
  },
};

const EXPECTED_PLAN_PRICES = {
  hunter_pass: { INR: 499, USD: 19.99 },
  monarch_lifetime: { INR: 1499, USD: 49.99 },
};

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  const tursoUrl = process.env.TURSO_DATABASE_URL;
  const tursoToken = process.env.TURSO_AUTH_TOKEN;

  if (!secret || !tursoUrl || !tursoToken) {
    return res.status(503).json({ error: 'Payment webhook or database is not configured' });
  }

  try {
    const rawBody = await readRawBody(req);
    const sigHeader =
      req.headers['x-webhook-signature'] ||
      req.headers['webhook-signature'] ||
      '';

    if (!sigHeader) {
      return res.status(401).json({ error: 'Missing webhook signature' });
    }

    const expectedHex = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    const providedBuf = Buffer.from(String(sigHeader).trim(), 'utf8');
    const expectedBuf = Buffer.from(expectedHex, 'utf8');

    if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }

    const payload = JSON.parse(rawBody.toString('utf8'));
    const eventId = String(payload.eventId || payload.id || '');
    const provider = String(payload.provider || 'gateway');
    const orderId = String(payload.orderId || payload.data?.order?.order_id || '');
    const email = String(payload.email || payload.data?.customer_details?.customer_email || payload.data?.customer?.email || '').trim().toLowerCase();
    const tier = String(payload.tier || 'hunter_pass');
    const currency = String(payload.currency || 'INR').toUpperCase();
    const amount = Number(payload.amount || 0);

    if (!eventId || !email || !EXPECTED_PLAN_PRICES[tier]) {
      return res.status(400).json({ error: 'Invalid payment webhook payload' });
    }

    const expectedAmount = EXPECTED_PLAN_PRICES[tier][currency];
    if (!expectedAmount || amount < expectedAmount) {
      return res.status(400).json({ error: 'Amount or currency mismatch' });
    }

    const httpUrl = tursoUrl.replace(/^libsql:\/\//i, 'https://').replace(/\/$/, '') + '/v2/pipeline';

    // 1. Check idempotency
    const checkRes = await fetch(httpUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tursoToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            type: 'execute',
            stmt: {
              sql: 'SELECT id FROM payment_events WHERE event_id = ?',
              args: [{ type: 'text', value: eventId }],
            },
          },
          { type: 'close' },
        ],
      }),
    });

    if (checkRes.ok) {
      const checkJson = await checkRes.json();
      const rows = checkJson?.results?.[0]?.response?.result?.rows || [];
      if (rows.length > 0) {
        return res.status(200).json({ received: true, alreadyProcessed: true });
      }
    }

    // 2. Record payment event and grant Pro access
    const writeRes = await fetch(httpUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tursoToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            type: 'execute',
            stmt: {
              sql: `INSERT INTO payment_events (event_id, provider, order_id, email, tier, amount, currency)
                    VALUES (?, ?, ?, ?, ?, ?, ?)`,
              args: [
                { type: 'text', value: eventId },
                { type: 'text', value: provider },
                { type: 'text', value: orderId },
                { type: 'text', value: email },
                { type: 'text', value: tier },
                { type: 'float', value: amount },
                { type: 'text', value: currency },
              ],
            },
          },
          {
            type: 'execute',
            stmt: {
              sql: 'UPDATE users SET is_pro = 1, pro_tier = ? WHERE LOWER(email) = LOWER(?)',
              args: [
                { type: 'text', value: tier },
                { type: 'text', value: email },
              ],
            },
          },
          { type: 'close' },
        ],
      }),
    });

    if (!writeRes.ok) {
      return res.status(502).json({ error: 'Failed to persist payment in database' });
    }

    return res.status(200).json({ received: true, granted: true });
  } catch (err) {
    console.error('Vercel payment webhook error:', err);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}
