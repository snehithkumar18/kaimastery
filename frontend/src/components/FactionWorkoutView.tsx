import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Search,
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

export const FactionWorkoutView: React.FC<FactionWorkoutViewProps> = ({
  user: _user,
  onBack,
  onWorkoutComplete,
}) => {
  // Navigation / View modes:
  // 'list' -> Workout Queue Timeline
  // 'detail' -> Detailed Exercise View
  // 'live' -> Live Circular Countdown Screen
  // 'rest' -> Rest Countdown Screen
  const [viewState, setViewState] = useState<'list' | 'detail' | 'live' | 'rest'>('list');
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [activeSetIdx, setActiveSetIdx] = useState(0);
  const [showMenu, setShowMenu] = useState(false);
  const [showRestModal, setShowRestModal] = useState(false);
  const [restDuration, setRestDuration] = useState(45);

  // Live Timer states
  const [timerSeconds, setTimerSeconds] = useState(45);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Exercise Queue
  const [exercises, setExercises] = useState<Exercise[]>([
    {
      id: 'push_up',
      name: 'Strict Calisthenics Push-Up',
      tag: 'Skill Tier 1',
      muscles: 'Pectorals, Triceps, Core Plank',
      img: '/poses/push_up.png',
      sets: [
        { set: 1, reps: 20, weight: 0, completed: false },
        { set: 2, reps: 20, weight: 0, completed: false },
        { set: 3, reps: 20, weight: 0, completed: false }
      ],
      instruction: 'Lower under control for 3 seconds. Elbows tucked at 45 degrees, body aligned like an iron arrow.',
      muscleTargets: [
        { name: 'Chest', icon: '🛡️' },
        { name: 'Triceps', icon: '💪' },
        { name: 'Core', icon: '🔥' }
      ]
    },
    {
      id: 'inverted_row',
      name: 'Inverted Australian Row',
      tag: 'Skill Tier 2',
      muscles: 'Rhomboids, Lats, Biceps',
      img: '/poses/inverted_row.png',
      sets: [
        { set: 1, reps: 15, weight: 0, completed: false },
        { set: 2, reps: 15, weight: 0, completed: false },
        { set: 3, reps: 15, weight: 0, completed: false }
      ],
      instruction: 'Squeeze your shoulder blades together at the top of every rep. Keep body straight from heels to ears.',
      muscleTargets: [
        { name: 'Back', icon: '🦅' },
        { name: 'Biceps', icon: '🥊' },
        { name: 'Scapula', icon: '⚙️' }
      ]
    },
    {
      id: 'crow_pose',
      name: 'Crow Pose Arm Balance',
      tag: 'Skill Tier 4',
      muscles: 'Wrist Flexors, Anterior Deltoids, Core',
      img: '/poses/crow_pose.png',
      sets: [
        { set: 1, reps: 30, weight: 0, completed: false },
        { set: 2, reps: 30, weight: 0, completed: false },
        { set: 3, reps: 30, weight: 0, completed: false }
      ],
      instruction: 'Spread fingers wide. Plant knees high into triceps and shift weight forward until feet float weightlessly.',
      muscleTargets: [
        { name: 'Wrists', icon: '🤲' },
        { name: 'Deltoids', icon: '⚡' },
        { name: 'Core', icon: '🔥' }
      ]
    },
    {
      id: 'dips',
      name: 'Parallel Bar Dips',
      tag: 'Skill Tier 3',
      muscles: 'Triceps, Chest, Anterior Delts',
      img: '/poses/dips.png',
      sets: [
        { set: 1, reps: 12, weight: 0, completed: false },
        { set: 2, reps: 12, weight: 0, completed: false },
        { set: 3, reps: 12, weight: 0, completed: false }
      ],
      instruction: 'Lower until elbows hit 90 degrees. Explode to full lockout without shrugging shoulders.',
      muscleTargets: [
        { name: 'Triceps', icon: '💪' },
        { name: 'Chest', icon: '🛡️' },
        { name: 'Joints', icon: '⚙️' }
      ]
    }
  ]);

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
        // Mark current set completed
        const updated = [...exercises];
        updated[activeExerciseIdx].sets[activeSetIdx].completed = true;
        setExercises(updated);

        // Transition to rest timer
        setTimerSeconds(restDuration);
        setViewState('rest');
        setIsTimerRunning(true);
      } else if (viewState === 'rest') {
        // Rest over! Next set or exercise
        if (activeSetIdx + 1 < currentExercise.sets.length) {
          setActiveSetIdx(activeSetIdx + 1);
          setViewState('detail');
        } else if (activeExerciseIdx + 1 < exercises.length) {
          setActiveExerciseIdx(activeExerciseIdx + 1);
          setActiveSetIdx(0);
          setViewState('detail');
        } else {
          audioEngine.playSuccessFanfare();
          if (onWorkoutComplete) onWorkoutComplete();
          setViewState('list');
        }
      }
    }

    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds, viewState, activeExerciseIdx, activeSetIdx, exercises, currentExercise, restDuration, onWorkoutComplete]);

  // Start Exercise Button
  const handleStartExercise = () => {
    setTimerSeconds(45);
    setIsTimerRunning(true);
    setViewState('live');
    audioEngine.speakKai(`Begin set ${activeSetIdx + 1}. Maintain iron tension.`);
  };

  const handleCompleteCurrent = () => {
    const updated = [...exercises];
    updated[activeExerciseIdx].sets[activeSetIdx].completed = true;
    setExercises(updated);

    if (activeSetIdx + 1 < currentExercise.sets.length) {
      setActiveSetIdx(activeSetIdx + 1);
    } else if (activeExerciseIdx + 1 < exercises.length) {
      setActiveExerciseIdx(activeExerciseIdx + 1);
      setActiveSetIdx(0);
    } else {
      audioEngine.playSuccessFanfare();
      if (onWorkoutComplete) onWorkoutComplete();
      setViewState('list');
    }
  };

  // Format 00:50
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // -----------------------------------------------------------------
  // 1. LIVE CIRCULAR COUNTDOWN TIMER / REST SCREEN
  // -----------------------------------------------------------------
  if (viewState === 'live' || viewState === 'rest') {
    const maxSec = viewState === 'rest' ? restDuration : 45;
    const progress = Math.max(0, Math.min(100, ((maxSec - timerSeconds) / maxSec) * 100));

    return (
      <div className="min-h-screen bg-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans text-slate-900 select-none">
        {/* Top Header */}
        <div className="flex items-center justify-between pt-2">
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
          <div className="text-center">
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {viewState === 'rest' ? 'RECOVERY REST' : 'ACTIVE EXERCISE'}
            </span>
            <h2 className="text-base font-black text-slate-900 truncate max-w-[200px] mt-0.5">
              {currentExercise.name}
            </h2>
          </div>
          <div className="w-9" />
        </div>

        {/* Central Visual / Animation */}
        <div className="my-auto flex flex-col items-center justify-center">
          {viewState === 'live' ? (
            <div className="w-44 h-32 flex items-center justify-center mb-6">
              <img
                src={currentExercise.img}
                alt={currentExercise.name}
                className="max-h-full max-w-full object-contain filter drop-shadow-md"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          ) : (
            <div className="text-5xl mb-6 animate-bounce">
              🧘
            </div>
          )}

          {/* Segmented Reps / Weight / Step display */}
          <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center justify-around mb-8 text-center">
            <div>
              <div className="text-xs font-bold text-slate-400">Reps</div>
              <div className="text-lg font-black text-slate-900">
                {currentExercise.sets[activeSetIdx]?.reps || 20}x
              </div>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <div className="text-xs font-bold text-slate-400">Weight</div>
              <div className="text-lg font-black text-slate-900">
                {currentExercise.sets[activeSetIdx]?.weight || 0} Kg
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

          {/* Giant Circular Countdown Timer with Red Progress Arc */}
          <div className="relative w-64 h-64 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="44"
                className="stroke-slate-200"
                strokeWidth="7"
                fill="none"
              />
              {/* Animated Progress Ring */}
              <circle
                cx="50"
                cy="50"
                r="44"
                className={`${viewState === 'rest' ? 'stroke-blue-600' : 'stroke-[#DC2626]'} transition-all duration-1000`}
                strokeWidth="7"
                strokeDasharray="276.46"
                strokeDashoffset={276.46 - (276.46 * progress) / 100}
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            {/* Inner Black Circle with Bold Digital Numbers */}
            <div className="absolute w-44 h-44 rounded-full bg-black text-white flex flex-col items-center justify-center shadow-2xl">
              <span className="text-4xl font-black tracking-tight font-mono">
                {formatTime(timerSeconds)}
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1">
                {viewState === 'rest' ? 'Resting' : isTimerRunning ? 'Pumping' : 'Paused'}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Dual Action Buttons (Pause / Stop / Skip) */}
        <div className="pb-6 grid grid-cols-2 gap-4">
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
              setTimerSeconds(0); // Instantly triggers completion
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
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                {currentExercise.tag}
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

          {/* Video / Muscle Switcher */}
          <div className="p-1 bg-slate-100 rounded-2xl flex items-center mb-5 border border-slate-200/60">
            <button
              type="button"
              className="flex-1 py-2.5 rounded-xl text-xs font-black bg-white text-slate-900 shadow-xs cursor-pointer"
            >
              Movement Form
            </button>
            <button
              type="button"
              className="flex-1 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Tendon Lab
            </button>
          </div>

          {/* Exercise Visual Frame */}
          <div className="w-full h-44 rounded-3xl bg-slate-50 border border-slate-200/80 flex items-center justify-center p-4 mb-5 shadow-xs overflow-hidden">
            <img
              src={currentExercise.img}
              alt={currentExercise.name}
              className="max-h-full max-w-full object-contain filter drop-shadow-md"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>

          {/* Sets Table */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">
                Workout Sets
              </h3>
              <button
                type="button"
                onClick={() => setShowRestModal(true)}
                className="text-xs font-black text-blue-600 hover:underline"
              >
                Rest: {restDuration}s
              </button>
            </div>

            <div className="space-y-2">
              {currentExercise.sets.map((s, idx) => {
                const isActive = activeSetIdx === idx;
                return (
                  <div
                    key={s.set}
                    onClick={() => setActiveSetIdx(idx)}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                      isActive
                        ? 'border-blue-600 bg-blue-50/40 shadow-xs'
                        : 'border-slate-200/80 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                        s.completed
                          ? 'bg-emerald-500 text-white'
                          : isActive
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {s.completed ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : s.set}
                      </div>
                      <span className="text-xs font-extrabold text-slate-900">
                        Set {s.set}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-black text-slate-700">
                      <span>{s.reps} Reps</span>
                      <span>•</span>
                      <span>{s.weight} KG</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form Instruction Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 mb-6">
            <div className="text-xs font-black text-slate-900 mb-1 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-blue-600" />
              <span>Biomechanical Cue</span>
            </div>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              {currentExercise.instruction}
            </p>
          </div>
        </div>

        {/* Bottom Pagination & Action Buttons */}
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
              className="py-4 rounded-2xl bg-black hover:bg-slate-900 active:scale-98 text-white font-black text-xs tracking-wider uppercase shadow-lg shadow-black/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Start Exercise</span>
            </button>
          </div>
        </div>

        {/* Rest Time Modal */}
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
  // 3. WORKOUT QUEUE TIMELINE (VERTICAL CONNECTING NODES)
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
          Today's Workout
        </h1>

        <div className="flex items-center gap-1.5 relative">
          <button
            type="button"
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {/* 3-Dots Dropdown Menu */}
          {showMenu && (
            <div className="absolute right-0 top-11 w-52 bg-white rounded-2xl shadow-2xl border border-slate-100 p-2 z-50 text-left animate-in fade-in zoom-in-95">
              {[
                'Edit Workout Days',
                'Edit Workout Preferences',
                'Skill Goal Tracker',
                'Workout History',
                'Movement Guide',
                'Change Language'
              ].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setShowMenu(false)}
                  className="w-full py-2.5 px-3 rounded-xl text-left text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="px-5 pt-3 space-y-5">
        
        {/* Horizontal Date Ribbon */}
        <div className="grid grid-cols-7 gap-1.5">
          {[
            { d: 'M', n: 23 },
            { d: 'T', n: 24 },
            { d: 'W', n: 25 },
            { d: 'T', n: 26, isToday: true },
            { d: 'F', n: 27 },
            { d: 'S', n: 28 },
            { d: 'S', n: 29 },
          ].map((item) => (
            <div
              key={item.n}
              className={`py-2 rounded-2xl flex flex-col items-center justify-center ${
                item.isToday
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-slate-50 text-slate-500 border border-slate-200/60'
              }`}
            >
              <span className="text-[10px] font-bold">{item.d}</span>
              <span className="text-sm font-black mt-0.5">{item.n}</span>
            </div>
          ))}
        </div>

        {/* Workout Progress Bar & Stats */}
        <div>
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 mb-1.5">
            <span>Workout Progress</span>
            <span className="text-blue-600 font-black">
              {exercises.filter((e) => e.sets.every((s) => s.completed)).length} / {exercises.length}
            </span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-full transition-all duration-500"
              style={{
                width: `${(exercises.filter((e) => e.sets.every((s) => s.completed)).length / exercises.length) * 100}%`
              }}
            />
          </div>

          <div className="flex items-center gap-3 mt-3 text-xs font-bold text-slate-600">
            <span className="flex items-center gap-1">
              <Timer className="w-3.5 h-3.5 text-blue-600" />
              <span>35 min</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Dumbbell className="w-3.5 h-3.5 text-purple-600" />
              <span>{exercises.length} Skills</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span>211 kcal</span>
            </span>
          </div>
        </div>

        {/* Warm-Up Card */}
        <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200/80 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-2xl shadow-xs">
              🤸
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-xs">
                Warm-Up & Tendon Prep
              </h3>
              <p className="text-[11px] font-semibold text-slate-400">
                2 min • Scapular & Wrist Rotations
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => audioEngine.speakKai('Warm up your wrists and scapula for 2 minutes.')}
            className="py-1.5 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-xs cursor-pointer"
          >
            Start
          </button>
        </div>

        {/* Connecting Vertical Timeline with Exercise Cards */}
        <div className="relative pl-6 space-y-5">
          {/* Vertical Connecting Line */}
          <div className="absolute left-2.5 top-3 bottom-3 w-0.5 bg-slate-200" />

          {exercises.map((ex, idx) => {
            const allSetsDone = ex.sets.every((s) => s.completed);
            return (
              <div key={ex.id} className="relative">
                {/* Node Circle */}
                <div className={`absolute -left-6 top-6 w-5 h-5 rounded-full border-2 bg-white flex items-center justify-center transition-all ${
                  allSetsDone
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-slate-300'
                }`}>
                  {allSetsDone && <Check className="w-3 h-3 stroke-[3]" />}
                </div>

                {/* Card */}
                <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center p-1 shadow-xs overflow-hidden shrink-0">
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
                        <h4 className="font-black text-slate-900 text-sm leading-tight">
                          {ex.name}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[10px] font-extrabold">
                            {ex.tag}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400">
                            {ex.muscles}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sets Summary Table */}
                  <div className="mt-3 pt-3 border-t border-slate-200/70 grid grid-cols-3 gap-2 text-center text-xs">
                    {ex.sets.map((s) => (
                      <div key={s.set} className="p-2 rounded-xl bg-white border border-slate-200/60">
                        <div className="text-[10px] font-bold text-slate-400">Set {s.set}</div>
                        <div className="font-black text-slate-900 mt-0.5">{s.reps} Reps</div>
                      </div>
                    ))}
                  </div>

                  {/* Start Now CTA */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveExerciseIdx(idx);
                      setActiveSetIdx(0);
                      setViewState('detail');
                    }}
                    className="w-full mt-3 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-black text-xs tracking-wider uppercase shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <span>Start Now</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Complete All Fixed Button */}
        <div className="pt-4">
          <button
            type="button"
            onClick={() => {
              const updated = exercises.map((e) => ({
                ...e,
                sets: e.sets.map((s) => ({ ...s, completed: true }))
              }));
              setExercises(updated);
              audioEngine.playSuccessFanfare();
              if (onWorkoutComplete) onWorkoutComplete();
              alert('Complete Workout Recorded! Your calisthenics skill level has increased.');
            }}
            className="w-full py-4 rounded-2xl bg-black hover:bg-slate-900 active:scale-98 text-white font-black text-sm tracking-wide shadow-xl shadow-black/20 transition-all cursor-pointer"
          >
            Complete All
          </button>
        </div>

      </div>
    </div>
  );
};
