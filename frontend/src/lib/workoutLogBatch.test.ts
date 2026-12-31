import crypto from 'node:crypto';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import handler from '../../api/_handlers/workouts/log.js';

function signTestJwt(payload: Record<string, unknown>, secret: string): string {
  const b64url = (obj: unknown) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url');
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const body = b64url(payload);
  const sig = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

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

describe('workouts/log batch performance (Item 4)', () => {
  beforeEach(() => {
    process.env.TURSO_DATABASE_URL = 'libsql://test-db.turso.io';
    process.env.TURSO_AUTH_TOKEN = 'test-token';
    process.env.JWT_SECRET = 'test-jwt-secret';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('batches N set inserts into a single /v2/pipeline HTTP call', async () => {
    const fetchSpy = vi.fn().mockImplementation(async (_url: string, init: any) => {
      const payload = JSON.parse(init.body);
      const execCount = payload.requests.filter((r: any) => r.type === 'execute').length;
      const firstSql = payload.requests[0]?.stmt?.sql || '';

      if (firstSql.includes('FROM users WHERE id')) {
        return {
          ok: true,
          json: async () => ({
            results: [{
              type: 'ok',
              response: {
                result: {
                  cols: [{ name: 'id' }, { name: 'is_pro' }, { name: 'pro_tier' }],
                  rows: [[{ type: 'integer', value: '1' }, { type: 'integer', value: '0' }, { type: 'null' }]],
                },
              },
            }],
          }),
        };
      }
      if (firstSql.includes('INSERT INTO workout_sessions')) {
        return {
          ok: true,
          json: async () => ({
            results: [{ type: 'ok', response: { result: { cols: [], rows: [], last_insert_rowid: 99 } } }],
          }),
        };
      }
      if (firstSql.includes('INSERT INTO set_logs')) {
        return {
          ok: true,
          json: async () => ({
            results: Array.from({ length: execCount }, () => ({
              type: 'ok',
              response: { result: { cols: [], rows: [], affected_row_count: 1 } },
            })),
          }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          results: [{ type: 'ok', response: { result: { cols: [], rows: [] } } }],
        }),
      };
    });

    vi.stubGlobal('fetch', fetchSpy);

    const token = signTestJwt({ id: 1 }, 'test-jwt-secret');
    const sets = Array.from({ length: 12 }, (_, idx) => ({
      exerciseId: 'push_up',
      setNumber: idx + 1,
      reps: 10,
      seconds: 0,
      effort: 'Good',
      cleanForm: true,
    }));

    const req = {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      body: { skillId: 'push_up', stageId: 'stage_1', durationSeconds: 300, setsCompleted: 12, sets },
    };
    const res = createRes();
    await handler(req, res);

    expect(res.statusCode).toBe(201);
    const setInsertCalls = fetchSpy.mock.calls.filter((c) => {
      const body = JSON.parse(c[1].body);
      return body.requests[0]?.stmt?.sql?.includes('INSERT INTO set_logs');
    });
    expect(setInsertCalls.length).toBe(1);
    const batchPayload = JSON.parse(setInsertCalls[0][1].body);
    expect(batchPayload.requests.filter((r: any) => r.type === 'execute').length).toBe(12);
    expect(batchPayload.requests[batchPayload.requests.length - 1].type).toBe('close');
  });
});
