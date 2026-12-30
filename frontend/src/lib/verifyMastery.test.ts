import { describe, expect, it, vi, beforeEach } from 'vitest';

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

import handler from '../../api/_handlers/skills/verify-mastery.js';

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

describe('verify-mastery handler (Item 3)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyRequestUser.mockReturnValue({ id: 1 });
  });

  it('returns 400 when user has no qualifying sessions', async () => {
    mockGetSafeUserById.mockResolvedValue({ id: 1, is_pro: 0, mastered_skills: '[]', active_skill_id: 'push_up' });
    mockExecuteSql.mockResolvedValueOnce({ rows: [] });

    const req = { method: 'POST', headers: {}, body: { currentSkillId: 'push_up', nextSkillId: 'scapular_conditioning' } };
    const res = createRes();
    await handler(req, res);

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Mastery not yet verified');
    expect(res.body.required).toBeDefined();
  });

  it('returns 400 when sessions are below threshold (empty query match)', async () => {
    mockGetSafeUserById.mockResolvedValue({ id: 1, is_pro: 0, mastered_skills: '[]', active_skill_id: 'push_up' });
    mockExecuteSql.mockResolvedValueOnce({ rows: [] });

    const req = { method: 'POST', headers: {}, body: { currentSkillId: 'push_up' } };
    const res = createRes();
    await handler(req, res);

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Mastery not yet verified');
  });

  it('returns 200 and adds skill when session meets threshold', async () => {
    const baseUser = { id: 1, is_pro: 0, mastered_skills: '[]', active_skill_id: 'push_up' };
    const updatedUser = { ...baseUser, mastered_skills: '["push_up"]', active_skill_id: 'scapular_conditioning' };
    mockGetSafeUserById.mockResolvedValueOnce(baseUser).mockResolvedValueOnce(updatedUser);
    mockExecuteSql
      .mockResolvedValueOnce({ rows: [{ id: 42, qualifying_sets: 1 }] })
      .mockResolvedValueOnce({ rows: [] });

    const req = { method: 'POST', headers: {}, body: { currentSkillId: 'push_up', nextSkillId: 'scapular_conditioning' } };
    const res = createRes();
    await handler(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.body.user.mastered_skills).toBe('["push_up"]');
    expect(res.body.user.active_skill_id).toBe('scapular_conditioning');
  });

  it('returns 400 when attempting to skip a level', async () => {
    mockGetSafeUserById.mockResolvedValue({ id: 1, is_pro: 0, mastered_skills: '[]', active_skill_id: 'push_up' });
    mockExecuteSql.mockResolvedValueOnce({ rows: [{ id: 42, qualifying_sets: 1 }] });

    const req = { method: 'POST', headers: {}, body: { currentSkillId: 'push_up', nextSkillId: 'pull_up_and_dips' } };
    const res = createRes();
    await handler(req, res);

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Cannot skip skill levels');
  });
});
