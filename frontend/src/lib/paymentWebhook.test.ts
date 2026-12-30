import crypto from 'node:crypto';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { isProActive } from '../../api/_lib/turso.js';

const mockExecuteSql = vi.fn();
const mockExecuteBatch = vi.fn();
const mockEnsureProSchema = vi.fn();

vi.mock('../../api/_lib/turso.js', async () => {
  const actual = await vi.importActual<typeof import('../../api/_lib/turso.js')>('../../api/_lib/turso.js');
  return {
    ...actual,
    ensureProSchema: (...args: any[]) => mockEnsureProSchema(...args),
    executeSql: (...args: any[]) => mockExecuteSql(...args),
    executeBatch: (...args: any[]) => mockExecuteBatch(...args),
  };
});

import handler from '../../api/_handlers/payments/webhook.js';

function createRes() {
  const res: any = {
    statusCode: 200,
    body: null,
    headers: {},
    setHeader: (k: string, v: string) => {
      res.headers[k] = v;
    },
    status: (code: number) => {
      res.statusCode = code;
      return res;
    },
    json: (data: any) => {
      res.body = data;
      return res;
    },
    end: () => res,
  };
  return res;
}

function signCashfree(raw: string, ts: string, secret: string) {
  return crypto.createHmac('sha256', secret).update(`${ts}${raw}`).digest('base64');
}

function signDodo(raw: string, id: string, ts: string, secret: string) {
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const sig = crypto.createHmac('sha256', key).update(`${id}.${ts}.${raw}`).digest('base64');
  return `v1,${sig}`;
}

describe('Payment Webhook & Pro Expiry (Item 7)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CASHFREE_CLIENT_SECRET = 'cf_test_secret_123';
    process.env.DODO_PAYMENTS_WEBHOOK_KEY = 'whsec_' + Buffer.from('dodo_test_secret_123').toString('base64');
    mockEnsureProSchema.mockResolvedValue(undefined);
  });

  afterEach(() => {
    delete process.env.CASHFREE_CLIENT_SECRET;
    delete process.env.DODO_PAYMENTS_WEBHOOK_KEY;
  });

  it('evaluates isProActive for expired, active, and lifetime passes', () => {
    const past = new Date(Date.now() - 86400000).toISOString();
    const future = new Date(Date.now() + 86400000).toISOString();

    expect(isProActive({ is_pro: 1, pro_tier: 'hunter_pass', pro_expires_at: past })).toBe(false);
    expect(isProActive({ is_pro: 1, pro_tier: 'hunter_pass', pro_expires_at: future })).toBe(true);
    expect(isProActive({ is_pro: 1, pro_tier: 'monarch_lifetime', pro_expires_at: null })).toBe(true);
    expect(isProActive({ is_pro: 0, pro_tier: 'monarch_lifetime', pro_expires_at: null })).toBe(false);
  });

  it('grants Pro once on duplicate Cashfree PAYMENT_SUCCESS_WEBHOOK', async () => {
    const payload = {
      type: 'PAYMENT_SUCCESS_WEBHOOK',
      data: {
        order: { order_id: 'ord_cf_1', order_amount: 499, order_currency: 'INR' },
        payment: { cf_payment_id: 'cf_evt_1' },
        customer_details: { customer_email: 'athlete@example.com' },
        metadata: { tier: 'hunter_pass' },
      },
    };
    const raw = JSON.stringify(payload);
    const ts = '1700000000000';
    const sig = signCashfree(raw, ts, process.env.CASHFREE_CLIENT_SECRET!);

    mockExecuteSql.mockResolvedValueOnce({ affectedRowCount: 1 });
    mockExecuteBatch.mockResolvedValueOnce([{ affectedRowCount: 1 }]);

    const res1 = createRes();
    await handler(
      {
        method: 'POST',
        url: '/api/payments/webhook/cashfree',
        headers: { 'x-webhook-timestamp': ts, 'x-webhook-signature': sig },
        body: raw,
      },
      res1
    );
    expect(res1.statusCode).toBe(200);
    expect(res1.body.granted).toBe(true);
    expect(mockExecuteBatch).toHaveBeenCalledTimes(1);

    // Duplicate event -> INSERT OR IGNORE affects 0 rows
    mockExecuteSql.mockResolvedValueOnce({ affectedRowCount: 0 });
    const res2 = createRes();
    await handler(
      {
        method: 'POST',
        url: '/api/payments/webhook/cashfree',
        headers: { 'x-webhook-timestamp': ts, 'x-webhook-signature': sig },
        body: raw,
      },
      res2
    );
    expect(res2.statusCode).toBe(200);
    expect(res2.body.alreadyProcessed).toBe(true);
    expect(mockExecuteBatch).toHaveBeenCalledTimes(1);
  });

  it('revokes Pro on Dodo refund.succeeded webhook', async () => {
    const payload = {
      type: 'refund.succeeded',
      data: {
        payment_id: 'pay_dodo_1',
        customer: { email: 'athlete@example.com' },
        total_amount: 19.99,
        currency: 'USD',
      },
    };
    const raw = JSON.stringify(payload);
    const id = 'msg_dodo_refund_1';
    const ts = '1700000000';
    const sig = signDodo(raw, id, ts, process.env.DODO_PAYMENTS_WEBHOOK_KEY!);

    mockExecuteSql
      .mockResolvedValueOnce({ affectedRowCount: 1 })
      .mockResolvedValueOnce({ affectedRowCount: 1 });

    const res = createRes();
    await handler(
      {
        method: 'POST',
        url: '/api/payments/webhook/dodo',
        headers: { 'webhook-id': id, 'webhook-timestamp': ts, 'webhook-signature': sig },
        body: raw,
      },
      res
    );

    expect(res.statusCode).toBe(200);
    expect(res.body.revoked).toBe(true);
    expect(mockExecuteSql).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('UPDATE users SET is_pro = 0'),
      ['athlete@example.com']
    );
  });
});
