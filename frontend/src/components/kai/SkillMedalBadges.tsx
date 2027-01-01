import React, { useState } from 'react';
import { Lock, CheckCircle2, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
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
    ringColor: string;
    textColor: string;
  }
> = {
  1: {
    badgeTitle: 'Bronze Vanguard',
    tierLabel: 'Foundation',
    gradientFrom: '#D97706',
    gradientTo: '#92400E',
    ringColor: 'border-amber-400/70',
    textColor: 'text-amber-700 dark:text-amber-300',
  },
  2: {
    badgeTitle: 'Cobalt Striker',
    tierLabel: 'Gravity',
    gradientFrom: '#3B82F6',
    gradientTo: '#1E40AF',
    ringColor: 'border-blue-400/70',
    textColor: 'text-blue-700 dark:text-blue-300',
  },
  3: {
    badgeTitle: 'Solar Sovereign',
    tierLabel: 'Elite Levers',
    gradientFrom: '#F59E0B',
    gradientTo: '#B45309',
    ringColor: 'border-yellow-400/80',
    textColor: 'text-yellow-700 dark:text-yellow-300',
  },
  4: {
    badgeTitle: 'Apex Immortal',
    tierLabel: 'Olympic',
    gradientFrom: '#EC4899',
    gradientTo: '#7C3AED',
    ringColor: 'border-fuchsia-400/80',
    textColor: 'text-fuchsia-700 dark:text-fuchsia-300',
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

/** Custom SVG Medal Emblem with ribbon + metallic shield */
const MedalSvg: React.FC<{
  stageId: number;
  from: string;
  to: string;
  active: boolean;
  size?: number;
}> = ({ stageId, from, to, active, size = 44 }) => {
  const gradId = `medal-grad-${stageId}-${active ? 'on' : 'off'}`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="8" y1="10" x2="40" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={active ? from : '#94A3B8'} />
          <stop offset="100%" stopColor={active ? to : '#475569'} />
        </linearGradient>
      </defs>
      {/* Ribbon */}
      <path d="M15 4H22L24 14H18L15 4Z" fill={active ? '#EF4444' : '#64748B'} opacity={active ? 0.9 : 0.45} />
      <path d="M33 4H26L24 14H30L33 4Z" fill={active ? '#DC2626' : '#475569'} opacity={active ? 0.9 : 0.45} />
      {/* Outer Medal Ring */}
      <circle cx="24" cy="28" r="15" fill={`url(#${gradId})`} stroke={active ? '#FEF3C7' : '#CBD5E1'} strokeWidth="2" />
      <circle cx="24" cy="28" r="11" stroke="white" strokeOpacity={active ? 0.45 : 0.2} strokeWidth="1.2" strokeDasharray="2 2" />
      {/* Stage Emblem */}
      <text
        x="24"
        y="32"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="12"
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
      >
        S{stageId}
      </text>
    </svg>
  );
};

interface SkillMedalShowcaseProps {
  user: User;
  recommendedLevel?: number;
}

export const SkillMedalShowcase: React.FC<SkillMedalShowcaseProps> = ({ user, recommendedLevel = 1 }) => {
  const [showAllLevels, setShowAllLevels] = useState(false);
  const progress = computeUserMedalProgress(user, recommendedLevel);
  const activeStageMedal =
    progress.stageMedals.find((s) => s.stageId === progress.currentStageId) || progress.stageMedals[0];

  return (
    <div
      data-testid="profile-medals-card"
      className="p-4 rounded-[22px] bg-white dark:bg-[#1E293B] border border-[#E5E5E5] dark:border-slate-700/80 shadow-xs space-y-3.5"
    >
      {/* Current Active Rank Medal Banner */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="shrink-0">
            <MedalSvg
              stageId={activeStageMedal.stageId}
              from={activeStageMedal.gradientFrom}
              to={activeStageMedal.gradientTo}
              active={true}
              size={48}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300">
                Level {progress.currentLevel} Medal
              </span>
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            </div>
            <h3 className="text-[15px] font-extrabold text-[#111111] dark:text-white truncate mt-0.5">
              {activeStageMedal.badgeTitle} • {progress.currentLevelTitle}
            </h3>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {progress.masteredCount}/24 Level Medals Earned
            </p>
          </div>
        </div>
      </div>

      {/* 4 Stage Medals Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {progress.stageMedals.map((sm) => (
          <div
            key={sm.stageId}
            className={`p-2.5 rounded-2xl border flex items-center gap-2.5 transition-all ${
              sm.earned
                ? `bg-slate-50/90 dark:bg-slate-900/70 ${sm.ringColor}`
                : 'bg-slate-50/40 dark:bg-slate-900/30 border-slate-200/70 dark:border-slate-800 opacity-70'
            }`}
          >
            <div className="shrink-0">
              <MedalSvg
                stageId={sm.stageId}
                from={sm.gradientFrom}
                to={sm.gradientTo}
                active={sm.earned}
                size={38}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className={`text-[10px] font-black uppercase ${sm.earned ? sm.textColor : 'text-slate-400'}`}>
                  Stage {sm.stageId}
                </span>
                {sm.completed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                ) : !sm.earned ? (
                  <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                ) : null}
              </div>
              <div className="text-[12px] font-bold text-[#111111] dark:text-white truncate">
                {sm.badgeTitle}
              </div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {sm.masteredInStage}/{sm.totalInStage} levels
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Expandable All 24 Level Medals */}
      <button
        type="button"
        onClick={() => setShowAllLevels((v) => !v)}
        className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center justify-between cursor-pointer transition-colors"
      >
        <span>All 24 Level Medals ({progress.masteredCount} Earned)</span>
        {showAllLevels ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {showAllLevels && (
        <div className="grid grid-cols-4 gap-2 pt-1">
          {progress.levelMedals.map((lm) => {
            const stTheme = STAGE_MEDAL_THEMES[lm.stageId] || STAGE_MEDAL_THEMES[1];
            const isActive = lm.status === 'active';
            const isMastered = lm.status === 'mastered';
            return (
              <div
                key={lm.level}
                title={`Level ${lm.level}: ${lm.shortTitle}`}
                className={`p-2 rounded-xl border text-center flex flex-col items-center justify-center gap-0.5 ${
                  isMastered
                    ? 'bg-amber-50/70 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40'
                    : isActive
                    ? 'bg-red-50 dark:bg-red-500/15 border-[#ED1C24]'
                    : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200/70 dark:border-slate-800 opacity-55'
                }`}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-xs"
                  style={{
                    background:
                      isMastered || isActive
                        ? `linear-gradient(135deg, ${stTheme.gradientFrom}, ${stTheme.gradientTo})`
                        : '#64748B',
                  }}
                >
                  L{lm.level}
                </div>
                <span className="text-[9px] font-bold text-[#111111] dark:text-slate-200 line-clamp-1 w-full">
                  {lm.shortTitle}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
