import { describe, expect, it, vi, afterEach } from 'vitest';
import { FREE_MAX_LEVEL, isLevelUnlocked, isUserPro } from './paymentConfig';
import { isLevelAllowedForUser } from '../../api/_lib/turso.js';
import { getSkillLevel } from '../../api/_lib/skillLevels.js';

describe('Pro Access Enforcement (Item 1)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('allows level 6 (L-Sit) for free user and rejects level 7 on server helper', () => {
    expect(isLevelAllowedForUser(6, { is_pro: 0 })).toBe(true);
    expect(isLevelAllowedForUser(7, { is_pro: 0 })).toBe(false);
    expect(isLevelAllowedForUser(7, { is_pro: 1, pro_tier: 'monarch_lifetime' })).toBe(true);
  });

  it('maps skill IDs to correct levels from skill_ladder.json', () => {
    expect(getSkillLevel('l_sit_compression')).toBe(5);
    expect(getSkillLevel('elbow_lever_and_hang')).toBe(6);
    expect(getSkillLevel('push_up')).toBe(1);
    expect(getSkillLevel('shadow_monarch_apex')).toBe(24);
  });

  it('ignores localStorage kai_hunter_pro_pass on the client', () => {
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => (k === 'kai_hunter_pro_pass' ? 'true' : null),
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
    });
    expect(isUserPro(false)).toBe(false);
    expect(isLevelUnlocked(FREE_MAX_LEVEL, false)).toBe(true);
    expect(isLevelUnlocked(FREE_MAX_LEVEL + 1, false)).toBe(false);
    expect(isLevelUnlocked(FREE_MAX_LEVEL + 1, true)).toBe(true);
  });

  it('keeps level 6 (L-Sit) unlocked and level 7 locked at the FREE_MAX_LEVEL boundary', () => {
    expect(FREE_MAX_LEVEL).toBe(6);
    expect(6 > FREE_MAX_LEVEL).toBe(false);
    expect(7 > FREE_MAX_LEVEL).toBe(true);
    expect(isLevelUnlocked(6, false)).toBe(true);
    expect(isLevelUnlocked(7, false)).toBe(false);
  });
});
