import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import type { User, SkillLadderItem, SkillComboTrack } from '../types';
import { Flame, LogOut, Database, Activity, Compass, Dumbbell, Trophy, Settings, ShieldCheck, Sparkles, Award, Droplets, Utensils, Zap, Crown, Camera } from 'lucide-react';
import { getKaiLine } from '../content';
import skillLadderData from '../content/skill_ladder.json';
import { KaiSenseiCard } from './kai/KaiSenseiCard';
import { calculateAthleteXp } from '../content/hunterRank';
import { audioEngine } from '../lib/audioEngine';
import {
  logWorkoutApi,
  getWorkoutHistoryApi,
  calibrateLadderApi,
  verifyMasteryApi,
  resetDiagnosticApi
} from '../api';

// React Lazy Loading for performance & fast code splitting
const DiagnosticQuestionnaire = lazy(() =>
  import('./kai/DiagnosticQuestionnaire').then((m) => ({ default: m.DiagnosticQuestionnaire }))
);
const ScientificSkillLadderView = lazy(() =>
  import('./kai/ScientificSkillLadderView').then((m) => ({ default: m.ScientificSkillLadderView }))
);
const ActiveWorkoutScreen = lazy(() =>
  import('./kai/ActiveWorkoutScreen').then((m) => ({ default: m.ActiveWorkoutScreen }))
);
const OverloadAdaptationCard = lazy(() =>
  import('./kai/OverloadAdaptationCard').then((m) => ({ default: m.OverloadAdaptationCard }))
);
const TrainingSettingsModal = lazy(() =>
  import('./kai/TrainingSettingsModal').then((m) => ({ default: m.TrainingSettingsModal }))
);
const HydrationTracker = lazy(() =>
  import('./kai/HydrationTracker').then((m) => ({ default: m.HydrationTracker }))
);
const NutritionMacroCalculator = lazy(() =>
  import('./kai/NutritionMacroCalculator').then((m) => ({ default: m.NutritionMacroCalculator }))
);
const DailyNutritionScanner = lazy(() =>
  import('./kai/DailyNutritionScanner').then((m) => ({ default: m.DailyNutritionScanner }))
);
const DailyHunterQuests = lazy(() =>
  import('./kai/DailyHunterQuests').then((m) => ({ default: m.DailyHunterQuests }))
);
const HunterStatusSheet = lazy(() =>
  import('./kai/HunterStatusSheet').then((m) => ({ default: m.HunterStatusSheet }))
);
const ConsistencyHeatmap = lazy(() =>
  import('./kai/ConsistencyHeatmap').then((m) => ({ default: m.ConsistencyHeatmap }))
);
const BiomechanicsMuscleLab = lazy(() =>
  import('./kai/BiomechanicsMuscleLab').then((m) => ({ default: m.BiomechanicsMuscleLab }))
);
const HunterComboTrackView = lazy(() =>
  import('./kai/HunterComboTrackView').then((m) => ({ default: m.HunterComboTrackView }))
);
import { HunterAwakeningModal } from './kai/HunterAwakeningModal';
import { HunterProPassModal } from './kai/HunterProPassModal';
import { isUserPro } from '../lib/paymentConfig';
import { InstallPwaBanner } from './kai/InstallPwaBanner';
import { BodyScanAssessmentModal } from './kai/BodyScanAssessmentModal';

function ComponentFallback({ text }: { text: string }) {
  return (
    <div className="p-8 bg-white rounded-3xl border border-purple-100/80 shadow-sm flex flex-col items-center justify-center gap-2">
      <div className="w-8 h-8 rounded-full border-3 border-purple-200 border-t-[#7C3AED] animate-spin" />
      <span className="text-xs font-bold text-slate-500">{text}</span>
    </div>
  );
}

interface DashboardScreenProps {
  user: User;
  onLogout: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ user: initialUser, onLogout }) => {
  const [user, setUser] = useState<User>(initialUser);
  const [activeTab, setActiveTab] = useState<'today' | 'ladder' | 'nutrition' | 'hydration' | 'exercises' | 'history'>('today');
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [isProUser, setIsProUser] = useState(() => isUserPro());
  const [activeWorkoutPlan, setActiveWorkoutPlan] = useState<any>(null);
  const [guidePhase, setGuidePhase] = useState<'foundation' | 'peak'>('foundation');
  const [ladderSubView, setLadderSubView] = useState<'ladder' | 'combos'>('ladder');
  const [nutritionSubView, setNutritionSubView] = useState<'scanner' | 'calculator'>('scanner');
  const [isBodyScanOpen, setIsBodyScanOpen] = useState(false);
  
  const token = localStorage.getItem('kai_auth_token') || '';

  // Parse mastered skills
  let masteredSkillIds: string[] = [];
  try {
    masteredSkillIds = Array.isArray(user.mastered_skills)
      ? user.mastered_skills
      : JSON.parse(user.mastered_skills || '[]');
  } catch (_) {
    masteredSkillIds = [];
  }

  const activeSkillId = user.active_skill_id || 'push_up';
  const ladder = skillLadderData as SkillLadderItem[];
  const activeSkill = ladder.find((s) => s.id === activeSkillId) || ladder[0];

  const [history, setHistory] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalSessions: 0, totalSets: 0 });
  const [awakeningData, setAwakeningData] = useState<{ level: number; skillName?: string } | null>(null);

  const { totalXp, currentRank, progressPercent } = useMemo(() => {
    return calculateAthleteXp(stats.totalSessions, masteredSkillIds.length, user.streak_days || 1);
  }, [stats.totalSessions, masteredSkillIds.length, user.streak_days]);

  const refreshHistory = () => {
    if (token) {
      getWorkoutHistoryApi(token)
        .then((data) => {
          setHistory(data.history || []);
          setStats(data.stats || { totalSessions: 0, totalSets: 0 });
        })
        .catch(() => {});
    }
  };

  useEffect(() => {
    refreshHistory();
  }, [token]);

  // Handle Diagnostic Completion
  const handleDiagnosticComplete = async (focusSkillId: string, masteredIds: string[]) => {
    try {
      if (token) {
        const res = await calibrateLadderApi(token, {
          activeSkillId: focusSkillId,
          masteredSkills: masteredIds
        });
        setUser(res.user);
      }
    } catch (err: any) {
      console.error('Diagnostic save error:', err);
      setUser((prev) => ({
        ...prev,
        active_skill_id: focusSkillId,
        mastered_skills: masteredIds,
        diagnostic_completed: 1
      }));
    }
  };

  // Handle Mastery Verification (Unlocking next skill)
  const handleVerifyMastery = async (currentSkillId: string, nextSkillId?: string) => {
    try {
      if (token) {
        const res = await verifyMasteryApi(token, { currentSkillId, nextSkillId });
        setUser(res.user);
      }
      const targetId = nextSkillId || currentSkillId;
      const targetSkill = ladder.find((s) => s.id === targetId);
      if (targetSkill) {
        setAwakeningData({
          level: targetSkill.level,
          skillName: targetSkill.name
        });
      }
    } catch (err: any) {
      console.error('Verify error:', err);
    }
  };

  // Handle Retaking Diagnostic
  const handleRetakeDiagnostic = async () => {
    try {
      if (token) {
        const res = await resetDiagnosticApi(token);
        setUser(res.user);
      }
    } catch (_) {
      setUser((prev) => ({ ...prev, diagnostic_completed: 0 }));
    }
  };

  const handleFinishWorkout = async (summary: {
    durationSeconds: number;
    setsCompleted: number;
    discomfortFlag: boolean;
  }) => {
    setIsWorkoutActive(false);

    try {
      if (token) {
        const res = await logWorkoutApi(token, {
          skillId: activeSkill.id,
          stageId: `level_${activeSkill.level}`,
          templateName: activeSkill.workoutGuide.session.title,
          durationSeconds: summary.durationSeconds,
          setsCompleted: summary.setsCompleted,
          discomfortFlag: summary.discomfortFlag
        });

        if (res.user) {
          setUser(res.user);
        }
        refreshHistory();
        alert(`Session complete! Saved to local SQLite database (Streak now: ${res.user?.streak_days} days).`);
      }
    } catch {
      alert('Session finished locally.');
    }
  };

  // IF DIAGNOSTIC IS NOT YET COMPLETED, DISPLAY THE SCIENTIFIC DIAGNOSTIC FIRST!
  const isDiagnosticDone = Number(user.diagnostic_completed) === 1 && Boolean(user.active_skill_id);
  if (!isDiagnosticDone) {
    return (
      <Suspense fallback={<ComponentFallback text="Loading Diagnostic..." />}>
        <DiagnosticQuestionnaire
          onComplete={handleDiagnosticComplete}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-[440px] sm:max-w-[460px] pb-24">
        
        {/* PWA Mobile Add-to-Home-Screen Install Banner */}
        <InstallPwaBanner />

        {/* Top Header */}
        <div className="flex items-center justify-between py-4 px-1">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center font-bold text-[#7C3AED] text-base shadow-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-slate-500">Active Skill</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 uppercase tracking-wider">
                  Level {activeSkill.level}: {activeSkill.name}
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight mt-0.5">
                {user.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isProUser ? (
              <button
                onClick={() => setIsPaywallOpen(true)}
                title="Pro Pass Active"
                className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 font-bold text-[10px] uppercase tracking-wider shadow-sm flex items-center gap-1 cursor-pointer hover:bg-amber-100 transition-all"
              >
                <Crown className="w-3.5 h-3.5 fill-current" />
                <span>PRO</span>
              </button>
            ) : (
              <button
                onClick={() => setIsPaywallOpen(true)}
                title="Unlock Pro Membership"
                className="px-2.5 py-1.5 rounded-lg bg-purple-50 border border-purple-200 text-[#7C3AED] font-bold text-[10px] uppercase tracking-wider shadow-sm flex items-center gap-1 hover:bg-purple-100 transition-all cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 fill-current text-[#7C3AED]" />
                <span>PRO</span>
              </button>
            )}
            <button
              onClick={() => setIsSettingsOpen(true)}
              title="Training & Equipment Settings"
              className="w-9 h-9 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-[#7C3AED] transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={onLogout}
              title="Log Out"
              className="w-9 h-9 rounded-lg bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-rose-600 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Rank & System XP Bar */}
        <div className="mb-3.5 px-3.5 py-2.5 rounded-xl bg-slate-50 text-slate-900 shadow-sm border border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-[#7C3AED] border border-purple-200">
              RANK {currentRank.rank}
            </span>
            <div>
              <span className="text-xs font-bold text-slate-900 block leading-tight">
                {currentRank.title}
              </span>
              <span className="text-[10px] text-slate-500 font-medium block mt-0.5">
                {totalXp.toLocaleString()} XP • {progressPercent}% to Next Rank
              </span>
            </div>
          </div>

          <div className="w-24 sm:w-28 flex flex-col items-end gap-1">
            <span className="text-[9px] font-mono font-bold text-purple-700">
              {progressPercent}%
            </span>
            <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-[#7C3AED] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Dynamic Coach Guidance Card */}
        <KaiSenseiCard
          quote={getKaiLine('welcome', 0)}
          subtext={`Focusing strictly on Level ${activeSkill.level}: ${activeSkill.name}. Next skills remain locked until mastery.`}
        />

        {/* Tab Switcher Pills (Segmented Control) */}
        <div className="p-1 bg-slate-100 rounded-xl flex items-center mb-4 border border-slate-200 overflow-x-auto gap-1">
          <button
            onClick={() => setActiveTab('today')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer truncate ${
              activeTab === 'today' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Today</span>
          </button>
          <button
            onClick={() => setActiveTab('ladder')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer truncate ${
              activeTab === 'ladder' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5 flex-shrink-0" />
            <span>Ladder</span>
          </button>
          <button
            onClick={() => setActiveTab('nutrition')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer truncate ${
              activeTab === 'nutrition' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Utensils className="w-3.5 h-3.5 flex-shrink-0 text-[#7C3AED]" />
            <span>Diet</span>
          </button>
          <button
            onClick={() => setActiveTab('hydration')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer truncate ${
              activeTab === 'hydration' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Droplets className="w-3.5 h-3.5 flex-shrink-0 text-sky-600" />
            <span>Water</span>
          </button>
          <button
            onClick={() => setActiveTab('exercises')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer truncate ${
              activeTab === 'exercises' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5 flex-shrink-0 text-amber-600" />
            <span>Form Lab</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer truncate ${
              activeTab === 'history' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 flex-shrink-0" />
            <span>History</span>
          </button>
        </div>

        {/* TAB 1: TODAY'S WORKOUT & STATS */}
        {activeTab === 'today' && (
          <div className="space-y-4">
            {/* Streak & Consistency Card */}
            <div className="relative overflow-hidden rounded-xl bg-[#6D28D9] p-4 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-1 text-purple-200 text-xs font-semibold uppercase tracking-wider">
                    <Flame className="w-4 h-4 text-amber-300 fill-amber-300" />
                    <span>Consistency Streak</span>
                  </div>
                  <div className="text-2xl font-bold tracking-tight">
                    {user.streak_days || 1} <span className="text-sm font-medium text-purple-200">Days Active</span>
                  </div>
                  <p className="text-xs text-purple-200 mt-0.5">
                    {masteredSkillIds.length} Skills Mastered • {stats.totalSessions} Sessions Logged.
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
                  <Flame className="w-6 h-6 text-amber-300 fill-amber-300" />
                </div>
              </div>
            </div>

            {/* Daily Quests */}
            <Suspense fallback={null}>
              <DailyHunterQuests
                workoutsLoggedToday={stats.totalSessions > 0 ? 1 : 0}
              />
            </Suspense>

            {/* Progressive Overload Adaptation Proposal */}
            <Suspense fallback={null}>
              <OverloadAdaptationCard
                totalSessions={stats.totalSessions}
                currentSkillName={activeSkill.name}
              />
            </Suspense>

            {/* AI Kinetic Body Scan Card */}
            <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-slate-900 shadow-sm flex items-center justify-between">
              <div className="space-y-1 pr-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C3AED] flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#7C3AED]" />
                  Kinetic Prescription
                </span>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  AI Body Scan & Bio-Metrics
                </h3>
                <p className="text-[11px] text-slate-600 leading-tight">
                  Calibrate calories, protein, hydration & daily steps from your height & weight.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBodyScanOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] active:scale-95 text-white text-xs font-semibold shadow-sm cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <Camera className="w-4 h-4" />
                <span>Body Scan</span>
              </button>
            </div>

            {/* Daily Tendon Hydration Tracker Card */}
            <Suspense fallback={null}>
              <HydrationTracker isCompact />
            </Suspense>

            {/* Daily Calisthenics Macro & Energy Card */}
            <Suspense fallback={null}>
              <NutritionMacroCalculator isCompact />
            </Suspense>

            {/* Target Skill Overview Card - Foundation First */}
            <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-amber-600" />
                      Phase 1: Foundation First
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">
                    Level {activeSkill.level}: {activeSkill.name}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-purple-50 text-[#7C3AED] border border-purple-200 text-xs font-bold">
                  Target: {activeSkill.masteryThreshold}
                </span>
              </div>

              {/* Coach's Biomechanics Rationale */}
              <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/80 mb-3 text-left space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  Coach Biomechanics Rule:
                </span>
                <p className="text-xs text-slate-700 font-normal leading-relaxed">
                  {activeSkill.workoutGuide.foundation.whyFoundationFirst}
                </p>
              </div>

              {/* Prerequisites Checklist */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 mb-4 text-left">
                <span className="text-xs font-bold text-slate-800 block mb-1.5">
                  Prerequisites to Build First:
                </span>
                <div className="space-y-1.5">
                  {activeSkill.workoutGuide.foundation.prerequisites.map((prereq, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                      <span className="w-4 h-4 rounded-full bg-[#7C3AED] text-white text-[9px] font-bold flex items-center justify-center flex-shrink-0">
                        ✓
                      </span>
                      <span>{prereq}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Launch Foundation Workout Button */}
              <button
                onClick={() => {
                  setActiveWorkoutPlan({
                    title: activeSkill.workoutGuide.foundation.session.title,
                    phaseName: `Level ${activeSkill.level} Foundation`,
                    estimatedMinutes: activeSkill.workoutGuide.foundation.session.estimatedMinutes,
                    exercises: activeSkill.workoutGuide.foundation.session.exercises
                  });
                  setIsWorkoutActive(true);
                }}
                className="w-full py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Dumbbell className="w-4 h-4 fill-white" />
                <span>Launch Foundation Workout ({activeSkill.name})</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: SCIENTIFIC SKILL LADDER & SPECIALIZED COMBOS */}
        {activeTab === 'ladder' && (
          <div className="space-y-3">
            {/* Sub-View Switcher Pills */}
            <div className="p-1 bg-slate-100 rounded-xl flex items-center border border-slate-200">
              <button
                onClick={() => setLadderSubView('ladder')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  ladderSubView === 'ladder'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Single Skill Ladder</span>
              </button>
              <button
                onClick={() => setLadderSubView('combos')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  ladderSubView === 'combos'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-600" />
                <span>Multi-Skill Combos</span>
              </button>
            </div>

            {ladderSubView === 'ladder' ? (
              <Suspense fallback={<ComponentFallback text="Loading Scientific Skill Ladder..." />}>
                <ScientificSkillLadderView
                  activeSkillId={activeSkill.id}
                  masteredSkillIds={masteredSkillIds}
                  onStartSkillWorkout={(skill) => {
                    setActiveWorkoutPlan({
                      title: skill.workoutGuide.foundation.session.title,
                      phaseName: `Level ${skill.level} Foundation`,
                      estimatedMinutes: skill.workoutGuide.foundation.session.estimatedMinutes,
                      exercises: skill.workoutGuide.foundation.session.exercises
                    });
                    setIsWorkoutActive(true);
                  }}
                  onVerifyMastery={handleVerifyMastery}
                  onRetakeDiagnostic={handleRetakeDiagnostic}
                />
              </Suspense>
            ) : (
              <Suspense fallback={<ComponentFallback text="Calibrating Multi-Skill Tracks..." />}>
                <HunterComboTrackView
                  currentTier={`Rank ${currentRank.rank}`}
                  onLaunchComboWorkout={(combo: SkillComboTrack) => {
                    const combinedExercises = [
                      ...combo.workout.phase1_jointPrep.map((ex) => ({
                        name: ex.name,
                        sets: ex.sets,
                        dose: ex.dose,
                        rest: ex.rest,
                        cue: ex.cue
                      })),
                      ...combo.workout.phase2_skillAndStrength.map((ex) => ({
                        name: ex.name,
                        sets: ex.sets,
                        dose: ex.dose,
                        rest: ex.rest,
                        cue: ex.cue
                      })),
                      ...combo.workout.phase3_coreArmor.map((ex) => ({
                        name: ex.name,
                        sets: ex.sets,
                        dose: ex.dose,
                        rest: ex.rest,
                        cue: ex.cue
                      }))
                    ];

                    setActiveWorkoutPlan({
                      title: combo.title,
                      phaseName: `${combo.tier} Specialized Combo`,
                      estimatedMinutes: 30,
                      exercises: combinedExercises
                    });
                    setIsWorkoutActive(true);
                  }}
                />
              </Suspense>
            )}
          </div>
        )}

        {/* TAB: PERSONALIZED NUTRITION, CALORIE SCANNER & MACROS */}
        {activeTab === 'nutrition' && (
          <div className="space-y-3">
            {/* AI Body Scan Banner CTA */}
            <div className="p-4 rounded-xl bg-purple-50 text-slate-900 border border-purple-200 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C3AED] flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#7C3AED]" />
                  Kinetic Assessment
                </span>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  AI Body Scan & Bio-Metrics
                </h3>
                <p className="text-[11px] text-slate-600 leading-tight">
                  Calibrate calories, protein, hydration & daily steps from your height & weight.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBodyScanOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer shrink-0 ml-3 flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Body Scan</span>
              </button>
            </div>

            {/* Sub-View Switcher Pills */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 shadow-sm">
              <button
                onClick={() => setNutritionSubView('scanner')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  nutritionSubView === 'scanner'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>Food Scanner & Swaps</span>
              </button>
              <button
                onClick={() => setNutritionSubView('calculator')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  nutritionSubView === 'calculator'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Macro Calculator</span>
              </button>
            </div>

            {nutritionSubView === 'scanner' ? (
              <Suspense fallback={<ComponentFallback text="Loading Food & Nutrition Scanner..." />}>
                <DailyNutritionScanner />
              </Suspense>
            ) : (
              <Suspense fallback={<ComponentFallback text="Calibrating Athlete Macros & Diet..." />}>
                <NutritionMacroCalculator />
              </Suspense>
            )}
          </div>
        )}

        {/* TAB: TENDON HYDRATION & WATER TRACKER */}
        {activeTab === 'hydration' && (
          <Suspense fallback={<ComponentFallback text="Loading Tendon Hydration Engine..." />}>
            <HydrationTracker />
          </Suspense>
        )}

        {/* TAB 3: FITONOMY-GRADE FORM & MUSCLE LAB + SCIENTIFIC WORKOUT GUIDE */}
        {activeTab === 'exercises' && (
          <div className="space-y-4">
            <Suspense fallback={<ComponentFallback text="Loading Biomechanics & Muscle Lab..." />}>
              <BiomechanicsMuscleLab
                initialExerciseId={activeSkill.id}
                onLaunchWorkout={(_name) => {
                  setActiveWorkoutPlan(activeSkill.workoutGuide.session);
                  setIsWorkoutActive(true);
                }}
                onTestBenchmark={() => {
                  setActiveTab('ladder');
                }}
              />
            </Suspense>

            <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
              {/* Guide Phase Switcher */}
              <div className="p-1 bg-slate-100 rounded-xl flex items-center border border-slate-200">
                <button
                  onClick={() => setGuidePhase('foundation')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    guidePhase === 'foundation'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                  <span>1. Foundation Phase</span>
                </button>
                <button
                  onClick={() => setGuidePhase('peak')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    guidePhase === 'peak'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Award className="w-3.5 h-3.5 text-[#7C3AED]" />
                  <span>2. Peak Progression</span>
                </button>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C3AED]">
                  Level {activeSkill.level} • {guidePhase === 'foundation' ? 'Prerequisites & Tendon Conditioning' : 'Peak Skill Progression'}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {guidePhase === 'foundation' ? activeSkill.workoutGuide.foundation.session.title : activeSkill.workoutGuide.session.title}
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  {activeSkill.workoutGuide.tagline}
                </p>
              </div>

              {/* Why Foundation First Box (if in Foundation) */}
              {guidePhase === 'foundation' && (
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    Why Foundation First:
                  </span>
                  <p className="text-xs text-slate-700 font-normal leading-relaxed">
                    {activeSkill.workoutGuide.foundation.whyFoundationFirst}
                  </p>
                </div>
              )}

              {/* Session Exercises */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-slate-800 block">
                  {guidePhase === 'foundation' ? 'Foundation Drills:' : 'Peak Working Sets:'}
                </span>
                {(guidePhase === 'foundation'
                  ? activeSkill.workoutGuide.foundation.session.exercises
                  : activeSkill.workoutGuide.session.exercises
                ).map((ex, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-slate-900 block">
                        {i + 1}. {ex.name}
                      </span>
                      <p className="text-[11px] text-slate-500 font-normal">
                        {ex.cue}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0 ml-3">
                      <span className="text-xs font-bold text-[#7C3AED] block">{ex.sets} sets</span>
                      <span className="text-[10px] font-medium text-slate-400">{ex.dose}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Progression Steps Breakdown (if in Peak mode) */}
              {guidePhase === 'peak' && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-800 block mb-2">
                    Step-by-Step Skill Progression:
                  </span>
                  <div className="space-y-1.5">
                    {activeSkill.workoutGuide.progressionSteps.map((step, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                        <span className="w-5 h-5 rounded-md bg-purple-50 text-[#7C3AED] text-[10px] font-bold flex items-center justify-center flex-shrink-0 border border-purple-200">
                          {step.step}
                        </span>
                        <span>{step.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: STATUS WINDOW, CONSISTENCY MATRIX & LOGS */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <Suspense fallback={<ComponentFallback text="Calibrating Status Window..." />}>
              <HunterStatusSheet
                user={user}
                totalSessions={stats.totalSessions}
                masteredCount={masteredSkillIds.length}
              />
            </Suspense>

            {/* Consistency Matrix Heatmap */}
            <Suspense fallback={null}>
              <ConsistencyHeatmap
                history={history}
                streakDays={user.streak_days || 1}
              />
            </Suspense>

            <div className="px-2 pt-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED]">
                Progress Evidence
              </span>
              <h3 className="text-base font-bold text-slate-900">
                Workout Session Logs ({history.length})
              </h3>
            </div>

            {history.length === 0 ? (
              <div className="bg-white rounded-xl p-6 text-center text-slate-400 text-xs font-medium border border-slate-200">
                No workouts logged yet. Complete your first session to record proof into SQLite!
              </div>
            ) : (
              history.map((item) => (
                <div key={item.id} className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{item.template_name}</h4>
                    <span className="text-[10px] text-slate-400">{item.completed_at || item.created_at}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-[#7C3AED] block">{item.sets_completed} Sets</span>
                    <span className="text-[10px] text-slate-500">{Math.round(item.duration_seconds / 60)} min</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Local SQLite Database Info Pill */}
        <div className="mt-6 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800">
                Local SQLite Database
              </span>
            </div>
            <span className="text-[10px] font-semibold text-emerald-700">
              Synced & Active
            </span>
          </div>
          <div className="text-[10px] font-mono text-slate-500">
            Path: ./kai mastery app/backend/kai_mastery.db
          </div>
        </div>

        {/* Live Active Workout Screen Overlay */}
        {isWorkoutActive && (
          <Suspense fallback={<ComponentFallback text="Initiating Calisthenics Routine..." />}>
            <ActiveWorkoutScreen
              stage={{
                id: activeSkill.id,
                skillId: activeSkill.id,
                order: activeSkill.level,
                name: activeSkill.name,
                rankTitle: `Level ${activeSkill.level}`,
                summary: activeSkill.workoutGuide.tagline,
                entryCriteria: [],
                exitCriteria: [],
                focus: activeSkill.workoutGuide.focusMuscles,
                workoutTemplateId: activeSkill.id,
                coachReviewed: true
              }}
              workoutPlan={activeWorkoutPlan || {
                title: activeSkill.workoutGuide.foundation.session.title,
                phaseName: `Level ${activeSkill.level} Foundation`,
                estimatedMinutes: activeSkill.workoutGuide.foundation.session.estimatedMinutes,
                exercises: activeSkill.workoutGuide.foundation.session.exercises
              }}
              onFinishWorkout={handleFinishWorkout}
              onCancel={() => {
                setIsWorkoutActive(false);
                setActiveWorkoutPlan(null);
              }}
            />
          </Suspense>
        )}

        {/* Training & Equipment Settings Modal */}
        {isSettingsOpen && (
          <Suspense fallback={null}>
            <TrainingSettingsModal
              isOpen={isSettingsOpen}
              onClose={() => setIsSettingsOpen(false)}
              token={token}
            />
          </Suspense>
        )}

        {/* Anime Hunter Rank Up & Awakening Protocol Modal */}
        {awakeningData && (
          <HunterAwakeningModal
            level={awakeningData.level}
            unlockedSkillName={awakeningData.skillName}
            onClose={() => setAwakeningData(null)}
          />
        )}

        {/* Dual-Engine Hunter Pro Pass Modal (Cashfree India + Dodo International) */}
        <HunterProPassModal
          isOpen={isPaywallOpen}
          onClose={() => setIsPaywallOpen(false)}
          customerName={user.name}
          customerEmail={user.email}
          onUnlockSuccess={() => {
            setIsProUser(true);
          }}
        />

        {/* AI Kinetic Body Scan Modal */}
        <BodyScanAssessmentModal
          isOpen={isBodyScanOpen}
          onClose={() => setIsBodyScanOpen(false)}
          onApplyPlan={(_result) => {
            audioEngine.playSuccessFanfare();
          }}
          initialHeightCm={175}
          initialWeightKg={70}
        />

      </div>
    </div>
  );
};
