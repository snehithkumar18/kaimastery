import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  MoreVertical,
  Timer,
  Dumbbell,
  Flame,
  Play,
  Check,
  Pause,
  Square,
  ChevronRight,
  ChevronLeft,
  Info,
  Clock
} from 'lucide-react';
import { RestTimeModal } from './FactionModals';
import { audioEngine } from '../lib/audioEngine';
import type { User } from '../types';

interface FactionWorkoutViewProps {
  user: User;
  onBack: () => void;
  onWorkoutComplete?: () => void;
}

interface Exercise {
  id: string;
  name: string;
  tag: string;
  muscles: string;
  img: string;
  sets: { set: number; reps: number; weight: number; completed: boolean }[];
  instruction: string;
  muscleTargets: { name: string; icon: string }[];
}

interface SkillTier {
  id: 'monks' | 'ascended' | 'breakers' | 'apex';
  name: string;
  levels: string;
  unlockText: string;
  icon: string;
  accent: string;
  accentBg: string;
  exercises: Exercise[];
}

const SKILL_TIERS: SkillTier[] = [
  {
    id: 'monks',
    name: 'The Foundation Monks',
    levels: 'Tiers 1–4',
    unlockText: 'Unlocks Crow Pose & Strict Push-Up Base',
    icon: '🥋',
    accent: '#DC2626',
    accentBg: 'bg-red-500/10 border-red-500/30 text-red-500',
    exercises: [
      {
        id: 'push_up',
        name: 'Strict Calisthenics Push-Up',
        tag: 'Level 1 Base',
        muscles: 'Pectorals, Triceps, Core Plank',
        img: '/poses/push_up.png',
        sets: [
          { set: 1, reps: 20, weight: 0, completed: false },
          { set: 2, reps: 20, weight: 0, completed: false },
          { set: 3, reps: 20, weight: 0, completed: false },
        ],
        instruction: 'Lower under control for 3 seconds. Elbows tucked at 45 degrees, body aligned like an iron arrow.',
        muscleTargets: [
          { name: 'Chest', icon: '🛡️' },
          { name: 'Triceps', icon: '💪' },
          { name: 'Core', icon: '🔥' },
        ],
      },
      {
        id: 'inverted_row',
        name: 'Inverted Australian Row',
        tag: 'Level 2 Pull',
        muscles: 'Rhomboids, Lats, Biceps',
        img: '/poses/inverted_row.png',
        sets: [
          { set: 1, reps: 15, weight: 0, completed: false },
          { set: 2, reps: 15, weight: 0, completed: false },
          { set: 3, reps: 15, weight: 0, completed: false },
        ],
        instruction: 'Squeeze your shoulder blades together at the top of every rep. Keep body straight from heels to ears.',
        muscleTargets: [
          { name: 'Back', icon: '🦅' },
          { name: 'Biceps', icon: '🥊' },
          { name: 'Scapula', icon: '⚙️' },
        ],
      },
      {
        id: 'crow_pose',
        name: 'Crow Pose Arm Balance',
        tag: 'Level 3 Balance',
        muscles: 'Wrist Flexors, Anterior Deltoids, Core',
        img: '/poses/crow_pose.png',
        sets: [
          { set: 1, reps: 30, weight: 0, completed: false },
          { set: 2, reps: 30, weight: 0, completed: false },
          { set: 3, reps: 30, weight: 0, completed: false },
        ],
        instruction: 'Spread fingers wide. Plant knees high into triceps and shift weight forward until feet float weightlessly.',
        muscleTargets: [
          { name: 'Wrists', icon: '🤲' },
          { name: 'Deltoids', icon: '⚡' },
          { name: 'Core', icon: '🔥' },
        ],
      },
      {
        id: 'hollow_body',
        name: 'Hollow Body Compression Hold',
        tag: 'Level 4 Armor',
        muscles: 'Transverse Abdominis, Hip Flexors',
        img: '/poses/l_sit.png',
        sets: [
          { set: 1, reps: 45, weight: 0, completed: false },
          { set: 2, reps: 45, weight: 0, completed: false },
          { set: 3, reps: 45, weight: 0, completed: false },
        ],
        instruction: 'Glue lower back into floor. Point toes forward, hollow out ribs and breathe through diaphragm.',
        muscleTargets: [
          { name: 'Abs', icon: '🔥' },
          { name: 'Flexors', icon: '⚡' },
          { name: 'Tendons', icon: '🛡️' },
        ],
      },
    ],
  },
  {
    id: 'ascended',
    name: 'The Ascended',
    levels: 'Tiers 5–8',
    unlockText: 'Unlocks Freestanding Handstand & Bar Dips',
    icon: '⚡',
    accent: '#3B82F6',
    accentBg: 'bg-blue-500/10 border-blue-500/30 text-blue-500',
    exercises: [
      {
        id: 'handstand_balance',
        name: 'Freestanding Handstand Balance',
        tag: 'Level 5 Vertical',
        muscles: 'Anterior Delts, Upper Traps, Wrists',
        img: '/poses/handstand.png',
        sets: [
          { set: 1, reps: 30, weight: 0, completed: false },
          { set: 2, reps: 30, weight: 0, completed: false },
          { set: 3, reps: 30, weight: 0, completed: false },
        ],
        instruction: 'Push floor away actively to elevate scapula. Grip with finger pads like tiger claws.',
        muscleTargets: [
          { name: 'Shoulders', icon: '⚡' },
          { name: 'Traps', icon: '🦅' },
          { name: 'Wrists', icon: '🤲' },
        ],
      },
      {
        id: 'parallel_dips',
        name: 'Parallel Bar Dips (Strict 90°)',
        tag: 'Level 6 Push',
        muscles: 'Triceps, Lower Chest, Anterior Delts',
        img: '/poses/dips.png',
        sets: [
          { set: 1, reps: 15, weight: 0, completed: false },
          { set: 2, reps: 15, weight: 0, completed: false },
          { set: 3, reps: 15, weight: 0, completed: false },
        ],
        instruction: 'Lower until shoulders dip below elbows. Explode to lockout without forward head tilt.',
        muscleTargets: [
          { name: 'Triceps', icon: '💪' },
          { name: 'Chest', icon: '🛡️' },
          { name: 'Elbows', icon: '⚙️' },
        ],
      },
      {
        id: 'l_sit',
        name: 'L-Sit Parallel Hold',
        tag: 'Level 7 Balance',
        muscles: 'Hip Flexors, Triceps, Abs',
        img: '/poses/l_sit.png',
        sets: [
          { set: 1, reps: 20, weight: 0, completed: false },
          { set: 2, reps: 20, weight: 0, completed: false },
          { set: 3, reps: 20, weight: 0, completed: false },
        ],
        instruction: 'Depress shoulders downward forcefully. Lock knees straight with quad contraction.',
        muscleTargets: [
          { name: 'Triceps', icon: '💪' },
          { name: 'Core', icon: '🔥' },
          { name: 'Quads', icon: '⚡' },
        ],
      },
      {
        id: 'pike_pushup',
        name: 'Elevated Pike Push-Up / HSPU',
        tag: 'Level 8 Press',
        muscles: 'Deltoids, Upper Chest, Triceps',
        img: '/poses/hspu.png',
        sets: [
          { set: 1, reps: 12, weight: 0, completed: false },
          { set: 2, reps: 12, weight: 0, completed: false },
          { set: 3, reps: 12, weight: 0, completed: false },
        ],
        instruction: 'Head travels forward in tripod path. Drive through palms back up to full overhead lockout.',
        muscleTargets: [
          { name: 'Delts', icon: '⚡' },
          { name: 'Triceps', icon: '💪' },
          { name: 'Traps', icon: '🦅' },
        ],
      },
    ],
  },
  {
    id: 'breakers',
    name: 'The Gravity Breakers',
    levels: 'Tiers 9–12',
    unlockText: 'Unlocks Bar Muscle-Up & Back Lever',
    icon: '🔥',
    accent: '#F97316',
    accentBg: 'bg-orange-500/10 border-orange-500/30 text-orange-500',
    exercises: [
      {
        id: 'muscle_up',
        name: 'Strict Bar Muscle-Up Surge',
        tag: 'Level 9 Transition',
        muscles: 'Lats, Explosive Pull, Tricep Dip',
        img: '/poses/muscle_up.png',
        sets: [
          { set: 1, reps: 5, weight: 0, completed: false },
          { set: 2, reps: 5, weight: 0, completed: false },
          { set: 3, reps: 5, weight: 0, completed: false },
        ],
        instruction: 'High explosive pull to lower sternum. Roll wrists over bar rapidly and press out to straight bar lockout.',
        muscleTargets: [
          { name: 'Lats', icon: '🦅' },
          { name: 'Triceps', icon: '💪' },
          { name: 'Wrists', icon: '🥊' },
        ],
      },
      {
        id: 'back_lever',
        name: 'Back Lever Horizontal Hold',
        tag: 'Level 10 Tendon',
        muscles: 'Biceps Tendons, Rear Deltoids, Lower Back',
        img: '/poses/back_lever.png',
        sets: [
          { set: 1, reps: 15, weight: 0, completed: false },
          { set: 2, reps: 15, weight: 0, completed: false },
          { set: 3, reps: 15, weight: 0, completed: false },
        ],
        instruction: 'Supinated grip for maximum tendon conditioning. Squeeze glutes and keep torso parallel to floor.',
        muscleTargets: [
          { name: 'Biceps Tendon', icon: '🛡️' },
          { name: 'Rear Delts', icon: '⚡' },
          { name: 'Lumbar', icon: '🔥' },
        ],
      },
      {
        id: 'front_lever_tuck',
        name: 'Advanced Tuck Front Lever',
        tag: 'Level 11 Pull',
        muscles: 'Lats, Teres Major, Upper Core',
        img: '/poses/front_lever.png',
        sets: [
          { set: 1, reps: 12, weight: 0, completed: false },
          { set: 2, reps: 12, weight: 0, completed: false },
          { set: 3, reps: 12, weight: 0, completed: false },
        ],
        instruction: 'Straight arms. Pull straight down against bar to open up 90-degree hip angle without rounding back.',
        muscleTargets: [
          { name: 'Lats', icon: '🦅' },
          { name: 'Core', icon: '🔥' },
          { name: 'Scapula', icon: '⚙️' },
        ],
      },
      {
        id: 'archer_pullup',
        name: 'Archer Pull-Up Lever Power',
        tag: 'Level 12 Unilateral',
        muscles: 'Lats, Forearms, Scapula',
        img: '/poses/pull_up.png',
        sets: [
          { set: 1, reps: 8, weight: 0, completed: false },
          { set: 2, reps: 8, weight: 0, completed: false },
          { set: 3, reps: 8, weight: 0, completed: false },
        ],
        instruction: 'Pull body to one hand while assisting arm extends completely straight along the bar.',
        muscleTargets: [
          { name: 'One-Arm Lats', icon: '🦅' },
          { name: 'Forearms', icon: '🥊' },
          { name: 'Biceps', icon: '💪' },
        ],
      },
    ],
  },
  {
    id: 'apex',
    name: 'The Apex Gods',
    levels: 'Tiers 13–17',
    unlockText: 'Unlocks Full Planche & Iron Cross',
    icon: '👑',
    accent: '#FF6B00',
    accentBg: 'bg-[#FF6B00]/15 border-[#FF6B00]/40 text-[#FF6B00]',
    exercises: [
      {
        id: 'planche_hold',
        name: 'Full Planche Horizontal Hold',
        tag: 'Level 13 Anti-Gravity',
        muscles: 'Anterior Delts, Biceps Tendons, Protraction',
        img: '/logos/kai_planche_official_trans.png',
        sets: [
          { set: 1, reps: 10, weight: 0, completed: false },
          { set: 2, reps: 10, weight: 0, completed: false },
          { set: 3, reps: 10, weight: 0, completed: false },
        ],
        instruction: 'Lean forward aggressively over wrists with fully locked elbows. Scapula maximally protracted, toes pointed.',
        muscleTargets: [
          { name: 'Anterior Delts', icon: '⚡' },
          { name: 'Biceps Tendons', icon: '🛡️' },
          { name: 'Full Chain', icon: '👑' },
        ],
      },
      {
        id: 'straddle_planche',
        name: 'Straddle Planche Static Hold',
        tag: 'Level 14 Lever',
        muscles: 'Deltoids, Glutes, Core',
        img: '/poses/straddle_planche.png',
        sets: [
          { set: 1, reps: 15, weight: 0, completed: false },
          { set: 2, reps: 15, weight: 0, completed: false },
          { set: 3, reps: 15, weight: 0, completed: false },
        ],
        instruction: 'Wide leg abduction shortens lever arm. Lock out elbows and float torso parallel to ground.',
        muscleTargets: [
          { name: 'Shoulders', icon: '⚡' },
          { name: 'Glutes', icon: '🔥' },
          { name: 'Wrists', icon: '🤲' },
        ],
      },
      {
        id: 'iron_cross',
        name: 'Gymnastic Rings Iron Cross',
        tag: 'Level 15 Apex Ring',
        muscles: 'Pectorals, Lats, Biceps Distal Tendon',
        img: '/poses/iron_cross.png',
        sets: [
          { set: 1, reps: 8, weight: 0, completed: false },
          { set: 2, reps: 8, weight: 0, completed: false },
          { set: 3, reps: 8, weight: 0, completed: false },
        ],
        instruction: 'False grip on rings. Lower into T-pose with straight arms, squeezing inner arms against ring straps.',
        muscleTargets: [
          { name: 'Pectoral Armor', icon: '🛡️' },
          { name: 'Distal Tendons', icon: '⚙️' },
          { name: 'Lats', icon: '🦅' },
        ],
      },
      {
        id: 'human_flag',
        name: 'Human Flag Lateral Levitation',
        tag: 'Level 16 Lateral',
        muscles: 'Obliques, Lats, Shoulders',
        img: '/poses/human_flag.png',
        sets: [
          { set: 1, reps: 12, weight: 0, completed: false },
          { set: 2, reps: 12, weight: 0, completed: false },
          { set: 3, reps: 12, weight: 0, completed: false },
        ],
        instruction: 'Bottom arm pushes bar away forcefully; top arm pulls with full lat engagement. Elevate hips horizontal.',
        muscleTargets: [
          { name: 'Lateral Core', icon: '🚩' },
          { name: 'Shoulder Push', icon: '⚡' },
          { name: 'Lat Pull', icon: '🦅' },
        ],
      },
    ],
  },
];

export const FactionWorkoutView: React.FC<FactionWorkoutViewProps> = ({
  user: _user,
  onBack,
  onWorkoutComplete,
}) => {
  // Active Skill Tier
  const [activeTierId, setActiveTierId] = useState<'monks' | 'ascended' | 'breakers' | 'apex'>('monks');

  // View state: 'list' | 'detail' | 'live' | 'rest'
  const [viewState, setViewState] = useState<'list' | 'detail' | 'live' | 'rest'>('list');
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [activeSetIdx, setActiveSetIdx] = useState(0);
  const [showMenu, setShowMenu] = useState(false);
  const [showRestModal, setShowRestModal] = useState(false);
  const [restDuration, setRestDuration] = useState(45);

  // Live Timer states
  const [timerSeconds, setTimerSeconds] = useState(45);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const currentTier = SKILL_TIERS.find((t) => t.id === activeTierId) || SKILL_TIERS[0];
  const [tierExercises, setTierExercises] = useState<Record<string, Exercise[]>>({
    monks: SKILL_TIERS[0].exercises,
    ascended: SKILL_TIERS[1].exercises,
    breakers: SKILL_TIERS[2].exercises,
    apex: SKILL_TIERS[3].exercises,
  });

  const exercises = tierExercises[activeTierId];
  const currentExercise = exercises[activeExerciseIdx] || exercises[0];

  // Live Timer Countdown Effect
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      audioEngine.playChime(1046.5);

      if (viewState === 'live') {
        const updated = [...exercises];
        updated[activeExerciseIdx].sets[activeSetIdx].completed = true;
        setTierExercises((prev) => ({ ...prev, [activeTierId]: updated }));

        setTimerSeconds(restDuration);
        setViewState('rest');
        setIsTimerRunning(true);
      } else if (viewState === 'rest') {
        if (activeSetIdx < currentExercise.sets.length - 1) {
          setActiveSetIdx((prev) => prev + 1);
          setViewState('detail');
        } else if (activeExerciseIdx < exercises.length - 1) {
          setActiveExerciseIdx((prev) => prev + 1);
          setActiveSetIdx(0);
          setViewState('detail');
        } else {
          setViewState('list');
          if (onWorkoutComplete) onWorkoutComplete();
        }
      }
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds, viewState, activeSetIdx, activeExerciseIdx, exercises, activeTierId]);

  const handleStartExercise = () => {
    setTimerSeconds(45);
    setIsTimerRunning(true);
    setViewState('live');
    audioEngine.playChime();
  };

  const handleCompleteCurrent = () => {
    const updated = [...exercises];
    updated[activeExerciseIdx].sets[activeSetIdx].completed = true;
    setTierExercises((prev) => ({ ...prev, [activeTierId]: updated }));
    audioEngine.playSuccessFanfare();

    if (activeSetIdx < currentExercise.sets.length - 1) {
      setActiveSetIdx((prev) => prev + 1);
    } else if (activeExerciseIdx < exercises.length - 1) {
      setActiveExerciseIdx((prev) => prev + 1);
      setActiveSetIdx(0);
    } else {
      setViewState('list');
      if (onWorkoutComplete) onWorkoutComplete();
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress =
    viewState === 'rest'
      ? Math.round(((restDuration - timerSeconds) / restDuration) * 100)
      : Math.round(((45 - timerSeconds) / 45) * 100);

  // -----------------------------------------------------------------
  // 1. LIVE COUNTDOWN & REST SCREEN
  // -----------------------------------------------------------------
  if (viewState === 'live' || viewState === 'rest') {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans text-slate-900 select-none pb-24">
        <div>
          {/* Top Bar */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => {
                setIsTimerRunning(false);
                setViewState('detail');
              }}
              className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">
              {viewState === 'rest' ? 'Recovery Timer' : 'Active Set'}
            </span>
            <div className="w-9" />
          </div>

          <div className="text-center mb-6">
            <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${currentTier.accentBg}`}>
              {currentTier.name} • {currentExercise.tag}
            </span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
              {currentExercise.name}
            </h1>
          </div>

          {/* Exercise Image or Icon */}
          <div className="w-full h-40 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-center p-4 mb-6 shadow-xs">
            <img
              src={currentExercise.img}
              alt={currentExercise.name}
              className="max-h-full max-w-full object-contain filter drop-shadow-md"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>

          {/* Segmented Reps / Set display */}
          <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center justify-around mb-8 text-center">
            <div>
              <div className="text-xs font-bold text-slate-400">Reps / Hold</div>
              <div className="text-lg font-black text-slate-900">
                {currentExercise.sets[activeSetIdx]?.reps || 20}x
              </div>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <div className="text-xs font-bold text-slate-400">Tier</div>
              <div className="text-lg font-black text-[#FF6B00]">
                {currentTier.levels}
              </div>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <div className="text-xs font-bold text-slate-400">Set</div>
              <div className="text-lg font-black text-slate-900">
                {activeSetIdx + 1} / {currentExercise.sets.length}
              </div>
            </div>
          </div>

          {/* Giant Circular Countdown Timer */}
          <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="44"
                className="stroke-slate-200"
                strokeWidth="7"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="44"
                className={`${viewState === 'rest' ? 'stroke-blue-600' : 'stroke-[#FF6B00]'} transition-all duration-1000`}
                strokeWidth="7"
                strokeDasharray="276.46"
                strokeDashoffset={276.46 - (276.46 * progress) / 100}
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            <div className="absolute w-44 h-44 rounded-full bg-black text-white flex flex-col items-center justify-center shadow-2xl">
              <span className="text-4xl font-black tracking-tight font-mono">
                {formatTime(timerSeconds)}
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1">
                {viewState === 'rest' ? 'Resting' : isTimerRunning ? 'Holding / Pumping' : 'Paused'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pb-4 grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setIsTimerRunning(!isTimerRunning)}
            className="py-4 rounded-2xl bg-black hover:bg-slate-900 active:scale-98 text-white font-black text-sm tracking-wide shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {isTimerRunning ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
            <span>{isTimerRunning ? 'Pause' : 'Resume'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTimerSeconds(0);
            }}
            className="py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-98 text-slate-900 font-black text-sm tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Square className="w-4 h-4 fill-slate-900" />
            <span>{viewState === 'rest' ? 'Skip Rest' : 'Complete Set'}</span>
          </button>
        </div>
      </div>
    );
  }

  // -----------------------------------------------------------------
  // 2. DETAILED EXERCISE VIEW SCREEN
  // -----------------------------------------------------------------
  if (viewState === 'detail') {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans text-slate-900 select-none pb-28">
        <div>
          {/* Top Bar */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => setViewState('list')}
              className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="text-center">
              <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${currentTier.accentBg}`}>
                {currentTier.name} • {currentExercise.tag}
              </span>
              <h2 className="text-base font-black text-slate-900 truncate max-w-[220px] mt-0.5">
                {currentExercise.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowRestModal(true)}
              className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <Clock className="w-4 h-4" />
            </button>
          </div>

          {/* Muscle Target Cards Row */}
          <div className="grid grid-cols-3 gap-2.5 mb-5">
            {currentExercise.muscleTargets.map((m) => (
              <div
                key={m.name}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col items-center justify-center text-center shadow-xs"
              >
                <span className="text-2xl mb-1">{m.icon}</span>
                <span className="text-xs font-black text-slate-900">{m.name}</span>
              </div>
            ))}
          </div>

          {/* Exercise Hero Card */}
          <div className="w-full h-48 bg-slate-50 border border-slate-200/90 rounded-3xl flex items-center justify-center p-4 mb-5 shadow-xs relative overflow-hidden">
            <img
              src={currentExercise.img}
              alt={currentExercise.name}
              className="max-h-full max-w-full object-contain filter drop-shadow-md"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>

          {/* Sets Configuration List */}
          <div className="mb-6">
            <h3 className="font-black text-slate-900 text-sm tracking-tight mb-2.5">
              Target Sets & Reps
            </h3>
            <div className="space-y-2">
              {currentExercise.sets.map((s, idx) => {
                const isActive = idx === activeSetIdx;
                return (
                  <div
                    key={s.set}
                    onClick={() => setActiveSetIdx(idx)}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#FF6B00] bg-[#FF6B00]/10 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                        s.completed
                          ? 'bg-emerald-500 text-white'
                          : isActive
                          ? 'bg-[#FF6B00] text-black'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {s.completed ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : s.set}
                      </div>
                      <span className="text-xs font-extrabold text-slate-900">
                        Set {s.set}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-black text-slate-700">
                      <span>{s.reps} Reps / Hold</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form Instruction Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 mb-6">
            <div className="text-xs font-black text-slate-900 mb-1 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Biomechanical Cue</span>
            </div>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              {currentExercise.instruction}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 px-2">
            <button
              type="button"
              disabled={activeExerciseIdx === 0}
              onClick={() => {
                setActiveExerciseIdx(Math.max(0, activeExerciseIdx - 1));
                setActiveSetIdx(0);
              }}
              className="flex items-center gap-1 disabled:opacity-30 hover:text-slate-900 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <span>
              {activeExerciseIdx + 1} of {exercises.length}
            </span>

            <button
              type="button"
              disabled={activeExerciseIdx === exercises.length - 1}
              onClick={() => {
                setActiveExerciseIdx(Math.min(exercises.length - 1, activeExerciseIdx + 1));
                setActiveSetIdx(0);
              }}
              className="flex items-center gap-1 disabled:opacity-30 hover:text-slate-900 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleCompleteCurrent}
              className="py-4 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-98 text-slate-900 font-black text-xs tracking-wider uppercase transition-all cursor-pointer"
            >
              Mark Done
            </button>

            <button
              type="button"
              onClick={handleStartExercise}
              className="py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] active:scale-98 text-black font-black text-xs tracking-wider uppercase shadow-lg shadow-[#FF6B00]/25 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>Start Exercise</span>
            </button>
          </div>
        </div>

        <RestTimeModal
          isOpen={showRestModal}
          onClose={() => setShowRestModal(false)}
          selectedSeconds={restDuration}
          onSelect={(sec) => setRestDuration(sec)}
        />
      </div>
    );
  }

  // -----------------------------------------------------------------
  // 3. WORKOUT QUEUE TIMELINE (VERTICAL CONNECTING NODES & 4-TIER SELECTOR)
  // -----------------------------------------------------------------
  return (
    <div className="min-h-screen bg-white max-w-md mx-auto font-sans text-slate-900 select-none pb-28">
      {/* Top Header */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-30 border-b border-slate-100">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <h1 className="text-base font-black text-slate-900 tracking-tight">
          Calisthenics Skill Tiers
        </h1>

        <div className="flex items-center gap-1.5 relative">
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="px-4 sm:px-5 pt-3 space-y-5">
        
        {/* 4-TIER SKILL MILESTONE SELECTOR */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Select Mastery Tier (17 Levels)
            </span>
            <span className="text-[10px] font-bold text-[#FF6B00]">
              4 Skill Milestones
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {SKILL_TIERS.map((tier) => {
              const isSelected = tier.id === activeTierId;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => {
                    setActiveTierId(tier.id);
                    setActiveExerciseIdx(0);
                    setActiveSetIdx(0);
                    audioEngine.playChime();
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#FF6B00] bg-[#FF6B00]/10 shadow-sm scale-101'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xl">{tier.icon}</span>
                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                      isSelected ? 'bg-[#FF6B00] text-black' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {tier.levels}
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900 leading-tight">
                      {tier.name}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-400 mt-0.5 line-clamp-1">
                      {tier.unlockText}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ACTIVE TIER BANNER */}
        <div className="p-4 rounded-3xl bg-slate-950 text-white shadow-xl relative overflow-hidden flex items-center justify-between">
          <div className="relative z-10 max-w-[240px]">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#FF6B00]">
              ACTIVE MILESTONE • {currentTier.levels}
            </span>
            <h2 className="text-base font-black text-white mt-0.5">
              {currentTier.name}
            </h2>
            <p className="text-xs text-slate-300 font-medium mt-1">
              ✨ {currentTier.unlockText}
            </p>
          </div>
          <span className="text-4xl relative z-10">{currentTier.icon}</span>
          <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-[#FF6B00]/20 blur-2xl pointer-events-none" />
        </div>

        {/* Workout Progress Bar & Stats */}
        <div>
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 mb-1.5">
            <span>Tier Drills Completed</span>
            <span className="text-[#FF6B00] font-black">
              {exercises.filter((e) => e.sets.every((s) => s.completed)).length} / {exercises.length}
            </span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#FF6B00] h-full transition-all duration-500"
              style={{
                width: `${(exercises.filter((e) => e.sets.every((s) => s.completed)).length / exercises.length) * 100}%`
              }}
            />
          </div>

          <div className="flex items-center gap-3 mt-3 text-xs font-bold text-slate-600">
            <span className="flex items-center gap-1">
              <Timer className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>30–45 min</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Dumbbell className="w-3.5 h-3.5 text-purple-600" />
              <span>{exercises.length} Drills</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span>Isometric Load</span>
            </span>
          </div>
        </div>

        {/* Connecting Vertical Timeline with Exercise Cards */}
        <div className="relative pl-6 space-y-4">
          <div className="absolute left-2.5 top-3 bottom-3 w-0.5 bg-slate-200" />

          {exercises.map((ex, idx) => {
            const allSetsDone = ex.sets.every((s) => s.completed);
            return (
              <div key={ex.id} className="relative">
                <div className={`absolute -left-6 top-6 w-5 h-5 rounded-full border-2 bg-white flex items-center justify-center transition-all ${
                  allSetsDone
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-slate-300'
                }`}>
                  {allSetsDone && <Check className="w-3 h-3 stroke-[3]" />}
                </div>

                <div
                  onClick={() => {
                    setActiveExerciseIdx(idx);
                    setActiveSetIdx(0);
                    setViewState('detail');
                  }}
                  className="p-4 rounded-3xl bg-slate-50 border border-slate-200/90 shadow-xs hover:border-[#FF6B00] transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center p-1.5 shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                      <img
                        src={ex.img}
                        alt={ex.name}
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase text-[#FF6B00]">
                        {ex.tag}
                      </span>
                      <h4 className="font-black text-slate-900 text-sm leading-tight mt-0.5">
                        {ex.name}
                      </h4>
                      <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                        {ex.sets.length} Sets • {ex.sets[0].reps} Reps / Hold
                      </p>
                    </div>
                  </div>

                  <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-black group-hover:border-black transition-all">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
