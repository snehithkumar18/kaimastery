import React from 'react';
import { Sparkles } from 'lucide-react';
import { ALL_24_LEVEL_WORKOUTS, STAGES } from '../../lib/personalizedWorkoutEngine';
import type { User } from '../../types';

export interface StageMedalInfo {
  stageId: number;
  title: string;
  subtitle: string;
  badgeTitle: string;
  tierLabel: string;
  gradientFrom: string;
  gradientTo: string;
  ringColor: string;
  textColor: string;
  earned: boolean;
  completed: boolean;
  inProgress: boolean;
  masteredInStage: number;
  totalInStage: number;
}

export interface LevelMedalInfo {
  level: number;
  shortTitle: string;
  stageId: number;
  status: 'mastered' | 'active' | 'upcoming';
}

export interface UserMedalProgress {
  currentLevel: number;
  currentLevelTitle: string;
  currentStageId: number;
  masteredCount: number;
  stageMedals: StageMedalInfo[];
  levelMedals: LevelMedalInfo[];
}

const STAGE_MEDAL_THEMES: Record<
  number,
  {
    badgeTitle: string;
    tierLabel: string;
    gradientFrom: string;
    gradientTo: string;
    accentColor: string;
    ringColor: string;
    textColor: string;
    cardGlow: string;
  }
> = {
  1: {
    badgeTitle: 'Bronze Vanguard',
    tierLabel: 'Stage 1 • Foundation',
    gradientFrom: '#D97706',
    gradientTo: '#78350F',
    accentColor: '#FDE68A',
    ringColor: 'border-amber-500/40',
    textColor: 'text-amber-700 dark:text-amber-300',
    cardGlow: 'from-amber-500/10 via-transparent to-transparent',
  },
  2: {
    badgeTitle: 'Cobalt Striker',
    tierLabel: 'Stage 2 • Gravity Breakers',
    gradientFrom: '#38BDF8',
    gradientTo: '#1E3A8A',
    accentColor: '#BAE6FD',
    ringColor: 'border-sky-400/50',
    textColor: 'text-sky-700 dark:text-sky-300',
    cardGlow: 'from-sky-500/15 via-blue-500/5 to-transparent',
  },
  3: {
    badgeTitle: 'Solar Sovereign',
    tierLabel: 'Stage 3 • Elite Levers',
    gradientFrom: '#FACC15',
    gradientTo: '#B45309',
    accentColor: '#FEF08A',
    ringColor: 'border-yellow-400/60',
    textColor: 'text-yellow-700 dark:text-yellow-300',
    cardGlow: 'from-yellow-500/15 via-amber-500/5 to-transparent',
  },
  4: {
    badgeTitle: 'Apex Immortal',
    tierLabel: 'Stage 4 • Olympic & Apex',
    gradientFrom: '#F43F5E',
    gradientTo: '#6D28D9',
    accentColor: '#FBCFE8',
    ringColor: 'border-fuchsia-400/70',
    textColor: 'text-fuchsia-700 dark:text-fuchsia-300',
    cardGlow: 'from-rose-500/20 via-purple-500/10 to-amber-500/10',
  },
};

function normalizeSkillMatch(idOrName: string | undefined, levelMeta: (typeof ALL_24_LEVEL_WORKOUTS)[number]): boolean {
  if (!idOrName) return false;
  const norm = idOrName.toLowerCase().replace(/[\s-]+/g, '_');
  const poseNorm = (levelMeta.primaryPoseId || '').toLowerCase().replace(/[\s-]+/g, '_');
  const titleNorm = levelMeta.shortTitle.toLowerCase().replace(/[\s-]+/g, '_');
  return (
    norm === poseNorm ||
    norm === titleNorm ||
    norm === `level_${levelMeta.level}` ||
    levelMeta.exercises.some((ex) => ex.id.toLowerCase().replace(/[\s-]+/g, '_') === norm)
  );
}

export function computeUserMedalProgress(user: User, fallbackLevel = 1): UserMedalProgress {
  const masteredList = Array.isArray(user.mastered_skills) ? user.mastered_skills : [];
  const masteredLevels = new Set<number>();

  for (const lvl of ALL_24_LEVEL_WORKOUTS) {
    if (masteredList.some((m) => normalizeSkillMatch(m, lvl))) {
      masteredLevels.add(lvl.level);
    }
  }

  let activeLvl = fallbackLevel;
  if (user.active_skill_id) {
    const found = ALL_24_LEVEL_WORKOUTS.find((lvl) => normalizeSkillMatch(user.active_skill_id, lvl));
    if (found) activeLvl = found.level;
  }

  const highestMastered = masteredLevels.size > 0 ? Math.max(...masteredLevels) : 0;
  const currentLevel = Math.max(1, Math.min(24, Math.max(activeLvl, highestMastered)));
  const currentMeta = ALL_24_LEVEL_WORKOUTS.find((l) => l.level === currentLevel) || ALL_24_LEVEL_WORKOUTS[0];
  const currentStageId = currentMeta.stage ?? Math.ceil(currentLevel / 6);

  const stageMedals: StageMedalInfo[] = STAGES.map((st) => {
    const levelsInStage = ALL_24_LEVEL_WORKOUTS.filter((l) => (l.stage ?? 1) === st.id);
    const masteredInStage = levelsInStage.filter(
      (l) => masteredLevels.has(l.level) || l.level < currentLevel
    ).length;
    const completed = masteredInStage >= levelsInStage.length;
    const inProgress = currentStageId === st.id || masteredInStage > 0;
    const earned = completed || currentStageId > st.id || masteredInStage > 0;
    const theme = STAGE_MEDAL_THEMES[st.id] || STAGE_MEDAL_THEMES[1];

    return {
      stageId: st.id,
      title: st.title,
      subtitle: st.subtitle,
      badgeTitle: theme.badgeTitle,
      tierLabel: theme.tierLabel,
      gradientFrom: theme.gradientFrom,
      gradientTo: theme.gradientTo,
      ringColor: theme.ringColor,
      textColor: theme.textColor,
      earned,
      completed,
      inProgress,
      masteredInStage,
      totalInStage: levelsInStage.length,
    };
  });

  const levelMedals: LevelMedalInfo[] = ALL_24_LEVEL_WORKOUTS.map((lvl) => {
    const isMastered = masteredLevels.has(lvl.level) || lvl.level < currentLevel;
    const status: LevelMedalInfo['status'] = isMastered
      ? 'mastered'
      : lvl.level === currentLevel
      ? 'active'
      : 'upcoming';
    return {
      level: lvl.level,
      shortTitle: lvl.shortTitle,
      stageId: lvl.stage ?? 1,
      status,
    };
  });

  return {
    currentLevel,
    currentLevelTitle: currentMeta.shortTitle,
    currentStageId,
    masteredCount: levelMedals.filter((m) => m.status === 'mastered').length,
    stageMedals,
    levelMedals,
  };
}

/**
 * Progressive SVG Medal Artwork:
 * - Stage 1 (L1-6): Clean classic bronze medal with level pips
 * - Stage 2 (L7-12): Winged cobalt-silver shield medal with faceted gem border
 * - Stage 3 (L13-18): Ornate gold sunburst + laurel wreath sovereign medal
 * - Stage 4 (L19-24): Mythic crowned diamond-prism apex crest with golden wings & star rays
 */
const EvolutionMedalSvg: React.FC<{
  stageId: number;
  level: number;
  size?: number;
}> = ({ stageId, level, size = 72 }) => {
  const theme = STAGE_MEDAL_THEMES[stageId] || STAGE_MEDAL_THEMES[1];
  const gradId = `evo-medal-${stageId}-${level}`;
  const rimGradId = `evo-rim-${stageId}-${level}`;
  const stageLevelIdx = ((level - 1) % 6) + 1; // 1..6 within stage

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="16" y1="14" x2="64" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={theme.gradientFrom} />
          <stop offset="100%" stopColor={theme.gradientTo} />
        </linearGradient>
        <linearGradient id={rimGradId} x1="10" y1="10" x2="70" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="50%" stopColor={theme.accentColor} />
          <stop offset="100%" stopColor={theme.gradientFrom} />
        </linearGradient>
      </defs>

      {/* Stage 4: Celestial Star Rays & Aura */}
      {stageId === 4 && (
        <g opacity="0.85">
          <path d="M40 2L43 14L40 18L37 14Z" fill="#FDE047" />
          <path d="M40 78L43 66L40 62L37 66Z" fill="#F43F5E" />
          <path d="M4 44L16 41L20 44L16 47Z" fill="#C084FC" />
          <path d="M76 44L64 41L60 44L64 47Z" fill="#C084FC" />
        </g>
      )}

      {/* Stage 2, 3, 4: Winged Crest Accents (bigger & sharper at higher stages) */}
      {stageId >= 2 && (
        <g>
          <path
            d={
              stageId === 4
                ? 'M18 36C9 31 5 23 4 17C10 21 15 24 21 27Z'
                : 'M20 38C13 34 9 28 8 23C13 26 17 28 22 31Z'
            }
            fill={`url(#${rimGradId})`}
            opacity="0.9"
          />
          <path
            d={
              stageId === 4
                ? 'M62 36C71 31 75 23 76 17C70 21 65 24 59 27Z'
                : 'M60 38C67 34 71 28 72 23C67 26 63 28 58 31Z'
            }
            fill={`url(#${rimGradId})`}
            opacity="0.9"
          />
        </g>
      )}

      {/* Ribbon (V-drape) */}
      <path d="M26 8H36L40 24H31L26 8Z" fill={stageId >= 3 ? '#DC2626' : '#EF4444'} />
      <path d="M54 8H44L40 24H49L54 8Z" fill={stageId >= 3 ? '#991B1B' : '#B91C1C'} />
      {stageId >= 3 && (
        <path d="M35 8H45L42 22H38L35 8Z" fill="#FACC15" opacity="0.85" />
      )}

      {/* Stage 3 & 4: Laurel Wreath */}
      {stageId >= 3 && (
        <g stroke={stageId === 4 ? '#FDE047' : '#FEF08A'} strokeWidth="2.2" strokeLinecap="round">
          <path d="M18 50C14 42 15 32 21 25" />
          <path d="M62 50C66 42 65 32 59 25" />
          <path d="M20 56C25 63 32 67 40 67C48 67 55 63 60 56" />
        </g>
      )}

      {/* Stage 4: Top Apex Crown */}
      {stageId === 4 && (
        <path
          d="M29 22L32 13L37 18L40 11L43 18L48 13L51 22Z"
          fill="#FACC15"
          stroke="#FEF08A"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      )}

      {/* Medal Body: Circle (S1), Octagon Shield (S2), Sunburst Medallion (S3), Diamond Crest (S4) */}
      {stageId === 1 && (
        <circle cx="40" cy="44" r="21" fill={`url(#${gradId})`} stroke={`url(#${rimGradId})`} strokeWidth="2.5" />
      )}
      {stageId === 2 && (
        <polygon
          points="40,21 57,28 63,44 57,60 40,67 23,60 17,44 23,28"
          fill={`url(#${gradId})`}
          stroke={`url(#${rimGradId})`}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      {stageId === 3 && (
        <>
          <circle cx="40" cy="44" r="22" fill={`url(#${gradId})`} stroke={`url(#${rimGradId})`} strokeWidth="3" />
          <circle cx="40" cy="44" r="17" stroke="#FEF9C3" strokeWidth="1.3" strokeDasharray="3 2" />
        </>
      )}
      {stageId === 4 && (
        <>
          <polygon
            points="40,19 59,29 64,45 55,63 40,69 25,63 16,45 21,29"
            fill={`url(#${gradId})`}
            stroke={`url(#${rimGradId})`}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon
            points="40,25 53,33 56,45 49,57 40,61 31,57 24,45 27,33"
            stroke="#FDE047"
            strokeOpacity="0.65"
            strokeWidth="1.3"
          />
        </>
      )}

      {/* Inner Emblem Level Number */}
      <text
        x="40"
        y="47"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize={stageId >= 3 ? '15' : '14'}
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
      >
        L{level}
      </text>

      {/* Level Progress Pips (1..6 within current stage) */}
      <g>
        {Array.from({ length: 6 }).map((_, idx) => {
          const angle = ((-140 + idx * 56) * Math.PI) / 180;
          const px = 40 + Math.cos(angle) * 14.5;
          const py = 44 + Math.sin(angle) * 14.5;
          const lit = idx < stageLevelIdx;
          return (
            <circle
              key={idx}
              cx={px}
              cy={py}
              r={lit ? 1.8 : 1.2}
              fill={lit ? '#FEF08A' : '#FFFFFF'}
              fillOpacity={lit ? 0.95 : 0.25}
            />
          );
        })}
      </g>
    </svg>
  );
};

interface SkillMedalShowcaseProps {
  user: User;
  recommendedLevel?: number;
}

export const SkillMedalShowcase: React.FC<SkillMedalShowcaseProps> = ({ user, recommendedLevel = 1 }) => {
  const progress = computeUserMedalProgress(user, recommendedLevel);
  const theme = STAGE_MEDAL_THEMES[progress.currentStageId] || STAGE_MEDAL_THEMES[1];

  return (
    <div
      data-testid="profile-medals-card"
      className={`p-4 rounded-[22px] bg-gradient-to-br ${theme.cardGlow} bg-white dark:bg-[#1E293B] border ${theme.ringColor} shadow-xs flex items-center gap-3.5`}
    >
      <div className="shrink-0 drop-shadow-sm">
        <EvolutionMedalSvg stageId={progress.currentStageId} level={progress.currentLevel} size={68} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className={`text-[10px] font-black uppercase tracking-wider ${theme.textColor}`}>
            {theme.tierLabel}
          </span>
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        </div>

        <h3 className="text-[16px] font-extrabold text-[#111111] dark:text-white truncate mt-0.5">
          {theme.badgeTitle}
        </h3>

        <p className="text-[12px] font-semibold text-slate-600 dark:text-slate-300 truncate">
          Level {progress.currentLevel} • {progress.currentLevelTitle}
        </p>
      </div>
    </div>
  );
};
