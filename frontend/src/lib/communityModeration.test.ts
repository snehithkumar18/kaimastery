import { describe, expect, it, vi, beforeEach } from 'vitest';

const mockExecuteSql = vi.fn();
const mockVerifyRequestUser = vi.fn();

vi.mock('../../api/_lib/turso.js', async () => {
  const actual = await vi.importActual<typeof import('../../api/_lib/turso.js')>('../../api/_lib/turso.js');
  return {
    ...actual,
    applyCors: vi.fn(),
    executeSql: (...args: any[]) => mockExecuteSql(...args),
    verifyRequestUser: (...args: any[]) => mockVerifyRequestUser(...args),
  };
});

import reportHandler from '../../api/_handlers/community/report.js';
import blockHandler from '../../api/_handlers/community/block.js';
import postsHandler from '../../api/_handlers/community/posts.js';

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

describe('community moderation (Item 15)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyRequestUser.mockReturnValue({ id: 10 });
  });

  it('deduplicates reports from the same user and hides post at 3 distinct reports', async () => {
    // 1st report (duplicate = false, count = 1 -> not hidden)
    mockExecuteSql
      .mockResolvedValueOnce({ rows: [] }) // CREATE TABLE reports
      .mockResolvedValueOnce({ rows: [] }) // CREATE UNIQUE INDEX
      .mockResolvedValueOnce({ rows: [] }) // CREATE TABLE blocked_users
      .mockResolvedValueOnce({ affectedRowCount: 1 }) // INSERT OR IGNORE
      .mockResolvedValueOnce({ rows: [{ report_count: 1 }] }); // COUNT DISTINCT

    const res1 = createRes();
    await reportHandler({ method: 'POST', headers: {}, body: { targetType: 'post', targetId: '5', reason: 'spam' } }, res1);
    expect(res1.statusCode).toBe(200);
    expect(res1.body.duplicate).toBe(false);
    expect(res1.body.hidden).toBe(false);

    // Duplicate report from same user (affectedRowCount = 0)
    mockExecuteSql
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ affectedRowCount: 0 })
      .mockResolvedValueOnce({ rows: [{ report_count: 1 }] });

    const resDup = createRes();
    await reportHandler({ method: 'POST', headers: {}, body: { targetType: 'post', targetId: '5', reason: 'spam' } }, resDup);
    expect(resDup.statusCode).toBe(200);
    expect(resDup.body.duplicate).toBe(true);

    // 3rd distinct report -> hides post
    mockExecuteSql
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ affectedRowCount: 1 })
      .mockResolvedValueOnce({ rows: [{ report_count: 3 }] })
      .mockResolvedValueOnce({ affectedRowCount: 1 }); // UPDATE community_posts SET hidden = 1

    const res3 = createRes();
    await reportHandler({ method: 'POST', headers: {}, body: { targetType: 'post', targetId: '5', reason: 'abuse' } }, res3);
    expect(res3.statusCode).toBe(200);
    expect(res3.body.hidden).toBe(true);
  });

  it('blocks a user and filters hidden/blocked posts in feed query', async () => {
    mockExecuteSql
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ affectedRowCount: 1 });

    const resBlock = createRes();
    await blockHandler({ method: 'POST', headers: {}, body: { blockedUserId: '22' } }, resBlock);
    expect(resBlock.statusCode).toBe(200);
    expect(resBlock.body.blocked).toBe(true);

    // Feed GET query should filter hidden = 0 and blocked_users for viewer 10
    mockExecuteSql.mockImplementation(async (sql: string) => {
      if (sql.includes('PRAGMA table_info')) return { rows: [{ name: 'public_id' }, { name: 'hidden' }] };
      if (sql.includes('FROM encrypted_media')) return { rows: [] };
      if (sql.includes('FROM community_posts')) {
        expect(sql).toContain('COALESCE(hidden, 0) = 0');
        expect(sql).toContain('blocked_users');
        return { rows: [] };
      }
      return { rows: [] };
    });

    const resFeed = createRes();
    await postsHandler({ method: 'GET', headers: {} }, resFeed);
    expect(resFeed.statusCode).toBe(200);
    expect(resFeed.body.posts).toEqual([]);
  });
});
