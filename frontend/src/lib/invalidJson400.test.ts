import crypto from 'node:crypto';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

const mockExecuteSql = vi.fn();
const mockExecuteBatch = vi.fn();
const mockGetSafeUserById = vi.fn();
const mockVerifyRequestUser = vi.fn();
const mockEnsureProSchema = vi.fn();

vi.mock('../../api/_lib/turso.js', async () => {
  const actual = await vi.importActual<typeof import('../../api/_lib/turso.js')>('../../api/_lib/turso.js');
  return {
    ...actual,
    applyCors: vi.fn(),
    ensureProSchema: (...args: any[]) => mockEnsureProSchema(...args),
    executeSql: (...args: any[]) => mockExecuteSql(...args),
    executeBatch: (...args: any[]) => mockExecuteBatch(...args),
    getSafeUserById: (...args: any[]) => mockGetSafeUserById(...args),
    verifyRequestUser: (...args: any[]) => mockVerifyRequestUser(...args),
  };
});

import captureHandler from '../../api/leads/capture.js';
import clerkSyncHandler from '../../api/_handlers/auth/clerk-sync.js';
import deleteAccountHandler from '../../api/_handlers/auth/delete-account.js';
import loginHandler from '../../api/_handlers/auth/login.js';
import prefsHandler from '../../api/_handlers/auth/prefs.js';
import signupHandler from '../../api/_handlers/auth/signup.js';
import blockHandler from '../../api/_handlers/community/block.js';
import commentsHandler from '../../api/_handlers/community/comments.js';
import postsHandler from '../../api/_handlers/community/posts.js';
import reportHandler from '../../api/_handlers/community/report.js';
import dietLogsHandler from '../../api/_handlers/diet/logs.js';
import scanFoodHandler from '../../api/_handlers/nutrition/scan-food.js';
import webhookHandler from '../../api/_handlers/payments/webhook.js';
import calibrateHandler from '../../api/_handlers/skills/calibrate-ladder.js';
import verifyMasteryHandler from '../../api/_handlers/skills/verify-mastery.js';
import workoutLogHandler from '../../api/_handlers/workouts/log.js';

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

function makeThrowingBodyReq(method = 'POST') {
  const req: any = { method, headers: {} };
  Object.defineProperty(req, 'body', {
    get() {
      const err: any = new Error('Invalid JSON');
      err.statusCode = 400;
      throw err;
    },
  });
  return req;
}

function signClerkJwt(kid: string, sub: string, privateKey: crypto.KeyObject): string {
  const b64url = (obj: unknown) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const header = b64url({ alg: 'RS256', typ: 'JWT', kid });
  const payload = b64url({ sub, exp: Math.floor(Date.now() / 1000) + 300 });
  const sig = crypto.sign('RSA-SHA256', Buffer.from(`${header}.${payload}`), privateKey).toString('base64url');
  return `${header}.${payload}.${sig}`;
}

describe('Malformed JSON returns 400 invalid_json across all handlers', () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwk = publicKey.export({ format: 'jwk' });

  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyRequestUser.mockReturnValue({ id: 1, name: 'Test User' });
    mockGetSafeUserById.mockResolvedValue({
      id: 1,
      is_pro: 0,
      mastered_skills: '[]',
      active_skill_id: 'push_up',
      prefs: {},
    });
    mockEnsureProSchema.mockResolvedValue(undefined);
    mockExecuteSql.mockResolvedValue({ rows: [], lastInsertRowid: 1, affectedRowCount: 1 });
    mockExecuteBatch.mockResolvedValue([]);
    process.env.CLERK_SECRET_KEY = 'test-clerk';
    process.env.JWT_SECRET = 'test-jwt-secret';
    process.env.TURSO_DATABASE_URL = 'libsql://test-db.turso.io';
    process.env.TURSO_AUTH_TOKEN = 'test-token';
    process.env.CASHFREE_CLIENT_SECRET = 'cf_secret_123';
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.CASHFREE_CLIENT_SECRET;
  });

  const cases: Array<{
    name: string;
    handler: (req: any, res: any) => Promise<any>;
    method?: string;
    buildValidReq: () => { req: any; assertDbCalled: () => void };
  }> = [
    {
      name: 'leads/capture',
      handler: captureHandler,
      buildValidReq: () => {
        const fetchSpy = vi.fn().mockResolvedValue({
          ok: true,
          json: async () => ({ results: [{ type: 'ok' }, { type: 'ok' }] }),
        });
        vi.stubGlobal('fetch', fetchSpy);
        return {
          req: {
            method: 'POST',
            headers: {},
            body: { name: 'Athlete', email: 'a@example.com', contactNumber: '9999999999' },
          },
          assertDbCalled: () => expect(fetchSpy).toHaveBeenCalled(),
        };
      },
    },
    {
      name: 'auth/clerk-sync',
      handler: clerkSyncHandler,
      buildValidReq: () => {
        const token = signClerkJwt('kid-1', 'clerk_user_1', privateKey);
        const fetchSpy = vi.fn()
          .mockResolvedValueOnce({ ok: true, json: async () => ({ keys: [{ ...jwk, kid: 'kid-1' }] }) })
          .mockResolvedValueOnce({
            ok: true,
            json: async () => ({
              primary_email_address_id: 'em1',
              email_addresses: [{ id: 'em1', email_address: 'clerk@example.com' }],
              first_name: 'Kai',
            }),
          });
        vi.stubGlobal('fetch', fetchSpy);
        return {
          req: { method: 'POST', headers: {}, body: { clerkToken: token, name: 'Kai' } },
          assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
        };
      },
    },
    {
      name: 'auth/delete-account',
      handler: deleteAccountHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { password: 'secret' } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'auth/login',
      handler: loginHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { email: 'a@example.com', password: 'secret' } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'auth/prefs',
      handler: prefsHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { hideNumbers: true } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'auth/signup',
      handler: signupHandler,
      buildValidReq: () => ({
        req: {
          method: 'POST',
          headers: {},
          body: { name: 'Kai', email: 'a@example.com', password: 'password123' },
        },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'community/block',
      handler: blockHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { blockedUserId: 2 } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'community/comments',
      handler: commentsHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { postId: 1, text: 'Nice rep!' } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'community/posts (POST)',
      handler: postsHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { caption: 'First push-up milestone!' } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'community/posts (PATCH)',
      handler: postsHandler,
      method: 'PATCH',
      buildValidReq: () => ({
        req: { method: 'PATCH', headers: {}, body: { postId: 1, delta: 1 } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'community/report',
      handler: reportHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { targetType: 'post', targetId: '1', reason: 'spam' } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'diet/logs (POST)',
      handler: dietLogsHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { name: 'Oats', calories: 250 } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'diet/logs (DELETE)',
      handler: dietLogsHandler,
      method: 'DELETE',
      buildValidReq: () => ({
        req: { method: 'DELETE', headers: {}, query: {}, body: { id: 1 } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'nutrition/scan-food',
      handler: scanFoodHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { imageBase64: 'a'.repeat(100) } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'payments/webhook',
      handler: webhookHandler,
      buildValidReq: () => {
        const body = {
          provider: 'cashfree',
          type: 'PAYMENT_SUCCESS_WEBHOOK',
          eventId: 'cf_evt_valid_1',
          email: 'a@example.com',
          tier: 'hunter_pass',
          amount: 499,
          currency: 'INR',
        };
        const raw = JSON.stringify(body);
        const ts = '1700000000000';
        const sig = crypto.createHmac('sha256', process.env.CASHFREE_CLIENT_SECRET!).update(`${ts}${raw}`).digest('base64');
        return {
          req: {
            method: 'POST',
            headers: { 'x-webhook-timestamp': ts, 'x-webhook-signature': sig },
            body: raw,
          },
          assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
        };
      },
    },
    {
      name: 'skills/calibrate-ladder',
      handler: calibrateHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { activeSkillId: 'push_up' } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'skills/verify-mastery',
      handler: verifyMasteryHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { currentSkillId: 'push_up' } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
    {
      name: 'workouts/log',
      handler: workoutLogHandler,
      buildValidReq: () => ({
        req: { method: 'POST', headers: {}, body: { skillId: 'push_up', sets: [] } },
        assertDbCalled: () => expect(mockExecuteSql).toHaveBeenCalled(),
      }),
    },
  ];

  for (const c of cases) {
    it(`${c.name}: returns 400 { error: 'invalid_json' } on malformed JSON and reaches DB path on valid JSON`, async () => {
      const badRes = createRes();
      await c.handler(makeThrowingBodyReq(c.method || 'POST'), badRes);
      expect(badRes.statusCode).toBe(400);
      expect(badRes.body).toEqual({ error: 'invalid_json' });

      vi.clearAllMocks();
      mockVerifyRequestUser.mockReturnValue({ id: 1, name: 'Test User' });
      mockGetSafeUserById.mockResolvedValue({
        id: 1,
        is_pro: 0,
        mastered_skills: '[]',
        active_skill_id: 'push_up',
        prefs: {},
      });
      mockEnsureProSchema.mockResolvedValue(undefined);
      mockExecuteSql.mockResolvedValue({ rows: [], lastInsertRowid: 1, affectedRowCount: 1 });
      mockExecuteBatch.mockResolvedValue([]);

      const { req, assertDbCalled } = c.buildValidReq();
      const goodRes = createRes();
      await c.handler(req, goodRes);
      expect(goodRes.body?.error).not.toBe('invalid_json');
      assertDbCalled();
    });
  }
});
