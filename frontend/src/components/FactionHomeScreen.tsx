import React, { useState, useMemo, useEffect } from 'react';
import {
  Bell,
  BellOff,
  Moon,
  Sun,
  HelpCircle,
  Edit2,
  ChevronRight,
  Flame,
  Timer,
  Droplets,
  Plus,
  Crown,
  Dumbbell,
  Play,
  History,
  Shield,
  SlidersHorizontal,
  Lock,
  X
} from 'lucide-react';
import type { User } from '../types';
import { TalkToFitPoseThumb } from './kai/TalkToFitPoseThumb';
import { WheelPickerModal } from './FactionModals';
import { audioEngine } from '../lib/audioEngine';
import {
  FREE_MAX_LEVEL,
  isLevelUnlocked,
  isUserPro,
  getRewardedPasses,
  watchRewardedAd
} from '../lib/paymentConfig';
import { AdBannerSlot } from './kai/AdBannerSlot';
import { getHideNumbersPref, subscribeHideNumbersPref } from '../lib/prefs';
import {
  ALL_24_LEVEL_WORKOUTS,
  STAGES,
  buildPersonalizedLevelWorkout,
  loadAthleteProfile,
  mapSkillToRecommendedLevel
} from '../lib/personalizedWorkoutEngine';

interface FactionHomeScreenProps {
  user: User;
  profileVersion?: number;
  onGoToWorkouts: (level?: number) => void;
  onStartWorkout?: (level?: number) => void;
  onGoToDiet: () => void;
  onOpenUpgradeModal: () => void;
  onOpenOnboarding?: () => void;
}

export const FactionHomeScreen: React.FC<FactionHomeScreenProps> = ({
  user,
  profileVersion = 0,
  onGoToWorkouts,
  onStartWorkout,
  onGoToDiet,
  onOpenUpgradeModal,
  onOpenOnboarding,
}) => {
  const [streakFreezes, setStreakFreezes] = useState(() => getRewardedPasses('streak_freeze'));
  const [isEarningFreeze, setIsEarningFreeze] = useState(false);
  const [hideNumbers, setHideNumbers] = useState(() => getHideNumbersPref(user));
  useEffect(() => subscribeHideNumbersPref(setHideNumbers), []);
  const hasPro = isUserPro(user.is_pro);

  const streakStorageKey = `kai_streak_state_${user.id || 'guest'}`;
  const [streakCount, setStreakCount] = useState<number>(() => {
    const base = user.streak_days || 1;
    if (typeof window === 'undefined') return base;
    try {
      const raw = localStorage.getItem(streakStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed?.streakDays === 'number' && parsed.streakDays > base) {
          return parsed.streakDays;
        }
      }
    } catch {
      // ignore storage errors
    }
    return base;
  });
  const [lostStreakCount, setLostStreakCount] = useState<number>(0);
  const [isStreakLostModalOpen, setIsStreakLostModalOpen] = useState(false);
  const [isRestoringStreak, setIsRestoringStreak] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const todayStr = new Date().toISOString().slice(0, 10);
    const serverStreak = user.streak_days || 1;
    try {
      const raw = localStorage.getItem(streakStorageKey);
      const parsed = raw ? JSON.parse(raw) : null;
      const prevDateStr: string | undefined = parsed?.lastActiveDate;
      const prevStreak: number = typeof parsed?.streakDays === 'number' ? parsed.streakDays : serverStreak;

      let dayDiff = 0;
      if (prevDateStr) {
        const prevMs = Date.parse(`${prevDateStr}T00:00:00Z`);
        const todayMs = Date.parse(`${todayStr}T00:00:00Z`);
        if (Number.isFinite(prevMs) && Number.isFinite(todayMs)) {
          dayDiff = Math.round((todayMs - prevMs) / 86_400_000);
        }
      }

      const lostByGap = dayDiff >= 2 && prevStreak > 1;
      const lostByReset = serverStreak <= 1 && prevStreak > 1 && dayDiff >= 1;

      if (lostByGap || lostByReset) {
        if (hasPro) {
          // Pro version auto-protects streaks without ad-based restore
          setStreakCount(prevStreak);
          setIsStreakLostModalOpen(false);
          localStorage.setItem(
            streakStorageKey,
            JSON.stringify({ lastActiveDate: todayStr, streakDays: prevStreak })
          );
        } else {
          setLostStreakCount(prevStreak);
          setStreakCount(serverStreak);
          setIsStreakLostModalOpen(true);
        }
        return;
      }

      const activeStreak = Math.max(serverStreak, prevStreak);
      setStreakCount(activeStreak);
      localStorage.setItem(
        streakStorageKey,
        JSON.stringify({ lastActiveDate: todayStr, streakDays: activeStreak })
      );
    } catch {
      // ignore storage errors
    }
  }, [streakStorageKey, user.streak_days, hasPro]);

  const handleRestoreStreakWithAd = async () => {
    if (hasPro) return;
    setIsRestoringStreak(true);
    try {
      const ok = await watchRewardedAd('streak_freeze');
      if (ok) {
        const restored = Math.max(lostStreakCount, 1);
        const todayStr = new Date().toISOString().slice(0, 10);
        setStreakCount(restored);
        setIsStreakLostModalOpen(false);
        try {
          localStorage.setItem(
            streakStorageKey,
            JSON.stringify({ lastActiveDate: todayStr, streakDays: restored })
          );
        } catch {
          // ignore storage errors
        }
        audioEngine.playSuccessFanfare();
      }
    } finally {
      setIsRestoringStreak(false);
    }
  };

  const handleDismissLostStreak = () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const resetVal = user.streak_days || 1;
    setStreakCount(resetVal);
    setIsStreakLostModalOpen(false);
    try {
      localStorage.setItem(
        streakStorageKey,
        JSON.stringify({ lastActiveDate: todayStr, streakDays: resetVal })
      );
    } catch {
      // ignore storage errors
    }
  };

  const handleEarnStreakFreeze = async () => {
    setIsEarningFreeze(true);
    try {
      const ok = await watchRewardedAd('streak_freeze');
      if (ok) {
        setStreakFreezes(getRewardedPasses('streak_freeze'));
        audioEngine.playSuccessFanfare();
      }
    } finally {
      setIsEarningFreeze(false);
    }
  };
  const athleteProfile = useMemo(
    () => loadAthleteProfile(user),
    [user, profileVersion]
  );
  const recommendedLevel = mapSkillToRecommendedLevel(
    athleteProfile.skillLevel,
    athleteProfile.primarySkill
  );
  const recommendedSession = useMemo(
    () => buildPersonalizedLevelWorkout(recommendedLevel, athleteProfile),
    [recommendedLevel, athleteProfile]
  );

  const [workoutMode, setWorkoutMode] = useState<'Home' | 'Park'>(
    athleteProfile.trainLocation.toLowerCase().includes('park') ? 'Park' : 'Home'
  );
  const [selectedDayIdx, setSelectedDayIdx] = useState(() => (new Date().getDay() + 6) % 7);
  const [waterLiters, setWaterLiters] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    try {
      const raw = localStorage.getItem('kai_mastery_hydration_data');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed?.currentMl === 'number') {
          return Number((parsed.currentMl / 1000).toFixed(2));
        }
      }
    } catch {
      // ignore
    }
    return 0;
  });
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAllSkillsOpen, setIsAllSkillsOpen] = useState(false);
  const [isWaterHistoryOpen, setIsWaterHistoryOpen] = useState(false);
  const [isActivityHistoryOpen, setIsActivityHistoryOpen] = useState(false);
  const [isWeightPickerOpen, setIsWeightPickerOpen] = useState(false);
  const [isWeightHistoryOpen, setIsWeightHistoryOpen] = useState(false);
  const [weightHistory, setWeightHistory] = useState<Array<{ date: string; weight: number }>>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem('kai_mastery_weight_history');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const currentWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weight : athleteProfile.weight;
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('kai_theme') === 'dark' || document.documentElement.classList.contains('dark');
    } catch {
      return false;
    }
  });
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; body: string; time: string; read?: boolean }>>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem('kai_notifications_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', isDarkMode);
    try {
      localStorage.setItem('kai_theme', isDarkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDarkMode]);

  const hasUnreadNotifications = notifications.some((n) => !n.read);

  const handleOpenNotifications = () => {
    audioEngine.playTone(400, 0.1, 'sine');
    setIsNotificationsOpen(true);
    if (hasUnreadNotifications) {
      const marked = notifications.map((n) => ({ ...n, read: true }));
      setNotifications(marked);
      try {
        localStorage.setItem('kai_notifications_v1', JSON.stringify(marked));
      } catch {
        // ignore storage errors
      }
    }
  };

  const handleClearNotifications = () => {
    setNotifications([]);
    try {
      localStorage.setItem('kai_notifications_v1', '[]');
    } catch {
      // ignore storage errors
    }
  };

  const [todayActivityPage, setTodayActivityPage] = useState(0); // 0 to 8 (9 dots)
  const [activeStage, setActiveStage] = useState<number>(1);

  // Real 7-Day Date Strip anchored to today
  const weekDays = (() => {
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + mondayOffset + i);
      const isToday = d.toDateString() === today.toDateString();
      const isFuture = d > today && !isToday;
      return {
        day: names[d.getDay()],
        date: d.getDate(),
        isToday,
        isFuture,
        isCompleted: false,
      };
    });
  })();

  const handleAddWater = (amount = 0.25) => {
    audioEngine.playTone(480, 0.1, 'sine');
    setWaterLiters((prev) => {
      const next = Math.min(4.0, Number((prev + amount).toFixed(2)));
      try {
        const existing = JSON.parse(localStorage.getItem('kai_mastery_hydration_data') || '{}');
        localStorage.setItem(
          'kai_mastery_hydration_data',
          JSON.stringify({
            ...existing,
            currentMl: Math.round(next * 1000),
            lastUpdated: new Date().toISOString(),
          })
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const waterPercent = Math.min(100, Math.round((waterLiters / 3.0) * 100));

  return (
    <div
      className={`w-full max-w-[430px] mx-auto min-h-screen pb-32 font-sans select-none transition-colors duration-200 ${
        isDarkMode ? 'bg-[#0B0F19] text-slate-100' : 'bg-white text-[#111111]'
      }`}
    >
      
      {/* ---------------------------------------------------- */}
      {/* 1. STICKY TOP HEADER (#17, #46)                      */}
      {/* ---------------------------------------------------- */}
      <header
        className={`px-4 pt-3 pb-3 flex items-center justify-between sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isDarkMode
            ? 'bg-[#0B0F19]/95 border-slate-800'
            : 'bg-white/95 border-slate-200/80'
        }`}
      >
        <div>
          <h1
            className={`text-[22px] font-bold tracking-tight flex items-center gap-1.5 ${
              isDarkMode ? 'text-white' : 'text-[#111111]'
            }`}
          >
            Hey, {athleteProfile.name || user.name || 'Warrior'} 👋
          </h1>
          <button
            type="button"
            onClick={() => {
              setWorkoutMode(workoutMode === 'Home' ? 'Park' : 'Home');
              audioEngine.playTone(320, 0.08, 'sine');
            }}
            className="flex items-center gap-1.5 text-[13px] font-medium text-[#9A9A9A] hover:text-slate-700 transition-colors cursor-pointer mt-0.5"
          >
            <span>Workout Mode: {workoutMode}</span>
            <Edit2 className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>

        {/* Top Right: Streak Count, Bell, Dark Pill Toggle, Help Circle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Top Header Streak Count Pill */}
          {!hideNumbers && (
            <div
              data-testid="header-streak-pill"
              title={`${streakCount}-day streak`}
              className={`h-8 px-2.5 rounded-full border flex items-center gap-1 text-[12px] font-extrabold shadow-xs ${
                isDarkMode
                  ? 'bg-red-500/15 border-red-400/40 text-red-300'
                  : 'bg-red-50 border-red-200 text-[#ED1C24]'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-[#ED1C24] fill-[#ED1C24] shrink-0" />
              <span>{streakCount}d</span>
            </div>
          )}

          {/* Bell Icon */}
          <button
            type="button"
            onClick={handleOpenNotifications}
            className={`w-9 h-9 rounded-full flex items-center justify-center relative cursor-pointer shadow-xs transition-colors ${
              isDarkMode ? 'bg-slate-800 text-slate-200 border border-slate-700' : 'bg-white text-slate-700 border border-[#E5E5E5]'
            }`}
            aria-label={hasUnreadNotifications ? 'Notifications (unread)' : 'Notifications'}
          >
            <Bell className="w-4 h-4" />
            {hasUnreadNotifications && (
              <span
                className={`w-2 h-2 rounded-full bg-[#ED1C24] absolute top-2 right-2 ring-2 ${
                  isDarkMode ? 'ring-slate-800' : 'ring-white'
                }`}
              />
            )}
          </button>

          {/* Responsive Light / Dark Pill Toggle */}
          <button
            type="button"
            onClick={() => {
              setIsDarkMode((prev) => !prev);
              audioEngine.playTone(isDarkMode ? 350 : 500, 0.1, 'sine');
            }}
            aria-pressed={isDarkMode}
            aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`h-8 px-2.5 rounded-full border flex items-center gap-1.5 cursor-pointer shadow-xs transition-all active:scale-95 ${
              isDarkMode
                ? 'bg-amber-500/15 border-amber-400/50 text-amber-300 hover:bg-amber-500/25'
                : 'bg-[#1E293B] border-slate-700 text-amber-200 hover:bg-slate-800'
            }`}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-300" />
                <span className="text-[11px] font-bold">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                <span className="text-[11px] font-bold text-amber-200">✨</span>
              </>
            )}
          </button>

          {/* Help Circle */}
          <button
            type="button"
            onClick={() => {
              audioEngine.playTone(400, 0.08, 'sine');
              setIsHelpOpen(true);
            }}
            className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer shadow-xs transition-colors ${
              isDarkMode ? 'bg-slate-800 text-slate-200 border border-slate-700' : 'bg-white text-slate-700 border border-[#E5E5E5]'
            }`}
            aria-label="Help"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ---------------------------------------------------- */}
      {/* MAIN FEED CONTENT                                    */}
      {/* ---------------------------------------------------- */}
      <div className="px-4 space-y-6 pt-4">

        {/* ---------------------------------------------------- */}
        {/* 2. STAGES & 24 SKILL LEVELS (3D Pose Thumbnails)     */}
        {/* ---------------------------------------------------- */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <div>
              <h2 className={`text-[20px] font-bold ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
                Skill Levels
              </h2>
              <p className={`text-[11px] font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Stage {activeStage}: {STAGES.find((s) => s.id === activeStage)?.title} • {STAGES.find((s) => s.id === activeStage)?.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAllSkillsOpen(true)}
              className="text-[15px] font-medium text-[#2F9BE8] hover:underline cursor-pointer"
            >
              See All
            </button>
          </div>

          {/* Stage Selector Pills (1-4) */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2.5">
            {STAGES.map((st) => {
              const isSelected = activeStage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setActiveStage(st.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#111111] text-white border-[#111111] shadow-xs'
                      : isDarkMode
                      ? 'bg-[#1E293B] text-slate-300 border-slate-700 hover:border-slate-500'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  Stage {st.id}: {st.title}
                </button>
              );
            })}
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x">
            {ALL_24_LEVEL_WORKOUTS.filter((lvl) => (lvl.stage ?? 1) === activeStage).map((lvl) => {
              const unlocked = isLevelUnlocked(lvl.level, Boolean(user.is_pro));
              const primaryExId = lvl.primaryPoseId || lvl.exercises[0]?.id;
              return (
                <button
                  key={lvl.level}
                  type="button"
                  onClick={() => (unlocked ? onGoToWorkouts(lvl.level) : onOpenUpgradeModal())}
                  className={`min-w-[190px] max-w-[190px] p-3.5 rounded-[22px] border text-left flex flex-col justify-between shrink-0 snap-start transition-all cursor-pointer relative overflow-hidden ${
                    isDarkMode
                      ? 'bg-[#1E293B] border-slate-700/80 hover:border-purple-400'
                      : 'bg-white border-[#E5E5E5] hover:border-purple-400 shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                      Level {lvl.level}
                    </span>
                    {!unlocked && (
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 inline-flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5" />
                        <span>PRO</span>
                      </span>
                    )}
                  </div>

                  {/* 3D Workout Character Pose Thumbnail */}
                  <div
                    className={`w-full h-36 rounded-2xl border flex items-center justify-center p-1.5 mb-2.5 relative overflow-hidden ${
                      isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-slate-50/70 border-slate-100'
                    }`}
                  >
                    <TalkToFitPoseThumb
                      kaiId={primaryExId}
                      alt={lvl.shortTitle}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div>
                    <h3 className={`text-[13px] font-bold leading-snug line-clamp-1 ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
                      {lvl.shortTitle}
                    </h3>
                    <span className={`text-[10px] font-semibold line-clamp-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {lvl.lowerBodyFocus || `${lvl.tier} • ${unlocked ? 'Start' : 'Pro Required'}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 3. DAILY FITNESS REPORT WEEK STRIP (#17, #18)        */}
        {/* Completed days = red ring; Today = black solid tile  */}
        {/* ---------------------------------------------------- */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className={`text-[20px] font-bold ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
              Daily Fitness Report
            </h2>
            <button
              type="button"
              onClick={() => setIsAllSkillsOpen(true)}
              className="text-[15px] font-medium text-[#2F9BE8] hover:underline cursor-pointer"
            >
              See All
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {weekDays.map((d, idx) => {
              const isSelected = selectedDayIdx === idx;
              return (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`py-3 rounded-[20px] flex flex-col items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#111111] text-white shadow-md scale-[1.02]'
                      : isDarkMode
                      ? 'bg-[#1E293B] text-slate-300 border border-slate-700/60'
                      : 'bg-white text-slate-700 border border-[#E5E5E5] shadow-xs'
                  }`}
                >
                  <span className={`text-[11px] font-medium ${isSelected ? 'text-gray-300' : 'text-[#9A9A9A]'}`}>
                    {d.day}
                  </span>
                  
                  {/* Date Number: Red ring if completed in past, plain otherwise */}
                  <div className="mt-1 flex items-center justify-center">
                    {d.isCompleted && !isSelected ? (
                      <span className="w-7 h-7 rounded-full border-2 border-[#ED1C24] text-[#ED1C24] font-bold text-[13px] flex items-center justify-center">
                        {d.date}
                      </span>
                    ) : (
                      <span className={`text-[14px] font-bold ${isSelected ? 'text-white' : ''}`}>
                        {d.date}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 4. TODAY WORKOUT HERO CARD (#18)                     */}
        {/* Purple Start button, concentric rings bg, metrics    */}
        {/* ---------------------------------------------------- */}
        <div
          className={`p-5 rounded-[24px] border shadow-xs relative overflow-hidden transition-colors ${
            isDarkMode ? 'bg-[#1E293B] border-slate-700/80' : 'bg-white border-[#E5E5E5]'
          }`}
        >
          {/* Top Label & Progress Pill */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6C5CE7] bg-purple-50 px-2.5 py-0.5 rounded-full">
              TAILORED FOR YOU • LEVEL {recommendedLevel}
            </span>
            {onOpenOnboarding && (
              <button
                type="button"
                onClick={onOpenOnboarding}
                className="text-[11px] font-bold text-slate-600 hover:text-black bg-slate-100 px-2.5 py-0.5 rounded-full flex items-center gap-1 cursor-pointer"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>{athleteProfile.weight}kg · Edit</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between mt-1">
            <div>
              <h3 className={`text-[19px] font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
                {recommendedSession.blueprint.title}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                  {recommendedSession.personalization.goalMode}
                </span>
                <span className="text-[11px] text-[#ED1C24] font-semibold">
                  1st: {recommendedSession.stretches.length} Muscle Stretches
                </span>
              </div>
            </div>

            {/* Workout Illustration / Thumbnail (3D Character) */}
            <div
              className={`w-16 h-16 rounded-2xl border overflow-hidden flex items-center justify-center shadow-xs shrink-0 ${
                isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'
              }`}
            >
              <TalkToFitPoseThumb
                kaiId={recommendedSession.blueprint.primaryPoseId || recommendedSession.exercises[0]?.id}
                alt={recommendedSession.blueprint.title}
                className="w-full h-full object-contain p-0.5"
              />
            </div>
          </div>

          {/* Info Row: dynamic duration · stretch + exercises · kcal */}
          <div className="flex items-center gap-2.5 my-4 text-[11px] font-medium text-slate-500 border-t border-slate-100 pt-3">
            <span className="flex items-center gap-1">
              <Timer className="w-3.5 h-3.5 text-blue-600" />
              <span>{recommendedSession.personalization.estimatedMinutes} Min</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Dumbbell className="w-3.5 h-3.5 text-purple-600" />
              <span>{recommendedSession.stretches.length} Stretches + {recommendedSession.exercises.length} Drills</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {!hideNumbers && (
              <span>{recommendedSession.personalization.estimatedCalories} kcal</span>
            )}
            </span>
          </div>

          {/* Purple Start Workout Button (#18) */}
          <button
            type="button"
            onClick={() => (onStartWorkout ? onStartWorkout(recommendedLevel) : onGoToWorkouts(recommendedLevel))}
            className="w-full h-[52px] rounded-[18px] bg-[#6C5CE7] hover:bg-[#5b4cc4] active:scale-[0.99] text-white font-semibold text-[16px] shadow-md shadow-purple-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Start Workout</span>
          </button>

          {/* Direct 1-24 Level Picker Pills */}
          <div className="mt-3 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              <span>Free: L1–L{FREE_MAX_LEVEL} (L-Sit)</span>
              <span className="text-[#6C5CE7]">Pro: L{FREE_MAX_LEVEL + 1}–24 🔒</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {ALL_24_LEVEL_WORKOUTS.map((lvl) => {
                const unlocked = isLevelUnlocked(lvl.level, Boolean(user.is_pro));
                const isFreeShowcase = lvl.level === FREE_MAX_LEVEL && !Boolean(user.is_pro);
                return (
                  <button
                    key={lvl.level}
                    type="button"
                    onClick={() => (unlocked ? onGoToWorkouts(lvl.level) : onOpenUpgradeModal())}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 border transition-all cursor-pointer inline-flex items-center gap-1 ${
                      lvl.level === recommendedLevel && unlocked
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : isFreeShowcase
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:border-emerald-500'
                        : unlocked
                        ? 'bg-slate-50 text-slate-700 border-slate-200 hover:border-purple-400'
                        : 'bg-slate-100/80 text-slate-400 border-slate-200 hover:border-amber-400 hover:text-amber-700'
                    }`}
                  >
                    {!unlocked && <Lock className="w-3 h-3 shrink-0" />}
                    <span>L{lvl.level}: {lvl.shortTitle}</span>
                    {isFreeShowcase && (
                      <span className="text-[9px] font-black uppercase tracking-wide text-emerald-700 ml-0.5">
                        Free
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 5. DARK PREMIUM BANNER (#18, #46)                    */}
        {/* Near-black #0B0B0B, warm gold glow, 4 circles, yellow button */}
        {/* ---------------------------------------------------- */}
        <div
          onClick={onOpenUpgradeModal}
          className="p-5 rounded-[24px] bg-[#0B0B0B] text-white shadow-xl relative overflow-hidden cursor-pointer hover:scale-[1.01] transition-all border border-amber-500/20"
        >
          {/* Subtle Warm Gold Radial Glow in corner */}
          <div className="absolute -top-12 -right-12 w-44 h-44 bg-amber-500/15 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/20 text-[#FFD600] flex items-center justify-center shrink-0">
              <Crown className="w-6 h-6 fill-[#FFD600]" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFD600]">
                PREMIUM ALL ACCESS
              </span>
              <p className="text-[14px] font-bold leading-snug text-white mt-0.5">
                {user.name || 'Warrior'}, unlock your first pull-up in 60 days? Start today for{' '}
                <span className="text-[#ED1C24] font-black">₹599</span>/year
              </p>
            </div>
          </div>

          {/* 4 Outlined Circular Icons with Labels (#18) */}
          <div className="grid grid-cols-4 gap-2 my-4 text-center">
            {[
              { label: 'Workouts', icon: '⚡' },
              { label: 'Analytics', icon: '📈' },
              { label: 'Custom Plans', icon: '🎯' },
              { label: 'Ad-Free', icon: '🛡️' },
            ].map((feat) => (
              <div key={feat.label} className="flex flex-col items-center">
                <div className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-sm mb-1 bg-white/5">
                  {feat.icon}
                </div>
                <span className="text-[10px] text-gray-300 font-medium">
                  {feat.label}
                </span>
              </div>
            ))}
          </div>

          {/* Full-Width Yellow Button (#18) */}
          <button
            type="button"
            onClick={onOpenUpgradeModal}
            className="w-full h-[48px] rounded-[18px] bg-[#FFD600] hover:bg-yellow-400 text-black font-bold text-[15px] shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <span>Upgrade Now</span>
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-2.5 text-[11px] text-gray-400 font-medium">
            <Shield className="w-3.5 h-3.5 text-[#FFD600]" />
            <span>Cancel anytime • No hidden charges</span>
          </div>
        </div>

        {/* Streak Freeze / Recovery Save (Rewarded Ad for Free tier, Auto-Protected for Pro) */}
        {!hideNumbers && (
        <div className="p-3.5 rounded-[20px] bg-white border border-slate-200 shadow-2xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Shield className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#111111] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#ED1C24] fill-[#ED1C24] shrink-0" />
                <span className="truncate">
                  {streakCount}d Streak •{' '}
                  {hasPro ? 'Auto-Protected' : `${streakFreezes} Freeze${streakFreezes === 1 ? '' : 's'}`}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium truncate">
                {hasPro
                  ? 'KAI Pro keeps your streak safe automatically.'
                  : 'Miss a day? A freeze saves your streak.'}
              </p>
            </div>
          </div>
          {hasPro ? (
            <span className="shrink-0 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase">
              Pro ✓
            </span>
          ) : (
            <button
              type="button"
              disabled={isEarningFreeze}
              onClick={handleEarnStreakFreeze}
              className="shrink-0 px-3 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-[11px] font-extrabold flex items-center gap-1 cursor-pointer disabled:opacity-60"
            >
              <Play className="w-3 h-3 fill-black" />
              <span>{isEarningFreeze ? 'Loading...' : '+1 Freeze (Ad)'}</span>
            </button>
          )}
        </div>
        )}
        {/* 6. TODAY ACTIVITY CAROUSEL (9 DOTS) (#19)             */}
        {/* Paired cards: Workout & Water                        */}
        {/* ---------------------------------------------------- */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className={`text-[20px] font-bold ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
              Today Activity
            </h2>
            <button
              type="button"
              onClick={() => setIsAllSkillsOpen(true)}
              className="text-[15px] font-medium text-[#2F9BE8] hover:underline cursor-pointer"
            >
              See All
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-2.5">
            {/* Card 1: Today's Workout */}
            <div
              className={`p-4 rounded-[22px] border flex flex-col items-center text-center justify-between shadow-xs ${
                isDarkMode ? 'bg-[#1E293B] border-slate-700/80' : 'bg-white border-[#E5E5E5]'
              }`}
            >
              <div className="w-11 h-11 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-1.5">
                <Dumbbell className="w-5 h-5 stroke-[2.2]" />
              </div>
              <span className="text-[11px] font-bold text-[#9A9A9A] uppercase tracking-wider">
                Workout
              </span>
              <div className="text-[22px] font-bold tracking-tight my-0.5">
                Level {recommendedLevel}
              </div>
              <span className="text-[11px] text-slate-500 mb-2">
                {recommendedSession.stretches.length} Stretches + {recommendedSession.exercises.length} Drills
              </span>
              <button
                type="button"
                onClick={() => onGoToWorkouts(recommendedLevel)}
                className="w-full h-8 rounded-xl bg-[#6C5CE7] hover:bg-purple-700 text-white font-bold text-[12px] transition-all cursor-pointer"
              >
                Start Now
              </button>
            </div>

            {/* Card 2: Today's Hydration */}
            <div
              className={`p-4 rounded-[22px] border flex flex-col items-center text-center justify-between shadow-xs ${
                isDarkMode ? 'bg-[#1E293B] border-slate-700/80' : 'bg-white border-[#E5E5E5]'
              }`}
            >
              <div className="w-11 h-11 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center mb-1.5">
                <Droplets className="w-5 h-5 fill-cyan-500" />
              </div>
              <span className="text-[11px] font-bold text-[#9A9A9A] uppercase tracking-wider">
                Water Intake
              </span>
              <div className="text-[22px] font-bold tracking-tight my-0.5">
                {waterLiters} L / 3 L
              </div>
              <span className="text-[11px] text-slate-500 mb-2">
                Water Consumed
              </span>
              <button
                type="button"
                onClick={() => handleAddWater(0.25)}
                className="w-full h-8 rounded-xl bg-[#2FB5F0] hover:bg-cyan-600 text-white font-bold text-[12px] transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+250 ml</span>
              </button>
            </div>
          </div>

          {/* 9 Dots Pagination Indicator (#19) */}
          <div className="flex items-center justify-center gap-1.5 py-1">
            {Array.from({ length: 9 }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setTodayActivityPage(i)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  todayActivityPage === i ? 'w-5 bg-[#111111]' : 'w-1.5 bg-slate-300'
                }`}
                aria-label={`Activity page ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 7. INSTANT HEALTHY MEALS (#20)                       */}
        {/* Photos, macros (P/C/F) with colored tags             */}
        {/* ---------------------------------------------------- */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className={`text-[20px] font-bold ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
              Instant Healthy Meals
            </h2>
            <button
              type="button"
              onClick={onGoToDiet}
              className="text-[15px] font-medium text-[#2F9BE8] hover:underline cursor-pointer"
            >
              See All
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {[
              {
                title: 'Coconut Water Fruit Bowl',
                cals: '55 kcal',
                time: '3 Min',
                protein: '2g',
                carbs: '12g',
                fat: '1g',
                imgEmoji: '🥥',
              },
              {
                title: 'Banana Oats Pre-Workout',
                cals: '365 kcal',
                time: '5 Min',
                protein: '14g',
                carbs: '59g',
                fat: '10g',
                imgEmoji: '🍌',
              },
              {
                title: 'High-Protein Paneer Bowl',
                cals: '320 kcal',
                time: '10 Min',
                protein: '24g',
                carbs: '18g',
                fat: '12g',
                imgEmoji: '🥗',
              },
            ].map((meal) => (
              <div
                key={meal.title}
                onClick={onGoToDiet}
                className={`min-w-[210px] p-4 rounded-[22px] border transition-all cursor-pointer shrink-0 shadow-xs ${
                  isDarkMode
                    ? 'bg-[#1E293B] border-slate-700/80 hover:border-slate-600'
                    : 'bg-white border-[#E5E5E5] hover:border-slate-300'
                }`}
              >
                <div className="w-full h-24 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-4xl mb-3">
                  {meal.imgEmoji}
                </div>
                <h4 className={`font-bold text-[13px] line-clamp-1 mb-1 ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
                  {meal.title}
                </h4>
                <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400 mb-2.5">
                  <span>🔥 {meal.cals}</span>
                  <span>•</span>
                  <span>🕒 {meal.time}</span>
                </div>
                {/* Macro Chips: Protein (Blue), Carbs (Green), Fat (Amber) (#20) */}
                <div className="flex gap-1.5">
                  <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 text-[10px] font-bold">
                    P: {meal.protein}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                    C: {meal.carbs}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-amber-50 text-amber-700 text-[10px] font-bold">
                    F: {meal.fat}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 9. WATER INTAKE WITH DONUT GAUGE (#25)               */}
        {/* ---------------------------------------------------- */}
        <div
          className={`p-5 rounded-[24px] border shadow-xs ${
            isDarkMode ? 'bg-[#1E293B] border-slate-700/80' : 'bg-white border-[#E5E5E5]'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[15px] flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-[#2FB5F0] fill-[#2FB5F0]" />
              <span className={isDarkMode ? 'text-white' : 'text-[#111111]'}>Water Intake</span>
            </h3>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleAddWater(0.25)}
                className="px-3 py-1.5 rounded-full bg-[#111111] text-white text-[12px] font-bold hover:bg-black transition-all cursor-pointer"
              >
                Enter Water
              </button>
              <button
                type="button"
                onClick={() => setIsWaterHistoryOpen(true)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:text-black cursor-pointer"
                aria-label="Water history"
              >
                <History className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Gauge & Metrics Split (#25) */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[28px] font-bold tracking-tight">
                {waterLiters} <span className="text-sm font-normal text-slate-400">Liters</span>
              </div>
              <div className="text-[12px] text-slate-400 mt-0.5">
                Daily Goal: 3.0 Liters
              </div>

              {/* Quick Add Buttons */}
              <div className="flex items-center gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => handleAddWater(0.25)}
                  className="px-2.5 py-1 rounded-xl bg-cyan-50 text-cyan-700 text-[11px] font-bold hover:bg-cyan-100 transition-all cursor-pointer"
                >
                  +250 ml
                </button>
                <button
                  type="button"
                  onClick={() => handleAddWater(0.5)}
                  className="px-2.5 py-1 rounded-xl bg-cyan-50 text-cyan-700 text-[11px] font-bold hover:bg-cyan-100 transition-all cursor-pointer"
                >
                  +500 ml
                </button>
              </div>
              {waterLiters > 0 && (
                <div className="text-[10px] text-slate-400 font-medium mt-1.5">
                  Saved on this device
                </div>
              )}
            </div>

            {/* Circular Donut Gauge (#25) */}
            <div className="relative w-22 h-22 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className={isDarkMode ? 'text-slate-700' : 'text-slate-100'}
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[#2FB5F0] transition-all duration-700"
                  strokeDasharray={`${waterPercent}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-[13px] font-bold">{waterPercent}%</span>
                <span className="text-[9px] text-[#9A9A9A] uppercase">Goal</span>
              </div>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 10. DAILY WORKOUT DUAL-BAR CHART (#25, #26, #47)     */}
        {/* Orange = Total Workouts, Teal = Completed Workouts   */}
        {/* ---------------------------------------------------- */}
        <div
          className={`p-5 rounded-[24px] border shadow-xs ${
            isDarkMode ? 'bg-[#1E293B] border-slate-700/80' : 'bg-white border-[#E5E5E5]'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className={`font-bold text-[15px] ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
                Daily Workout
              </h3>
              <span className="text-[12px] text-slate-400">Total vs Completed sessions</span>
            </div>

            <button
              type="button"
              onClick={() => setIsActivityHistoryOpen(true)}
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:text-black cursor-pointer"
              aria-label="History"
            >
              <History className="w-4 h-4" />
            </button>
          </div>

          {/* Bar Chart Bars (20-11 to 26-11) */}
          <div className="h-36 flex items-end justify-between gap-2 pt-4 pb-2 border-b border-slate-100">
            {[
              { date: '20-11', total: 10, done: 8 },
              { date: '21-11', total: 12, done: 12 },
              { date: '22-11', total: 8, done: 6 },
              { date: '23-11', total: 14, done: 10 },
              { date: '24-11', total: 10, done: 0 },
              { date: '25-11', total: 12, done: 0 },
              { date: '26-11', total: 10, done: 0 },
            ].map((col) => (
              <div key={col.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="w-full flex items-end justify-center gap-1 h-28">
                  {/* Orange Bar (Total) */}
                  <div
                    className="w-2.5 rounded-t-md bg-[#F0A05A] transition-all duration-500"
                    style={{ height: `${(col.total / 15) * 100}%` }}
                    title={`Total: ${col.total}`}
                  />
                  {/* Teal Bar (Completed) */}
                  <div
                    className="w-2.5 rounded-t-md bg-[#5CC8C0] transition-all duration-500"
                    style={{ height: `${(col.done / 15) * 100}%` }}
                    title={`Completed: ${col.done}`}
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-medium">
                  {col.date.slice(0, 2)}
                </span>
              </div>
            ))}
          </div>

          {/* Legend (#25) */}
          <div className="flex items-center justify-center gap-4 mt-3 text-[11px] font-medium">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-[#F0A05A]" />
              <span className="text-slate-500">Total Workouts</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-[#5CC8C0]" />
              <span className="text-slate-500">Completed Workouts</span>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 11. DAILY WEIGHT REPORT LINE CHART (#26, #47)        */}
        {/* ---------------------------------------------------- */}
        <div
          className={`p-5 rounded-[24px] border shadow-xs ${
            isDarkMode ? 'bg-[#1E293B] border-slate-700/80' : 'bg-white border-[#E5E5E5]'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className={`font-bold text-[15px] ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
                Daily Weight Report
              </h3>
              <span className="text-[12px] text-slate-400">
                Target: {athleteProfile.targetWeight} kg • Current: {currentWeight} kg
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsWeightPickerOpen(true)}
                className="px-3 py-1.5 rounded-full bg-[#111111] text-white text-[12px] font-bold hover:bg-black transition-all cursor-pointer"
              >
                Enter Your Weight
              </button>
              <button
                type="button"
                onClick={() => setIsWeightHistoryOpen(true)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:text-black cursor-pointer"
                aria-label="Weight history"
              >
                <History className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* SVG Line Chart Trend (#26) */}
          <div className="h-28 w-full relative flex items-center justify-center">
            <svg viewBox="0 0 320 80" className="w-full h-full overflow-visible">
              {/* Target Baseline */}
              <line x1="0" y1="50" x2="320" y2="50" stroke="#E5E5E5" strokeDasharray="4 4" strokeWidth="1.5" />
              {/* Weight Progression Line */}
              <path
                d="M 10 30 Q 80 35, 140 28 T 240 22 T 310 20"
                fill="none"
                stroke="#ED1C24"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* Nodes */}
              <circle cx="10" cy="30" r="4" fill="#ED1C24" />
              <circle cx="140" cy="28" r="4" fill="#ED1C24" />
              <circle cx="240" cy="22" r="4" fill="#ED1C24" />
              <circle cx="310" cy="20" r="5" fill="#ED1C24" stroke="white" strokeWidth="2" />
            </svg>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium pt-2 border-t border-slate-100">
            <span>Age: {athleteProfile.age} yrs • {athleteProfile.height}cm</span>
            <span className="font-bold text-[#ED1C24]">
              Current: {currentWeight} kg (BMI {recommendedSession.personalization.bmi})
            </span>
            <span>Goal: {athleteProfile.targetWeight} kg</span>
          </div>
          {weightHistory.length > 0 && (
            <div className="text-[10px] text-slate-400 font-medium mt-1.5 text-right">
              Weight log saved on this device
            </div>
          )}
        </div>

        {/* Subtle Free-Tier Ad Placement (hidden for Pro & until VITE_AD_CLIENT_ID is set) */}
        <AdBannerSlot
          placement="home_footer"
          userIsPro={Boolean(user.is_pro)}
          onUpgradeClick={onOpenUpgradeModal}
        />

      </div>

      {/* Notifications Modal */}
      {isNotificationsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setIsNotificationsOpen(false)}
        >
          <div
            className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 pb-7 shadow-2xl border ${
              isDarkMode
                ? 'bg-[#1E293B] border-slate-700 text-slate-100'
                : 'bg-white border-slate-100 text-slate-900'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#ED1C24]" />
                <h2 className="font-extrabold text-base tracking-tight">Notifications</h2>
              </div>
              <div className="flex items-center gap-2">
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearNotifications}
                    className="text-xs font-bold text-[#ED1C24] hover:underline cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsNotificationsOpen(false)}
                  aria-label="Close notifications"
                  className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                    isDarkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {notifications.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 ${
                    isDarkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <BellOff className="w-5 h-5" />
                </div>
                <p className="font-bold text-sm">No notifications</p>
                <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  You&apos;re all caught up.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-2xl border ${
                      isDarkMode ? 'bg-slate-900/60 border-slate-700' : 'bg-slate-50 border-slate-200/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs">{n.title}</span>
                      <span className={`text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        {n.time}
                      </span>
                    </div>
                    <p className={`text-xs mt-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                      {n.body}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Help Modal */}
      {isHelpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setIsHelpOpen(false)}
        >
          <div
            className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 pb-7 shadow-2xl border ${
              isDarkMode ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-slate-100 text-slate-900'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-base tracking-tight">KAI Mastery Help</h2>
              <button
                type="button"
                onClick={() => setIsHelpOpen(false)}
                aria-label="Close help"
                className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                  isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-500'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className={`text-xs leading-relaxed mb-4 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Train one skill progression daily and verify clean reps to unlock the next calisthenics tier (Levels 1–{FREE_MAX_LEVEL} are free; Levels {FREE_MAX_LEVEL + 1}–17 require Pro).
            </p>
            <div className="space-y-2 text-xs">
              <a
                href="mailto:support@kaimastery.com"
                className="block w-full text-center py-2.5 rounded-xl bg-[#111111] text-white font-bold"
              >
                Email support@kaimastery.com
              </a>
              <a
                href="/contact.html"
                className={`block w-full text-center py-2.5 rounded-xl border font-bold ${
                  isDarkMode ? 'border-slate-700 text-slate-200' : 'border-slate-200 text-slate-700'
                }`}
              >
                Contact support
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Water History Modal */}
      {isWaterHistoryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setIsWaterHistoryOpen(false)}
        >
          <div
            className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 pb-7 shadow-2xl border ${
              isDarkMode ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-slate-100 text-slate-900'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-base tracking-tight">Water Intake History</h2>
              <button
                type="button"
                onClick={() => setIsWaterHistoryOpen(false)}
                aria-label="Close water history"
                className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                  isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-500'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {waterLiters > 0 ? (
              <div className={`p-3.5 rounded-2xl border text-xs ${isDarkMode ? 'bg-slate-900/60 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                <div className="font-bold">Today&apos;s Logged Water: {waterLiters} L</div>
                <div className={`mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Daily Goal: 3.0 L ({waterPercent}%) • Saved on this device</div>
              </div>
            ) : (
              <p className={`py-6 text-center text-xs font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                No water logged yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Workout History Modal */}
      {isActivityHistoryOpen && (() => {
        let savedSessions: Array<{ title?: string; date?: string; durationMinutes?: number }> = [];
        try {
          const raw = localStorage.getItem('kai_mastery_workout_history');
          const parsed = raw ? JSON.parse(raw) : [];
          if (Array.isArray(parsed)) savedSessions = parsed;
        } catch {
          savedSessions = [];
        }
        return (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
            onClick={() => setIsActivityHistoryOpen(false)}
          >
            <div
              className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 pb-7 shadow-2xl border ${
                isDarkMode ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-slate-100 text-slate-900'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-extrabold text-base tracking-tight">Workout History</h2>
                <button
                  type="button"
                  onClick={() => setIsActivityHistoryOpen(false)}
                  aria-label="Close workout history"
                  className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                    isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {savedSessions.length === 0 ? (
                <p className={`py-6 text-center text-xs font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  No workouts logged yet.
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {savedSessions.slice(0, 10).map((s, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl border text-xs flex items-center justify-between ${
                        isDarkMode ? 'bg-slate-900/60 border-slate-700' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <span className="font-bold">{s.title || 'Workout Session'}</span>
                      <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>
                        {s.date ? new Date(s.date).toLocaleDateString() : 'Completed'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Weight History Modal */}
      {isWeightHistoryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setIsWeightHistoryOpen(false)}
        >
          <div
            className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 pb-7 shadow-2xl border ${
              isDarkMode ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-slate-100 text-slate-900'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-base tracking-tight">Weight History</h2>
              <button
                type="button"
                onClick={() => setIsWeightHistoryOpen(false)}
                aria-label="Close weight history"
                className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                  isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-500'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {weightHistory.length === 0 ? (
              <p className={`py-6 text-center text-xs font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                No weight entries logged yet.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                <p className={`text-[11px] font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Saved on this device
                </p>
                {[...weightHistory].reverse().map((entry, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl border text-xs flex items-center justify-between ${
                      isDarkMode ? 'bg-slate-900/60 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <span className="font-bold">{entry.weight} kg</span>
                    <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{entry.date}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* All Skill Levels (Stage-Wise Glance View) Modal */}
      {isAllSkillsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setIsAllSkillsOpen(false)}
        >
          <div
            className={`w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border flex flex-col max-h-[86vh] overflow-hidden ${
              isDarkMode ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-slate-100 text-slate-900'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-center justify-between px-5 py-4 border-b shrink-0 ${
                isDarkMode ? 'border-slate-700/80 bg-[#1E293B]' : 'border-slate-100 bg-white'
              }`}
            >
              <div>
                <h2 className="font-extrabold text-base tracking-tight">All Skill Levels</h2>
                <p className={`text-[11px] font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Stage-wise overview • {ALL_24_LEVEL_WORKOUTS.length} levels
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAllSkillsOpen(false)}
                aria-label="Close all skill levels"
                className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                  isDarkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-4 py-4 space-y-6">
              {STAGES.map((stage) => {
                const stageLevels = ALL_24_LEVEL_WORKOUTS.filter(
                  (lvl) => (lvl.stage ?? 1) === stage.id
                );
                return (
                  <section key={stage.id} className="space-y-2.5">
                    <div className="flex items-center justify-between px-1">
                      <div>
                        <h3 className={`text-sm font-extrabold tracking-tight ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
                          Stage {stage.id}: {stage.title}
                        </h3>
                        <p className={`text-[11px] font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          {stage.subtitle}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {stageLevels.length} Levels
                      </span>
                    </div>

                    <div className="space-y-2">
                      {stageLevels.map((lvl) => {
                        const unlocked = isLevelUnlocked(lvl.level, Boolean(user.is_pro));
                        const primaryExId = lvl.primaryPoseId || lvl.exercises[0]?.id;
                        return (
                          <button
                            key={lvl.level}
                            type="button"
                            onClick={() => {
                              setIsAllSkillsOpen(false);
                              if (unlocked) {
                                onGoToWorkouts(lvl.level);
                              } else {
                                onOpenUpgradeModal();
                              }
                            }}
                            className={`w-full flex items-center gap-3.5 p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                              isDarkMode
                                ? 'bg-slate-900/70 border-slate-700/80 hover:border-purple-400'
                                : 'bg-slate-50/70 border-slate-200/80 hover:border-purple-400 hover:bg-white'
                            }`}
                          >
                            {/* Pose image on the left */}
                            <div
                              className={`w-20 h-20 rounded-xl border shrink-0 flex items-center justify-center p-1 overflow-hidden ${
                                isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200/70'
                              }`}
                            >
                              <TalkToFitPoseThumb
                                kaiId={primaryExId}
                                alt={lvl.shortTitle}
                                className="w-full h-full object-contain"
                              />
                            </div>

                            {/* Skill name & details in the middle */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 mb-1">
                                <span
                                  className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                    isDarkMode ? 'bg-slate-800 text-slate-200' : 'bg-slate-200/70 text-slate-800'
                                  }`}
                                >
                                  Level {lvl.level}
                                </span>
                                {!unlocked && (
                                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 inline-flex items-center gap-0.5">
                                    <Lock className="w-2.5 h-2.5" />
                                    <span>PRO</span>
                                  </span>
                                )}
                              </div>
                              <div className={`text-[14px] font-bold leading-snug truncate ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
                                {lvl.shortTitle}
                              </div>
                              <div className={`text-[11px] font-medium truncate mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                {lvl.lowerBodyFocus || lvl.tier}
                              </div>
                            </div>

                            {/* Action chevron */}
                            <div className={`shrink-0 pr-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-400'}`}>
                              {unlocked ? <ChevronRight className="w-4 h-4" /> : <Lock className="w-4 h-4 text-amber-500" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Restore Lost Streak Modal (Free Tier Only; Pro auto-protects without ads) */}
      {!hasPro && isStreakLostModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="restore-streak-title"
        >
          <div
            className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl border text-center ${
              isDarkMode ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-slate-100 text-slate-900'
            }`}
          >
            <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center">
              <Flame className="w-7 h-7 text-[#ED1C24] fill-[#ED1C24]" />
            </div>
            <h2 id="restore-streak-title" className="text-lg font-extrabold tracking-tight">
              Your {lostStreakCount}-Day Streak Was Paused
            </h2>
            <p className={`text-xs mt-1.5 leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              You missed a day of training. Watch a short video ad to restore your{' '}
              <span className="font-bold">{lostStreakCount}d</span> streak right now.
            </p>
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                disabled={isRestoringStreak}
                onClick={handleRestoreStreakWithAd}
                className="w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-black" />
                <span>{isRestoringStreak ? 'Playing Video...' : 'Watch Video to Restore Streak'}</span>
              </button>
              <button
                type="button"
                disabled={isRestoringStreak}
                onClick={handleDismissLostStreak}
                className={`w-full py-2.5 rounded-2xl text-xs font-bold cursor-pointer transition-colors ${
                  isDarkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Start Fresh ({user.streak_days || 1}d)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Weight Logger WheelPickerModal */}
      <WheelPickerModal
        isOpen={isWeightPickerOpen}
        onClose={() => setIsWeightPickerOpen(false)}
        title="Log your weight"
        unitType="weight"
        currentValue={currentWeight}
        onSelect={(val, unit) => {
          const kgVal = unit === 'lbs' ? Number((val / 2.20462).toFixed(1)) : val;
          const nextEntry = { date: new Date().toISOString().slice(0, 10), weight: kgVal };
          setWeightHistory((prev) => {
            const updated = [...prev, nextEntry];
            try {
              localStorage.setItem('kai_mastery_weight_history', JSON.stringify(updated));
              const rawProfile = localStorage.getItem('kai_user_profile');
              const profile = rawProfile ? JSON.parse(rawProfile) : {};
              localStorage.setItem('kai_user_profile', JSON.stringify({ ...profile, weight: kgVal }));
            } catch {
              // ignore storage errors
            }
            return updated;
          });
        }}
      />

    </div>
  );
};
