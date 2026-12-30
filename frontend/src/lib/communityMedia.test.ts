import { describe, expect, it, vi, beforeEach } from 'vitest';

const mockExecuteSql = vi.fn();
const mockDecryptImageBlob = vi.fn();

vi.mock('../../api/_lib/turso.js', async () => {
  const actual = await vi.importActual<typeof import('../../api/_lib/turso.js')>('../../api/_lib/turso.js');
  return {
    ...actual,
    applyCors: vi.fn(),
    executeSql: (...args: any[]) => mockExecuteSql(...args),
  };
});

vi.mock('../../api/_lib/cryptoMedia.js', () => ({
  decryptImageBlob: (...args: any[]) => mockDecryptImageBlob(...args),
}));

import handler from '../../api/_handlers/community/media.js';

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
    send: (data: any) => {
      res.body = data;
      return res;
    },
    end: () => res,
  };
  return res;
}

describe('community/media UUID and visibility (Item 9)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects sequential integer IDs with 400', async () => {
    const res = createRes();
    await handler({ method: 'GET', headers: {}, query: { id: '1' } }, res);
    expect(res.statusCode).toBe(400);
    expect(mockExecuteSql).not.toHaveBeenCalled();
  });

  it('returns 404 when media belongs to a hidden post', async () => {
    const uuid = '550e8400-e29b-41d4-a716-446655440000';
    mockExecuteSql.mockResolvedValueOnce({
      rows: [{ mime_type: 'image/jpeg', encrypted_blob: 'enc', post_hidden: 1 }],
    });
    const res = createRes();
    await handler({ method: 'GET', headers: {}, query: { id: uuid } }, res);
    expect(res.statusCode).toBe(404);
  });

  it('serves image bytes for valid visible UUID', async () => {
    const uuid = '550e8400-e29b-41d4-a716-446655440000';
    mockExecuteSql.mockResolvedValueOnce({
      rows: [{ mime_type: 'image/png', encrypted_blob: 'enc', post_hidden: 0 }],
    });
    mockDecryptImageBlob.mockReturnValue(Buffer.from('pngbytes'));
    const res = createRes();
    await handler({ method: 'GET', headers: {}, query: { id: uuid } }, res);
    expect(res.statusCode).toBe(200);
    expect(res.headers['Content-Type']).toBe('image/png');
    expect(Buffer.isBuffer(res.body)).toBe(true);
  });
});
