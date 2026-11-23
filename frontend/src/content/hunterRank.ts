export interface HunterRankInfo {
  rank: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  title: string;
  badgeBg: string;
  textColor: string;
  borderColor: string;
  auraGradient: string;
  minLevel: number;
  maxLevel: number;
  xpThreshold: number;
  nextThreshold: number;
  quote: string;
}

export const HUNTER_RANKS: HunterRankInfo[] = [
  {
    rank: 'E',
    title: 'Iron Novice',
    badgeBg: 'bg-slate-800 text-slate-100',
    textColor: 'text-slate-700',
    borderColor: 'border-slate-400',
    auraGradient: 'from-slate-700 to-slate-900',
    minLevel: 1,
    maxLevel: 2,
    xpThreshold: 0,
    nextThreshold: 400,
    quote: 'Every Monarch begins as an E-Rank who refused to stay down.'
  },
  {
    rank: 'D',
    title: 'Bar Warrior',
    badgeBg: 'bg-blue-600 text-white',
    textColor: 'text-blue-600',
    borderColor: 'border-blue-400',
    auraGradient: 'from-blue-600 to-indigo-700',
    minLevel: 3,
    maxLevel: 5,
    xpThreshold: 400,
    nextThreshold: 1200,
    quote: 'Vertical pulling, dips, and elbow leverage unlocked. Tendons are adapting to bodyweight load.'
  },
  {
    rank: 'C',
    title: 'Lever Specialist',
    badgeBg: 'bg-purple-600 text-white',
    textColor: 'text-purple-600',
    borderColor: 'border-purple-400',
    auraGradient: 'from-purple-600 to-violet-800',
    minLevel: 6,
    maxLevel: 8,
    xpThreshold: 1200,
    nextThreshold: 2400,
    quote: 'Full Back Lever, Pistol Squats, and Freestanding Handstand balance active.'
  },
  {
    rank: 'B',
    title: 'Vertical Apex',
    badgeBg: 'bg-rose-600 text-white',
    textColor: 'text-rose-600',
    borderColor: 'border-rose-400',
    auraGradient: 'from-rose-600 to-pink-700',
    minLevel: 9,
    maxLevel: 11,
    xpThreshold: 2400,
    nextThreshold: 4200,
    quote: 'Strict Bar Muscle-Up, Freestanding HSPU, Full Front Lever & Human Flag unlocked.'
  },
  {
    rank: 'A',
    title: 'Static Titan',
    badgeBg: 'bg-amber-600 text-white',
    textColor: 'text-amber-600',
    borderColor: 'border-amber-400',
    auraGradient: 'from-amber-600 to-orange-700',
    minLevel: 12,
    maxLevel: 14,
    xpThreshold: 4200,
    nextThreshold: 6800,
    quote: 'Straddle Planche, One-Arm Pull-Up, and Full Planche levitation achieved.'
  },
  {
    rank: 'S',
    title: 'Shadow Monarch (God Tier)',
    badgeBg: 'bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white',
    textColor: 'text-amber-500',
    borderColor: 'border-purple-300',
    auraGradient: 'from-purple-700 via-pink-600 to-amber-500',
    minLevel: 15,
    maxLevel: 17,
    xpThreshold: 6800,
    nextThreshold: 15000,
    quote: 'Victorian Cross, Iron Cross, and Two-Finger Handstand. The absolute apex of human potential.'
  }
];

export function getHunterRank(level: number): HunterRankInfo {
  const found = HUNTER_RANKS.find((r) => level >= r.minLevel && level <= r.maxLevel);
  return found || HUNTER_RANKS[0];
}

export function calculateAthleteXp(
  sessionsCount: number,
  masteredCount: number,
  streakDays: number
): { totalXp: number; currentRank: HunterRankInfo; progressPercent: number } {
  // Formula: 100 XP per completed workout + 300 XP per mastered skill + 50 XP per streak day
  const totalXp = Math.max(0, sessionsCount * 100 + masteredCount * 300 + streakDays * 50);
  
  // Estimate rank based on XP or mastered skills
  let currentRank = HUNTER_RANKS[0];
  for (const r of HUNTER_RANKS) {
    if (totalXp >= r.xpThreshold) {
      currentRank = r;
    }
  }

  const range = currentRank.nextThreshold - currentRank.xpThreshold;
  const inRank = totalXp - currentRank.xpThreshold;
  const progressPercent = Math.min(100, Math.max(0, Math.round((inRank / range) * 100)));

  return {
    totalXp,
    currentRank,
    progressPercent
  };
}
