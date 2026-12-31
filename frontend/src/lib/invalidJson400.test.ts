import { describe, expect, it, vi, beforeEach } from 'vitest';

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

describe('Malformed JSON returns 400 invalid_json across all handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyRequestUser.mockReturnValue({ id: 1, name: 'Test User' });
    mockGetSafeUserById.mockResolvedValue({ id: 1, is_pro: 0, mastered_skills: '[]', active_skill_id: 'push_up', prefs: {} });
    mockEnsureProSchema.mockResolvedValue(undefined);
    mockExecuteSql.mockResolvedValue({ rows: [], lastInsertRowid: 1, affectedRowCount: 1 });
    mockExecuteBatch.mockResolvedValue([]);
    process.env.CLERK_SECRET_KEY = 'test-clerk';
  });

  const cases: Array<{
    name: string;
    handler: (req: any, res: any) => Promise<any>;
    method?: string;
    validBody: Record<string, unknown>;
    expectedValidStatus: number;
  }> = [
    { name: 'leads/capture', handler: captureHandler, validBody: { name: 'A' }, expectedValidStatus: 400 },
    { name: 'auth/clerk-sync', handler: clerkSyncHandler, validBody: {}, expectedValidStatus: 401 },
    { name: 'auth/delete-account', handler: deleteAccountHandler, validBody: {}, expectedValidStatus: 404 },
    { name: 'auth/login', handler: loginHandler, validBody: {}, expectedValidStatus: 400 },
    { name: 'auth/prefs', handler: prefsHandler, validBody: { hideNumbers: true }, expectedValidStatus: 200 },
    { name: 'auth/signup', handler: signupHandler, validBody: {}, expectedValidStatus: 400 },
    { name: 'community/block', handler: blockHandler, validBody: {}, expectedValidStatus: 400 },
    { name: 'community/comments', handler: commentsHandler, validBody: {}, expectedValidStatus: 400 },
    { name: 'community/posts (POST)', handler: postsHandler, validBody: {}, expectedValidStatus: 400 },
    { name: 'community/posts (PATCH)', handler: postsHandler, method: 'PATCH', validBody: {}, expectedValidStatus: 400 },
    { name: 'community/report', handler: reportHandler, validBody: {}, expectedValidStatus: 400 },
    { name: 'diet/logs (POST)', handler: dietLogsHandler, validBody: {}, expectedValidStatus: 400 },
    { name: 'diet/logs (DELETE)', handler: dietLogsHandler, method: 'DELETE', validBody: {}, expectedValidStatus: 400 },
    { name: 'nutrition/scan-food', handler: scanFoodHandler, validBody: {}, expectedValidStatus: 400 },
    { name: 'payments/webhook', handler: webhookHandler, validBody: { provider: 'cashfree', type: 'PAYMENT_SUCCESS_WEBHOOK' }, expectedValidStatus: 503 },
    { name: 'skills/calibrate-ladder', handler: calibrateHandler, validBody: { activeSkillId: 'push_up' }, expectedValidStatus: 200 },
    { name: 'skills/verify-mastery', handler: verifyMasteryHandler, validBody: { currentSkillId: 'push_up' }, expectedValidStatus: 400 },
    { name: 'workouts/log', handler: workoutLogHandler, validBody: { skillId: 'push_up', sets: [] }, expectedValidStatus: 201 },
  ];

  for (const c of cases) {
    it(`${c.name}: returns 400 { error: 'invalid_json' } on malformed JSON and normal path on valid JSON`, async () => {
      const badRes = createRes();
      await c.handler(makeThrowingBodyReq(c.method || 'POST'), badRes);
      expect(badRes.statusCode).toBe(400);
      expect(badRes.body).toEqual({ error: 'invalid_json' });

      const goodRes = createRes();
      await c.handler({ method: c.method || 'POST', headers: {}, query: {}, body: c.validBody }, goodRes);
      expect(goodRes.statusCode).toBe(c.expectedValidStatus);
      expect(goodRes.body?.error).not.toBe('invalid_json');
    });
  }
});
