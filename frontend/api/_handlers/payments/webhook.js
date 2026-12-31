import crypto from 'node:crypto';
import { ensureProSchema, executeBatch, executeSql } from '../../_lib/turso.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

const EXPECTED_PLAN_PRICES = {
  hunter_pass: { INR: 499, USD: 19.99 },
  monarch_lifetime: { INR: 1499, USD: 49.99 },
};

const CASHFREE_SUCCESS_EVENTS = new Set(['PAYMENT_SUCCESS_WEBHOOK']);
const CASHFREE_REVOKE_EVENTS = new Set([
  'REFUND_STATUS_WEBHOOK',
  'DISPUTE_CREATED',
  'DISPUTE_CLOSED',
]);

const DODO_SUCCESS_EVENTS = new Set(['payment.succeeded']);
const DODO_REVOKE_EVENTS = new Set([
  'refund.succeeded',
  'dispute.opened',
  'dispute.accepted',
  'dispute.lost',
]);

async function readRawBody(req) {
  try {
    const body = req?.body;
    if (Buffer.isBuffer(body)) return body;
    if (typeof body === 'string') return Buffer.from(body, 'utf8');
    if (body && typeof body === 'object' && typeof req[Symbol.asyncIterator] !== 'function') {
      return Buffer.from(JSON.stringify(body), 'utf8');
    }
  } catch {
    throw Object.assign(new Error('invalid_json'), { isInvalidJson: true });
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

function timingSafeEqualStr(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  return bufA.length > 0 && bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

function verifyCashfreeSignature(rawBody, headers) {
  const secret = process.env.CASHFREE_CLIENT_SECRET;
  if (!secret) {
    return {
      ok: false,
      status: 503,
      error: 'not_configured',
      feature: 'payments_webhook',
      message: 'This feature is not available yet.',
    };
  }
  const sig = headers['x-webhook-signature'];
  const ts = headers['x-webhook-timestamp'];
  if (!sig || !ts) return { ok: false, status: 401, error: 'Missing Cashfree webhook headers' };
  const signedPayload = `${ts}${rawBody.toString('utf8')}`;
  const expected = crypto.createHmac('sha256', secret).update(signedPayload).digest('base64');
  if (!timingSafeEqualStr(String(sig).trim(), expected)) {
    return { ok: false, status: 401, error: 'Invalid Cashfree webhook signature' };
  }
  return { ok: true };
}

function verifyDodoSignature(rawBody, headers) {
  const secret = process.env.DODO_PAYMENTS_WEBHOOK_KEY;
  if (!secret) {
    return {
      ok: false,
      status: 503,
      error: 'not_configured',
      feature: 'payments_webhook',
      message: 'This feature is not available yet.',
    };
  }
  const webhookId = headers['webhook-id'];
  const webhookTs = headers['webhook-timestamp'];
  const webhookSig = headers['webhook-signature'];
  if (!webhookId || !webhookTs || !webhookSig) {
    return { ok: false, status: 401, error: 'Missing Standard Webhooks headers' };
  }
  const keyBytes = secret.startsWith('whsec_')
    ? Buffer.from(secret.slice(6), 'base64')
    : Buffer.from(secret, 'utf8');
  const signedContent = `${webhookId}.${webhookTs}.${rawBody.toString('utf8')}`;
  const expectedSig = crypto.createHmac('sha256', keyBytes).update(signedContent).digest('base64');

  const candidates = String(webhookSig)
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  const matched = candidates.some((part) => {
    const [version, sig] = part.split(',', 2);
    return version === 'v1' && timingSafeEqualStr(sig, expectedSig);
  });

  if (!matched) {
    return { ok: false, status: 401, error: 'Invalid Dodo webhook signature' };
  }
  return { ok: true };
}

function verifyLegacyHmac(rawBody, headers) {
  if (process.env.ALLOW_LEGACY_HMAC_WEBHOOK !== 'true') {
    return { ok: false, status: 401, error: 'Legacy HMAC webhook is disabled' };
  }
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) {
    return {
      ok: false,
      status: 503,
      error: 'not_configured',
      feature: 'payments_webhook',
      message: 'This feature is not available yet.',
    };
  }
  const sigHeader = headers['x-webhook-signature'] || headers['webhook-signature'] || '';
  if (!sigHeader) return { ok: false, status: 401, error: 'Missing webhook signature' };
  const expectedHex = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  if (!timingSafeEqualStr(String(sigHeader).trim(), expectedHex)) {
    return { ok: false, status: 401, error: 'Invalid webhook signature' };
  }
  return { ok: true };
}

function detectProvider(req, payload) {
  const urlPath = (req.url || '').split('?')[0].toLowerCase();
  const route = String(req.query?.route || '').toLowerCase();
  if (urlPath.endsWith('/cashfree') || route.endsWith('/cashfree')) return 'cashfree';
  if (urlPath.endsWith('/dodo') || route.endsWith('/dodo')) return 'dodo';
  const p = String(payload?.provider || '').toLowerCase();
  if (p === 'cashfree' || p === 'dodo') return p;
  if (req.headers['webhook-id'] && req.headers['webhook-signature']) return 'dodo';
  if (req.headers['x-webhook-timestamp'] && req.headers['x-webhook-signature']) return 'cashfree';
  return 'legacy';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let rawBody;
    let payload;
    try {
      rawBody = await readRawBody(req);
      payload = JSON.parse(rawBody.toString('utf8'));
    } catch {
      return res.status(400).json({ error: 'invalid_json' });
    }

    const provider = detectProvider(req, payload);
    const sigCheck =
      provider === 'cashfree'
        ? verifyCashfreeSignature(rawBody, req.headers || {})
        : provider === 'dodo'
          ? verifyDodoSignature(rawBody, req.headers || {})
          : verifyLegacyHmac(rawBody, req.headers || {});

    if (!sigCheck.ok) {
      if (sigCheck.error === 'not_configured') {
        return res.status(sigCheck.status).json({
          error: sigCheck.error,
          feature: sigCheck.feature,
          message: sigCheck.message,
        });
      }
      return res.status(sigCheck.status).json({ error: sigCheck.error });
    }

    await ensureProSchema();

    const eventType = String(payload.type || payload.event || '').trim();
    const eventId = String(
      req.headers?.['webhook-id'] || payload.eventId || payload.id || payload.data?.payment?.cf_payment_id || ''
    ).trim();
    const orderId = String(
      payload.orderId || payload.data?.order?.order_id || payload.data?.payment_id || ''
    ).trim();
    const email = String(
      payload.email ||
        payload.data?.customer_details?.customer_email ||
        payload.data?.customer?.email ||
        ''
    )
      .trim()
      .toLowerCase();
    const tier = String(payload.tier || payload.data?.metadata?.tier || 'hunter_pass');
    const currency = String(
      payload.currency || payload.data?.order?.order_currency || payload.data?.currency || 'INR'
    ).toUpperCase();
    const amount = Number(
      payload.amount ?? payload.data?.order?.order_amount ?? payload.data?.total_amount ?? 0
    );

    const isRevokeEvent =
      (provider === 'cashfree' && CASHFREE_REVOKE_EVENTS.has(eventType)) ||
      (provider === 'dodo' && DODO_REVOKE_EVENTS.has(eventType)) ||
      (provider === 'legacy' && (eventType === 'refund' || eventType === 'chargeback'));

    if (isRevokeEvent) {
      if (!eventId) {
        return res.status(400).json({ error: 'Missing eventId for refund/dispute webhook' });
      }
      const insertRes = await executeSql(
        `INSERT OR IGNORE INTO payment_events (event_id, provider, order_id, email, tier, amount, currency)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [eventId, provider, orderId, email, tier, amount, currency]
      );
      if (insertRes.affectedRowCount === 0) {
        return res.status(200).json({ received: true, alreadyProcessed: true });
      }

      if (email) {
        await executeSql(
          `UPDATE users SET is_pro = 0, pro_expires_at = NULL WHERE LOWER(email) = LOWER(?)`,
          [email]
        );
      } else if (orderId) {
        await executeSql(
          `UPDATE users SET is_pro = 0, pro_expires_at = NULL
           WHERE LOWER(email) IN (SELECT LOWER(email) FROM payment_events WHERE order_id = ? AND email != '')`,
          [orderId]
        );
      }
      return res.status(200).json({ received: true, revoked: true });
    }

    const isSuccessEvent =
      (provider === 'cashfree' && (!eventType || CASHFREE_SUCCESS_EVENTS.has(eventType))) ||
      (provider === 'dodo' && (!eventType || DODO_SUCCESS_EVENTS.has(eventType))) ||
      (provider === 'legacy' && (!eventType || eventType === 'payment.succeeded'));

    if (!isSuccessEvent) {
      return res.status(200).json({ received: true, ignored: true });
    }

    if (!eventId || !email || !EXPECTED_PLAN_PRICES[tier]) {
      return res.status(400).json({ error: 'Invalid payment webhook payload' });
    }

    const expectedAmount = EXPECTED_PLAN_PRICES[tier][currency];
    if (!expectedAmount || amount < expectedAmount) {
      return res.status(400).json({ error: 'Amount or currency mismatch' });
    }

    const insertRes = await executeSql(
      `INSERT OR IGNORE INTO payment_events (event_id, provider, order_id, email, tier, amount, currency)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [eventId, provider, orderId, email, tier, amount, currency]
    );

    if (insertRes.affectedRowCount === 0) {
      return res.status(200).json({ received: true, alreadyProcessed: true });
    }

    const proExpiresAt =
      tier === 'monarch_lifetime'
        ? null
        : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

    await executeBatch([
      {
        sql: 'UPDATE users SET is_pro = 1, pro_tier = ?, pro_expires_at = ? WHERE LOWER(email) = LOWER(?)',
        args: [tier, proExpiresAt, email],
      },
    ]);

    return res.status(200).json({ received: true, granted: true, proExpiresAt });
  } catch (err) {
    console.error('Vercel payment webhook error:', err);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}
