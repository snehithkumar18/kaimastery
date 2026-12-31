import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

const mockExecuteSql = vi.fn();
const mockGetSafeUserById = vi.fn();
const mockVerifyRequestUser = vi.fn();

vi.mock('../../api/_lib/turso.js', async () => {
  const actual = await vi.importActual<typeof import('../../api/_lib/turso.js')>('../../api/_lib/turso.js');
  return {
    ...actual,
    applyCors: vi.fn(),
    executeSql: (...args: any[]) => mockExecuteSql(...args),
    getSafeUserById: (...args: any[]) => mockGetSafeUserById(...args),
    verifyRequestUser: (...args: any[]) => mockVerifyRequestUser(...args),
  };
});

import handler, { MAX_IMAGE_BASE64_BYTES } from '../../api/_handlers/nutrition/scan-food.js';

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

describe('nutrition/scan-food auth and rate limit (Item 8)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.GEMINI_API_KEY;
    delete process.env.GROQ_API_KEY;
  });

  it('returns 401 when unauthenticated', async () => {
    mockVerifyRequestUser.mockReturnValue(null);
    const res = createRes();
    await handler({ method: 'POST', headers: {}, body: { imageBase64: 'a'.repeat(100) } }, res);
    expect(res.statusCode).toBe(401);
  });

  it('returns 413 when imageBase64 exceeds 4 MB', async () => {
    mockVerifyRequestUser.mockReturnValue({ id: 1 });
    const oversized = 'a'.repeat(MAX_IMAGE_BASE64_BYTES + 10);
    const res = createRes();
    await handler({ method: 'POST', headers: {}, body: { imageBase64: oversized } }, res);
    expect(res.statusCode).toBe(413);
  });

  it('returns 429 when free user exceeds daily scan limit', async () => {
    mockVerifyRequestUser.mockReturnValue({ id: 1 });
    mockGetSafeUserById.mockResolvedValue({ id: 1, is_pro: 0 });
    mockExecuteSql
      .mockResolvedValueOnce({ rows: [] }) // CREATE TABLE IF NOT EXISTS
      .mockResolvedValueOnce({ rows: [{ count: 2 }] }); // INSERT ... ON CONFLICT RETURNING count

    const res = createRes();
    await handler({ method: 'POST', headers: {}, body: { imageBase64: 'a'.repeat(100) } }, res);
    expect(res.statusCode).toBe(429);
    expect(res.body.error).toContain('limit');
  });

  it('uses Gemini as primary and falls back to Groq when Gemini fails', async () => {
    process.env.GEMINI_API_KEY = 'gem-key';
    process.env.GROQ_API_KEY = 'groq-key';
    mockVerifyRequestUser.mockReturnValue({ id: 1 });
    mockGetSafeUserById.mockResolvedValue({ id: 1, is_pro: 0 });
    mockExecuteSql
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ count: 1 }] });

    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: false, status: 503, text: async () => 'gemini down' })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: JSON.stringify({ status: 'ok', name: 'Oats', calories: 250 }) } }],
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    const res = createRes();
    await handler({ method: 'POST', headers: {}, body: { imageBase64: 'a'.repeat(100) } }, res);

    expect(res.statusCode).toBe(200);
    expect(res.body.estimate.name).toBe('Oats');
    expect(String(fetchMock.mock.calls[0][0])).toContain('generativelanguage.googleapis.com');
    expect(String(fetchMock.mock.calls[1][0])).toContain('api.groq.com');
  });
});
