import React, { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Droplets, History, X } from 'lucide-react';
import type { User } from '../types';
import { WheelPickerModal } from './FactionModals';
import { audioEngine } from '../lib/audioEngine';
import {
  buildPersonalizedLevelWorkout,
  loadAthleteProfile,
  mapSkillToRecommendedLevel,
} from '../lib/personalizedWorkoutEngine';

interface WorkoutHistoryEntry {
  id?: string | number;
  level?: number;
  title?: string;
  template_name?: string;
  date?: string;
  completed_at?: string;
  created_at?: string;
  durationMinutes?: number;
  duration_seconds?: number;
  setsCompleted?: number;
  sets_completed?: number;
}

interface FactionActivityViewProps {
  user: User;
  profileVersion?: number;
  workoutHistory?: WorkoutHistoryEntry[];
  onBack?: () => void;
}

export const FactionActivityView: React.FC<FactionActivityViewProps> = ({
  user,
  profileVersion = 0,
  workoutHistory: externalHistory = [],
  onBack,
}) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('kai_theme') === 'dark' || document.documentElement.classList.contains('dark');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncTheme = () => {
      try {
        setIsDarkMode(
          localStorage.getItem('kai_theme') === 'dark' || document.documentElement.classList.contains('dark')
        );
      } catch {
        // ignore
      }
    };
    window.addEventListener('storage', syncTheme);
    return () => window.removeEventListener('storage', syncTheme);
  }, []);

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

  const currentWeight =
    weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weight : athleteProfile.weight;

  const [isWaterHistoryOpen, setIsWaterHistoryOpen] = useState(false);
  const [isActivityHistoryOpen, setIsActivityHistoryOpen] = useState(false);
  const [isWeightPickerOpen, setIsWeightPickerOpen] = useState(false);
  const [isWeightHistoryOpen, setIsWeightHistoryOpen] = useState(false);

  const handleAddWater = (liters: number) => {
    audioEngine.playTone(480, 0.08, 'sine');
    setWaterLiters((prev) => {
      const next = Math.min(5, Number((prev + liters).toFixed(2)));
      try {
        localStorage.setItem(
          'kai_mastery_hydration_data',
          JSON.stringify({
            currentMl: Math.round(next * 1000),
            goalMl: 3000,
            updatedAt: new Date().toISOString(),
          })
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const waterPercent = Math.min(100, Math.round((waterLiters / 3) * 100));

  const allWorkoutSessions = useMemo(() => {
    let localSessions: WorkoutHistoryEntry[] = [];
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('kai_mastery_workout_history');
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) localSessions = parsed;
      } catch {
        localSessions = [];
      }
    }
    const merged = [...localSessions, ...externalHistory].map((item, idx) => {
      const isoDate = item.date || item.completed_at || item.created_at || new Date().toISOString();
      const title = item.title || item.template_name || (item.level ? `Level ${item.level} Workout` : 'Workout Session');
      const durationMin =
        item.durationMinutes ?? (item.duration_seconds ? Math.max(1, Math.round(item.duration_seconds / 60)) : undefined);
      const sets = item.setsCompleted ?? item.sets_completed;
      return {
        key: String(item.id || `${isoDate}-${title}-${idx}`),
        title,
        isoDate,
        dayKey: isoDate.slice(0, 10),
        durationMin,
        sets,
      };
    });
    const seen = new Set<string>();
    return merged
      .filter((s) => {
        const dedupKey = `${s.isoDate.slice(0, 16)}-${s.title}`;
        if (seen.has(dedupKey)) return false;
        seen.add(dedupKey);
        return true;
      })
      .sort((a, b) => Date.parse(b.isoDate) - Date.parse(a.isoDate));
  }, [externalHistory]);

  const last7DaysBars = useMemo(() => {
    const countsByDay = new Map<string, number>();
    for (const s of allWorkoutSessions) {
      countsByDay.set(s.dayKey, (countsByDay.get(s.dayKey) || 0) + 1);
    }
    const bars: Array<{ dayKey: string; label: string; target: number; done: number }> = [];
    const now = new Date();
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now.getTime() - offset * 86_400_000);
      const key = d.toISOString().slice(0, 10);
      bars.push({
        dayKey: key,
        label: String(d.getDate()),
        target: 1,
        done: countsByDay.get(key) || 0,
      });
    }
    return bars;
  }, [allWorkoutSessions]);

  const maxBarVal = Math.max(2, ...last7DaysBars.map((b) => Math.max(b.target, b.done)));

  return (
    <div
      className={`min-h-screen w-full max-w-md mx-auto pb-8 font-sans transition-colors ${
        isDarkMode ? 'bg-[#0B0F19] text-slate-100' : 'bg-[#FFFFFF] text-[#111111]'
      }`}
    >
      {/* Top Header */}
      <header
        className={`sticky top-0 z-30 backdrop-blur-md px-4 pt-5 pb-3 border-b flex items-center gap-3 ${
          isDarkMode ? 'bg-[#0B0F19]/95 border-slate-800' : 'bg-white/95 border-slate-200/80'
        }`}
      >
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Home"
            className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer border transition-colors ${
              isDarkMode
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <div>
          <h1 className={`text-[20px] font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
            Activity &amp; Hydration
          </h1>
          <p className={`text-[12px] font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Daily water intake, workout sessions &amp; weight report
          </p>
        </div>
      </header>

      <div className="px-4 pt-4 space-y-5">
        {/* Water Intake Card */}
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

          <div className="flex items-center justify-between">
            <div>
              <div className="text-[28px] font-bold tracking-tight">
                {waterLiters} <span className="text-sm font-normal text-slate-400">Liters</span>
              </div>
              <div className="text-[12px] text-slate-400 mt-0.5">Daily Goal: 3.0 Liters</div>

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
                <div className="text-[10px] text-slate-400 font-medium mt-1.5">Saved on this device</div>
              )}
            </div>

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

        {/* Daily Workout Dual-Bar Chart */}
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

          <div className="h-36 flex items-end justify-between gap-2 pt-4 pb-2 border-b border-slate-100">
            {last7DaysBars.map((col) => (
              <div key={col.dayKey} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="w-full flex items-end justify-center gap-1 h-28">
                  <div
                    className="w-2.5 rounded-t-md bg-[#F0A05A] transition-all duration-500"
                    style={{ height: `${(col.target / maxBarVal) * 100}%` }}
                    title={`Daily Goal: ${col.target}`}
                  />
                  <div
                    className="w-2.5 rounded-t-md bg-[#5CC8C0] transition-all duration-500"
                    style={{ height: `${(col.done / maxBarVal) * 100}%` }}
                    title={`Completed: ${col.done}`}
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-medium">{col.label}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 mt-3 text-[11px] font-medium">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-[#F0A05A]" />
              <span className="text-slate-500">Daily Goal</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-[#5CC8C0]" />
              <span className="text-slate-500">Completed ({allWorkoutSessions.length})</span>
            </div>
          </div>
        </div>

        {/* Full Workout History Log (Every Day, Every Session) */}
        <div
          className={`p-5 rounded-[24px] border shadow-xs ${
            isDarkMode ? 'bg-[#1E293B] border-slate-700/80' : 'bg-white border-[#E5E5E5]'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className={`font-bold text-[15px] ${isDarkMode ? 'text-white' : 'text-[#111111]'}`}>
                Workout History
              </h3>
              <span className="text-[12px] text-slate-400">
                Every completed session • {allWorkoutSessions.length} total
              </span>
            </div>
          </div>

          {allWorkoutSessions.length === 0 ? (
            <p className={`py-5 text-center text-xs font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              No workouts logged yet. Complete a workout to record it here.
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
              {allWorkoutSessions.map((session) => {
                const dt = new Date(session.isoDate);
                const dateLabel = Number.isNaN(dt.getTime())
                  ? session.dayKey
                  : dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                const timeLabel = Number.isNaN(dt.getTime())
                  ? ''
                  : dt.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
                return (
                  <div
                    key={session.key}
                    className={`p-3 rounded-2xl border text-xs flex items-center justify-between gap-2 ${
                      isDarkMode ? 'bg-slate-900/60 border-slate-700' : 'bg-slate-50 border-slate-200/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold truncate">{session.title}</div>
                      <div className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        {dateLabel}
                        {timeLabel ? ` • ${timeLabel}` : ''}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 text-[10px] font-bold">
                        {session.sets ? `${session.sets} sets` : 'Completed'}
                      </span>
                      {session.durationMin && (
                        <div className={`text-[10px] mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          {session.durationMin} min
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Daily Weight Report Line Chart */}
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

          <div className="h-28 w-full relative flex items-center justify-center">
            <svg viewBox="0 0 320 80" className="w-full h-full overflow-visible">
              <line x1="0" y1="50" x2="320" y2="50" stroke="#E5E5E5" strokeDasharray="4 4" strokeWidth="1.5" />
              <path
                d="M 10 30 Q 80 35, 140 28 T 240 22 T 310 20"
                fill="none"
                stroke="#ED1C24"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="10" cy="30" r="4" fill="#ED1C24" />
              <circle cx="140" cy="28" r="4" fill="#ED1C24" />
              <circle cx="240" cy="22" r="4" fill="#ED1C24" />
              <circle cx="310" cy="20" r="5" fill="#ED1C24" stroke="white" strokeWidth="2" />
            </svg>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium pt-2 border-t border-slate-100">
            <span>
              Age: {athleteProfile.age} yrs • {athleteProfile.height}cm
            </span>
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
      </div>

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
              <div
                className={`p-3.5 rounded-2xl border text-xs ${
                  isDarkMode ? 'bg-slate-900/60 border-slate-700' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="font-bold">Today&apos;s Logged Water: {waterLiters} L</div>
                <div className={`mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Daily Goal: 3.0 L ({waterPercent}%) • Saved on this device
                </div>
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
      {isActivityHistoryOpen &&
        (() => {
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
                  <p
                    className={`py-6 text-center text-xs font-medium ${
                      isDarkMode ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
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
