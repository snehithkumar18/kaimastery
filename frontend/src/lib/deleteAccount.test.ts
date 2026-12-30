import { describe, expect, it, vi, beforeEach } from 'vitest';
import bcrypt from 'bcryptjs';

const mockExecuteSql = vi.fn();
const mockExecuteBatch = vi.fn();
const mockVerifyRequestUser = vi.fn();

vi.mock('../../api/_lib/turso.js', async () => {
  const actual = await vi.importActual<typeof import('../../api/_lib/turso.js')>('../../api/_lib/turso.js');
  return {
    ...actual,
    applyCors: vi.fn(),
    executeSql: (...args: any[]) => mockExecuteSql(...args),
    executeBatch: (...args: any[]) => mockExecuteBatch(...args),
    verifyRequestUser: (...args: any[]) => mockVerifyRequestUser(...args),
  };
});

import handler from '../../api/_handlers/auth/delete-account.js';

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

describe('auth/delete-account (Item 14)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyRequestUser.mockReturnValue({ id: 7 });
  });

  it('deletes all user tables atomically and anonymizes payment_events', async () => {
    const hash = await bcrypt.hash('my-secret-pw', 4);
    mockExecuteSql
      .mockResolvedValueOnce({
        rows: [{ id: 7, email: 'user7@example.com', password_hash: hash, clerk_id: null }],
      })
      .mockResolvedValueOnce({
        rows: [{ name: 'diet_logs' }, { name: 'scan_usage' }],
      });
    mockExecuteBatch.mockResolvedValueOnce([]);

    const res = createRes();
    await handler({ method: 'POST', headers: {}, body: { password: 'my-secret-pw' } }, res);

    expect(res.statusCode).toBe(200);
    expect(res.body.deleted).toBe(true);
    expect(mockExecuteBatch).toHaveBeenCalledTimes(1);

    const statements = mockExecuteBatch.mock.calls[0][0] as Array<{ sql: string; args: unknown[] }>;
    const sqlList = statements.map((s) => s.sql).join('\n');
    expect(sqlList).toContain('DELETE FROM set_logs');
    expect(sqlList).toContain('DELETE FROM workout_sessions');
    expect(sqlList).toContain('DELETE FROM diet_logs');
    expect(sqlList).toContain('DELETE FROM scan_usage');
    expect(sqlList).toContain('DELETE FROM community_comments');
    expect(sqlList).toContain('DELETE FROM community_posts');
    expect(sqlList).toContain('DELETE FROM encrypted_media');
    expect(sqlList).toContain('UPDATE payment_events SET email = NULL');
    expect(sqlList).toContain('DELETE FROM users');
  });
});
