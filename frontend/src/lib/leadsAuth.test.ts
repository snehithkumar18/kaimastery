import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import leadsHandler from '../../api/leads.js';
import csvHandler from '../../api/leads/csv.js';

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

describe('leads & csv admin lockdown (Item 10)', () => {
  beforeEach(() => {
    process.env.ADMIN_API_KEY = 'super-secret-admin-key';
  });

  afterEach(() => {
    delete process.env.ADMIN_API_KEY;
  });

  it('returns 401 with no CORS wildcard on wrong key for /api/leads', async () => {
    const res = createRes();
    await leadsHandler({ method: 'GET', headers: { origin: 'https://evil.example', 'x-admin-key': 'wrong' } }, res);
    expect(res.statusCode).toBe(401);
    expect(res.headers['Access-Control-Allow-Origin']).not.toBe('*');
  });

  it('returns 401 with no CORS wildcard on wrong key for /api/leads/csv', async () => {
    const res = createRes();
    await csvHandler({ method: 'GET', headers: { origin: 'https://evil.example', 'x-admin-key': 'wrong' } }, res);
    expect(res.statusCode).toBe(401);
    expect(res.headers['Access-Control-Allow-Origin']).not.toBe('*');
  });
});
