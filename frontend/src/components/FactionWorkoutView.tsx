import React, { useState } from 'react';
import {
  ArrowLeft,
  Search,
  MoreVertical,
  Calendar,
  Settings,
  Target,
  History,
  BookOpen,
  Globe,
  Lock,
  Play,
  Plus,
  ChevronRight,
  Check,
  X,
  Dumbbell,
  Timer,
  Flame,
  Crown,
  RotateCcw
} from 'lucide-react';
import { RestTimeModal } from './FactionModals';
import { audioEngine } from '../lib/audioEngine';
import type { User } from '../types';

interface FactionWorkoutViewProps {
  user: User;
  onBack: () => void;
  onWorkoutComplete?: () => void;
}

interface ExerciseSet {
  set: number;
  reps: number;
  weight: number;
  completed: boolean;
}

interface ExerciseAlternative {
  id: string;
  name: string;
  tag: 'Easier' | 'Harder' | 'Equipment-Free' | 'Progression';
  muscles: string;
}

interface Exercise {
  id: string;
  name: string;
  tag: string;
  muscles: string;
  img: string;
  sets: ExerciseSet[];
  instruction: string;
  alternatives: ExerciseAlternative[];
}

const INITIAL_EXERCISES: Exercise[] = [
  {
    id: 'push_up',
    name: 'Strict Calisthenics Push-Up',
    tag: 'Home Workout',
    muscles: 'Pectorals, Triceps, Anterior Deltoids',
    img: '/poses/push_up.png',
    sets: [
      { set: 1, reps: 20, weight: 0, completed: false },
      { set: 2, reps: 20, weight: 0, completed: false },
      { set: 3, reps: 20, weight: 0, completed: false },
    ],
    instruction: 'Lower under control for 3 seconds. Elbows tucked at 45 degrees, body aligned like an iron arrow.',
    alternatives: [
      { id: 'knee_pushup', name: 'Knee Push-Up Base', tag: 'Easier', muscles: 'Chest, Arms' },
      { id: 'diamond_pushup', name: 'Diamond Push-Up Tricep Focus', tag: 'Harder', muscles: 'Triceps, Inner Chest' },
      { id: 'decline_pushup', name: 'Feet-Elevated Decline Push-Up', tag: 'Progression', muscles: 'Upper Chest, Deltoids' },
    ],
  },
  {
    id: 'dips',
    name: 'Parallel Bar Dips (Strict 90°)',
    tag: 'Home Workout',
    muscles: 'Triceps, Lower Chest, Scapula Depressors',
    img: '/poses/dips.png',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Keep torso upright or slightly leaned forward. Dip until shoulders break elbow plane, press out to lockout.',
    alternatives: [
      { id: 'bench_dips', name: 'Chair / Bench Dips', tag: 'Equipment-Free', muscles: 'Triceps, Front Delts' },
      { id: 'band_dips', name: 'Band-Assisted Bar Dips', tag: 'Easier', muscles: 'Full Upper Push' },
      { id: 'straight_bar_dip', name: 'Straight Bar Muscle-Up Dip', tag: 'Harder', muscles: 'Chest, Core Stability' },
    ],
  },
  {
    id: 'crow_pose',
    name: 'Crow Pose Arm Balance',
    tag: 'Skill Milestone',
    muscles: 'Wrist Flexors, Anterior Deltoids, Core',
    img: '/poses/crow_pose.png',
    sets: [
      { set: 1, reps: 30, weight: 0, completed: false },
      { set: 2, reps: 30, weight: 0, completed: false },
      { set: 3, reps: 30, weight: 0, completed: false },
    ],
    instruction: 'Spread fingers wide like tiger claws. Plant knees into triceps and shift forward until toes hover.',
    alternatives: [
      { id: 'frog_stand', name: 'Frog Stand Base Hold', tag: 'Easier', muscles: 'Wrists, Balance' },
      { id: 'crane_pose', name: 'Crane Pose (Straight Arms)', tag: 'Harder', muscles: 'Deltoids, High Compression' },
      { id: 'tuck_planche_jump', name: 'Tuck Planche Entry Drills', tag: 'Progression', muscles: 'Protraction, Tendons' },
    ],
  },
  {
    id: 'inverted_row',
    name: 'Inverted Australian Row',
    tag: 'Home Workout',
    muscles: 'Lats, Rhomboids, Scapula Retractors',
    img: '/poses/inverted_row.png',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Pull chest directly to bar. Pinch shoulder blades together at peak contraction.',
    alternatives: [
      { id: 'bent_knee_row', name: 'Bent-Knee Horizontal Row', tag: 'Easier', muscles: 'Upper Back' },
      { id: 'towel_door_row', name: 'Doorframe Towel Row', tag: 'Equipment-Free', muscles: 'Lats, Grip' },
      { id: 'one_arm_row', name: 'Single-Arm Archer Row', tag: 'Harder', muscles: 'Unilateral Pull' },
    ],
  },
  {
    id: 'pike_pushup',
    name: 'Elevated Pike Push-Up',
    tag: 'Vertical Press',
    muscles: 'Deltoids, Upper Traps, Triceps',
    img: '/poses/hspu.png',
    sets: [
      { set: 1, reps: 12, weight: 0, completed: false },
      { set: 2, reps: 12, weight: 0, completed: false },
      { set: 3, reps: 12, weight: 0, completed: false },
    ],
    instruction: 'Hips elevated in inverted V. Lower forehead in tripod trajectory forward, drive through palms.',
    alternatives: [
      { id: 'floor_pike', name: 'Flat Floor Pike Push-Up', tag: 'Easier', muscles: 'Front Shoulders' },
      { id: 'wall_hspu', name: 'Chest-to-Wall Handstand Push-Up', tag: 'Harder', muscles: 'Full Overhead Press' },
    ],
  },
  {
    id: 'hollow_body',
    name: 'Hollow Body Compression Hold',
    tag: 'Core Armor',
    muscles: 'Transverse Abdominis, Hip Flexors',
    img: '/poses/l_sit.png',
    sets: [
      { set: 1, reps: 45, weight: 0, completed: false },
      { set: 2, reps: 45, weight: 0, completed: false },
      { set: 3, reps: 45, weight: 0, completed: false },
    ],
    instruction: 'Press lumbar spine into floor with zero gap. Point toes and brace core like iron.',
    alternatives: [
      { id: 'tuck_hollow', name: 'Tuck Knee Hollow Hold', tag: 'Easier', muscles: 'Lower Abs' },
      { id: 'hollow_rock', name: 'Dynamic Hollow Body Rocks', tag: 'Harder', muscles: 'Full Core Stability' },
    ],
  },
];

export const FactionWorkoutView: React.FC<FactionWorkoutViewProps> = ({
  user: _user,
  onBack,
  onWorkoutComplete,
}) => {
  // Week Strip State (#12)
  const [selectedDayIdx, setSelectedDayIdx] = useState(3); // Thursday default
  const weekDays = [
    { day: 'Mon', date: 20, isCompleted: true, isLocked: false },
    { day: 'Tue', date: 21, isCompleted: true, isLocked: false },
    { day: 'Wed', date: 22, isCompleted: false, isLocked: false },
    { day: 'Thu', date: 23, isToday: true, isCompleted: false, isLocked: false },
    { day: 'Fri', date: 24, isFuture: true, isCompleted: false, isLocked: true },
    { day: 'Sat', date: 25, isFuture: true, isCompleted: false, isLocked: true },
    { day: 'Sun', date: 26, isFuture: true, isCompleted: false, isLocked: true },
  ];

  // Exercises list state with swap capability
  const [exercises, setExercises] = useState<Exercise[]>(INITIAL_EXERCISES);

  // Kebab Menu & Modals State
  const [showKebabMenu, setShowKebabMenu] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [userEquipment, setUserEquipment] = useState<string[]>([
    'Pull-Up Bar',
    'Parallettes',
    'Resistance Bands',
  ]);

  // Exercise Swap Sheet State (#32–#34)
  const [swappingExercise, setSwappingExercise] = useState<Exercise | null>(null);

  // Rest Timer Modal (#37, #38)
  const [showRestModal, setShowRestModal] = useState(false);
  const [restDuration, setRestDuration] = useState(45);

  // 6-Step Coach-Mark Tour State (#12–#15)
  const [coachMarkStep, setCoachMarkStep] = useState<number | null>(null);

  const completedSetsCount = exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );
  const totalSetsCount = exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const allCompleted = totalSetsCount > 0 && completedSetsCount === totalSetsCount;

  // Mark all exercises completed ("Complete All" sticky button)
  const handleCompleteAll = () => {
    audioEngine.playSuccessFanfare();
    setExercises((prev) =>
      prev.map((ex) => ({
        ...ex,
        sets: ex.sets.map((s) => ({ ...s, completed: true })),
      }))
    );
    if (onWorkoutComplete) onWorkoutComplete();
  };

  // Toggle single set completion
  const handleToggleSet = (exerciseId: string, setNumber: number) => {
    audioEngine.playTone(440, 0.08, 'sine');
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) =>
            s.set === setNumber ? { ...s, completed: !s.completed } : s
          ),
        };
      })
    );
  };

  // Swap exercise action (#32–#34)
  const handleSwapExercise = (alt: ExerciseAlternative) => {
    if (!swappingExercise) return;
    audioEngine.playChime();
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== swappingExercise.id) return ex;
        return {
          ...ex,
          id: alt.id,
          name: alt.name,
          tag: alt.tag,
          muscles: alt.muscles,
        };
      })
    );
    setSwappingExercise(null);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F7F7] text-[#111111] max-w-[430px] mx-auto font-sans select-none pb-28 relative">
      
      {/* ---------------------------------------------------- */}
      {/* 1. APP BAR (#12)                                     */}
      {/* Back arrow, title "Today's Workout", search, kebab   */}
      {/* ---------------------------------------------------- */}
      <header className="px-4 pt-3 pb-3 flex items-center justify-between sticky top-0 z-30 bg-[#F7F7F7]/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black shadow-xs cursor-pointer"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[18px] font-semibold text-[#111111]">
            Today's Workout
          </h1>
        </div>

        <div className="flex items-center gap-1.5 relative">
          <button
            type="button"
            onClick={() => alert('Search exercises: Push-up, Dips, Muscle-Up, Planche...')}
            className="w-9 h-9 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black shadow-xs cursor-pointer"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Kebab Menu Button (⋮) (#12) */}
          <button
            type="button"
            onClick={() => {
              setShowKebabMenu(!showKebabMenu);
              audioEngine.playTone(320, 0.08, 'sine');
            }}
            className="w-9 h-9 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black shadow-xs cursor-pointer"
            aria-label="More options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {/* KEBAB MENU OVERFLOW POPOVER (#12) */}
          {showKebabMenu && (
            <div className="absolute right-0 top-11 w-56 bg-white rounded-[20px] p-2 shadow-2xl border border-slate-200 z-50 animate-in fade-in zoom-in-95 duration-150">
              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  alert('Edit Workout Days: Monday, Wednesday, Friday, Saturday selected.');
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <Calendar className="w-4 h-4 text-slate-500" />
                <span>Edit Workout Days</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  setShowEquipmentModal(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <Settings className="w-4 h-4 text-slate-500" />
                <span>Edit Workout Preferences</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  alert('Workout Goal: Full Planche & Muscle-Up.');
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <Target className="w-4 h-4 text-slate-500" />
                <span>Workout Goal</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  alert('History: 14 workouts completed in SQLite.');
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <History className="w-4 h-4 text-slate-500" />
                <span>History</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  setCoachMarkStep(1); // Start Coach-Mark Tour!
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <BookOpen className="w-4 h-4 text-purple-600" />
                <span>User Guide (Tour)</span>
              </button>

              <div className="h-px bg-slate-100 my-1" />

              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  setShowLanguageModal(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <Globe className="w-4 h-4 text-[#ED1C24]" />
                <span>Change Language</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ---------------------------------------------------- */}
      {/* 2. MONTH LABEL & WEEK STRIP (#12)                    */}
      {/* Blue pill for selected day, locked future days       */}
      {/* ---------------------------------------------------- */}
      <div className="px-4 pt-3 pb-2">
        <div className="flex items-center justify-between text-xs font-medium text-[#9A9A9A] mb-2 px-1">
          <span>November 2026</span>
          <span className="text-[#2563EB] font-bold">Week 4</span>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((d, idx) => {
            const isSelected = selectedDayIdx === idx;
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => {
                  if (d.isLocked) {
                    alert('Future day workouts unlock automatically on that date or with KAI Mastery Pro.');
                    return;
                  }
                  setSelectedDayIdx(idx);
                  audioEngine.playTone(350, 0.08, 'sine');
                }}
                className={`py-2.5 rounded-[18px] flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-[#2563EB] text-white shadow-md scale-[1.02]'
                    : 'bg-white text-slate-700 border border-[#E5E5E5] shadow-xs hover:border-slate-300'
                }`}
              >
                <span className={`text-[11px] font-medium ${isSelected ? 'text-blue-100' : 'text-[#9A9A9A]'}`}>
                  {d.day}
                </span>

                <div className="mt-1 flex items-center justify-center">
                  {d.isLocked ? (
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <span className="text-[14px] font-bold">
                      {d.date}
                    </span>
                  )}
                </div>

                {/* Tiny dot beneath selected day (#12) */}
                {isSelected && (
                  <div className="w-1.5 h-1.5 rounded-full bg-white mt-1" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 space-y-4 pt-2">
        
        {/* ---------------------------------------------------- */}
        {/* 3. WORKOUT PROGRESS STAT ROW (#12)                   */}
        {/* "0 / 8" in blue, thin bar, 35 min · 8 Ex · 211 kcal  */}
        {/* ---------------------------------------------------- */}
        <div className="p-4 rounded-[22px] bg-white border border-[#E5E5E5] shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <span className="text-slate-800">Workout Progress</span>
            <span className="text-[#2563EB] font-bold">
              {completedSetsCount} / {totalSetsCount} Sets
            </span>
          </div>

          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-3">
            <div
              className="bg-[#2563EB] h-full transition-all duration-500 rounded-full"
              style={{
                width: `${totalSetsCount > 0 ? (completedSetsCount / totalSetsCount) * 100 : 0}%`,
              }}
            />
          </div>

          <div className="flex items-center justify-around text-[12px] font-medium text-slate-500 pt-1 border-t border-slate-100">
            <span className="flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5 text-blue-600" />
              <span>35 min</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Dumbbell className="w-3.5 h-3.5 text-purple-600" />
              <span>{exercises.length} Exercises</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>211 kcal</span>
            </span>
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 4. EQUIPMENT CARD (#16)                              */}
        {/* Lavender card with purple icon, "Add" pill button    */}
        {/* ---------------------------------------------------- */}
        <div
          onClick={() => setShowEquipmentModal(true)}
          className="p-4 rounded-[22px] bg-[#FAF5FF] border border-purple-200/80 flex items-center justify-between transition-all cursor-pointer shadow-xs hover:border-purple-300"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#6C5CE7] text-white flex items-center justify-center text-lg shadow-xs">
              ⚡
            </div>
            <div>
              <div className="text-[14px] font-bold text-[#111111]">
                Calisthenics Equipment ({userEquipment.length})
              </div>
              <div className="text-[12px] text-slate-500">
                We'll personalise your workouts around it
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="px-3 py-1 rounded-full bg-[#6C5CE7] text-white text-[11px] font-bold shadow-xs">
              Add
            </span>
            <ChevronRight className="w-4 h-4 text-purple-600" />
          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 5. WARM-UP CARD (#32)                                */}
        {/* 2 min · 2 Exercises, blue "Start" button             */}
        {/* ---------------------------------------------------- */}
        <div className="p-4 rounded-[22px] bg-white border border-[#E5E5E5] flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-2xl">
              🔥
            </div>
            <div>
              <div className="text-[14px] font-bold text-[#111111]">
                Warm-Up Routine
              </div>
              <div className="text-[11px] text-slate-500">
                2 min • 2 Exercises • Wrist & shoulder primer
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playChime();
              setShowRestModal(true);
            }}
            className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white text-[12px] font-bold shadow-xs hover:opacity-95 cursor-pointer flex items-center gap-1"
          >
            <span>Start</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 6. SECTION ROW: HOME WORKOUT WITH "+ ADD" CHIP (#33)  */}
        {/* ---------------------------------------------------- */}
        <div className="flex items-center justify-between pt-1">
          <h2 className="text-[17px] font-bold text-[#111111] tracking-tight">
            Home Calisthenics Routine
          </h2>
          <button
            type="button"
            onClick={() => {
              alert('Add extra exercise: Choose from Pull-ups, Front Lever, or Muscle-Up drills.');
            }}
            className="px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-[11px] font-bold hover:bg-blue-100 transition-colors cursor-pointer flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 7. EXERCISE TIMELINE RAIL (#33, #34)                 */}
        {/* Vertical gray rail, circular nodes, mini set tables  */}
        {/* ---------------------------------------------------- */}
        <div className="relative pl-6 space-y-4">
          
          {/* Vertical Connecting Rail Line */}
          <div className="absolute left-2.5 top-3 bottom-3 w-0.5 bg-slate-200 pointer-events-none" />

          {exercises.map((ex) => {
            const isExDone = ex.sets.every((s) => s.completed);

            return (
              <div key={ex.id} className="relative">
                
                {/* Timeline Circular Node on Left (#33) */}
                <div
                  className={`absolute -left-6 top-6 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    isExDone
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'bg-white border-[#ED1C24] text-[#ED1C24]'
                  }`}
                >
                  {isExDone ? (
                    <Check className="w-3 h-3 stroke-[3]" />
                  ) : (
                    <div className="w-1.5 h-1.5 rounded-full bg-[#ED1C24]" />
                  )}
                </div>

                {/* White Exercise Card (#33) */}
                <div className="p-4 rounded-[22px] bg-white border border-[#E5E5E5] shadow-xs hover:border-slate-300 transition-all">
                  
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-3">
                      {/* Left Thumbnail (Teal Anatomy / Calisthenics Silhouette) */}
                      <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center p-1.5 shadow-xs shrink-0">
                        <img
                          src={ex.img}
                          alt={ex.name}
                          className="max-h-full max-w-full object-contain filter drop-shadow-xs"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>

                      <div>
                        <h3 className="font-bold text-[14px] text-[#111111] leading-snug">
                          {ex.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] text-[10px] font-bold">
                            {ex.tag}
                          </span>
                          <span className="text-[11px] text-[#9A9A9A] line-clamp-1">
                            {ex.muscles}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ⋮ Menu Button -> Opens Exercise Alternatives Swap Sheet (#32–#34) */}
                    <button
                      type="button"
                      onClick={() => setSwappingExercise(ex)}
                      className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-black cursor-pointer shrink-0"
                      aria-label="Exercise alternatives"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Mini Sets Table: Set | Reps | Weight (#33) */}
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5 mb-3">
                    <div className="grid grid-cols-4 text-[11px] font-bold text-[#9A9A9A] uppercase tracking-wider mb-1 px-2">
                      <span>Set</span>
                      <span className="text-center">Reps</span>
                      <span className="text-center">Weight</span>
                      <span className="text-right">Done</span>
                    </div>

                    <div className="space-y-1">
                      {ex.sets.map((s) => (
                        <div
                          key={s.set}
                          onClick={() => handleToggleSet(ex.id, s.set)}
                          className={`grid grid-cols-4 items-center text-xs py-1.5 px-2 rounded-lg cursor-pointer transition-colors ${
                            s.completed ? 'bg-emerald-50 text-emerald-800 font-bold' : 'hover:bg-white text-slate-700'
                          }`}
                        >
                          <span className="font-semibold">{s.set}</span>
                          <span className="text-center font-bold">{s.reps}x</span>
                          <span className="text-center text-slate-400 font-medium">0 KG</span>
                          <div className="flex justify-end">
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center ${
                                s.completed ? 'bg-emerald-500 text-white' : 'border border-slate-300'
                              }`}
                            >
                              {s.completed && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Blue Full-Width "Start Now" Button (#33) */}
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playTone(400, 0.1, 'sine');
                      setShowRestModal(true);
                    }}
                    className="w-full h-[44px] rounded-[16px] bg-[#2563EB] hover:bg-blue-700 active:scale-[0.99] text-white text-[14px] font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Start Now</span>
                  </button>

                </div>
              </div>
            );
          })}
        </div>

        {/* ---------------------------------------------------- */}
        {/* 8. COOL-DOWN ROUTINE CARD (#32)                      */}
        {/* Mirrored at end of list                              */}
        {/* ---------------------------------------------------- */}
        <div className="p-4 rounded-[22px] bg-white border border-[#E5E5E5] flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-2xl">
              🧘
            </div>
            <div>
              <div className="text-[14px] font-bold text-[#111111]">
                Cool-Down & Decompression
              </div>
              <div className="text-[11px] text-slate-500">
                3 min • Shoulder & wrist stretching recovery
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playChime();
              alert('Cool-down session completed. Your muscles and nervous system thank you!');
            }}
            className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white text-[12px] font-bold shadow-xs hover:opacity-95 cursor-pointer flex items-center gap-1"
          >
            <span>Start</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 9. DARK PREMIUM BANNER (#18, #46)                    */}
        {/* ---------------------------------------------------- */}
        <div className="p-4 rounded-[22px] bg-[#0B0B0B] text-white shadow-xl relative overflow-hidden border border-amber-500/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 text-[#FFD600] flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 fill-[#FFD600]" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFD600]">
                TIER 1–17 FULL VAULT ACCESS
              </span>
              <p className="text-[13px] font-bold text-white mt-0.5">
                Unlock all custom calisthenics levers & video cues for ₹599/yr
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* ---------------------------------------------------- */}
      {/* 10. STICKY BLACK "COMPLETE ALL" BUTTON               */}
      {/* Pinned above bottom tab bar                          */}
      {/* ---------------------------------------------------- */}
      <div className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom,16px))] left-0 right-0 max-w-[430px] mx-auto px-4 z-30">
        <button
          type="button"
          onClick={handleCompleteAll}
          className={`w-full h-[56px] rounded-[20px] text-white text-[17px] font-semibold shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
            allCompleted
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-[#111111] hover:bg-black active:scale-[0.99]'
          }`}
        >
          {allCompleted ? (
            <>
              <Check className="w-5 h-5 stroke-[2.5]" />
              <span>All Workouts Completed!</span>
            </>
          ) : (
            <>
              <RotateCcw className="w-4 h-4" />
              <span>Complete All</span>
            </>
          )}
        </button>
      </div>

      {/* ---------------------------------------------------- */}
      {/* 11. EXERCISE ALTERNATIVES SWAP SHEET (#32–#34)       */}
      {/* ---------------------------------------------------- */}
      {swappingExercise && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#111111]">
                  Replace Exercise
                </h3>
                <span className="text-xs text-[#9A9A9A]">
                  Current: {swappingExercise.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSwappingExercise(null)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Alternatives List (#32–#34) */}
            <div className="space-y-2.5 mb-6 max-h-[300px] overflow-y-auto pr-1">
              {swappingExercise.alternatives.map((alt) => (
                <div
                  key={alt.id}
                  onClick={() => handleSwapExercise(alt)}
                  className="p-3.5 rounded-2xl border border-[#E5E5E5] hover:border-[#2563EB] bg-slate-50/70 hover:bg-blue-50/40 flex items-center justify-between transition-all cursor-pointer group"
                >
                  <div>
                    <div className="font-bold text-sm text-[#111111] group-hover:text-[#2563EB]">
                      {alt.name}
                    </div>
                    <div className="text-xs text-[#9A9A9A] mt-0.5">
                      {alt.muscles}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      alt.tag === 'Easier'
                        ? 'bg-emerald-100 text-emerald-800'
                        : alt.tag === 'Harder'
                        ? 'bg-red-100 text-[#ED1C24]'
                        : 'bg-purple-100 text-[#6C5CE7]'
                    }`}
                  >
                    {alt.tag}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSwappingExercise(null)}
              className="w-full h-[52px] rounded-[18px] bg-[#111111] text-white text-[15px] font-semibold cursor-pointer"
            >
              Keep Current Exercise
            </button>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 12. LANGUAGE SWITCH MODAL (#16)                      */}
      {/* ---------------------------------------------------- */}
      {showLanguageModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#ED1C24]" />
                <h3 className="text-lg font-bold text-[#111111]">
                  Choose Language
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLanguageModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 mb-6">
              {[
                { code: 'English', label: 'English', native: 'English' },
                { code: 'Hindi', label: 'Hindi', native: 'हिंदी' },
                { code: 'Telugu', label: 'Telugu', native: 'తెలుగు' },
                { code: 'Spanish', label: 'Spanish', native: 'Español' },
              ].map((lang) => {
                const isSelected = selectedLanguage === lang.code;
                return (
                  <div
                    key={lang.code}
                    onClick={() => setSelectedLanguage(lang.code)}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#ED1C24] bg-red-50/60'
                        : 'border-[#E5E5E5] bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <span className="font-bold text-sm text-[#111111]">{lang.label}</span>
                      <span className="text-xs text-slate-400 ml-2">({lang.native})</span>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        isSelected ? 'bg-[#ED1C24] text-white' : 'border border-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playChime();
                setShowLanguageModal(false);
              }}
              className="w-full h-[52px] rounded-[18px] bg-[#111111] text-white text-[16px] font-semibold cursor-pointer"
            >
              Save Language
            </button>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 13. EQUIPMENT DRAWER MODAL (#16)                     */}
      {/* ---------------------------------------------------- */}
      {showEquipmentModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#111111]">
                Calisthenics Gear Setup
              </h3>
              <button
                type="button"
                onClick={() => setShowEquipmentModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 mb-6">
              {[
                'Pull-Up Bar',
                'Parallettes / Dip Handles',
                'Gymnastic Rings',
                'Resistance Bands',
                'Dip Station',
                'Floor / Zero Equipment',
              ].map((item) => {
                const isSelected = userEquipment.includes(item);
                return (
                  <div
                    key={item}
                    onClick={() => {
                      setUserEquipment((prev) =>
                        prev.includes(item)
                          ? prev.filter((i) => i !== item)
                          : [...prev, item]
                      );
                    }}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#6C5CE7] bg-purple-50/60'
                        : 'border-[#E5E5E5] bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="font-bold text-sm text-[#111111]">{item}</span>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        isSelected ? 'bg-[#6C5CE7] text-white' : 'border border-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowEquipmentModal(false)}
              className="w-full h-[52px] rounded-[18px] bg-[#111111] text-white text-[16px] font-semibold cursor-pointer"
            >
              Update Equipment
            </button>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 14. 6-STEP INTERACTIVE COACH-MARK TOUR (#12–#15)     */}
      {/* Guided tooltips with spotlight & 6 dots              */}
      {/* ---------------------------------------------------- */}
      {coachMarkStep !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in select-none">
          <div className="w-full max-w-[360px] bg-white rounded-[26px] p-6 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
            
            {/* Step Icon in black circle (#13) */}
            <div className="w-12 h-12 rounded-full bg-[#111111] text-white flex items-center justify-center mb-4 shadow-sm">
              {coachMarkStep === 1 && <MoreVertical className="w-6 h-6" />}
              {coachMarkStep === 2 && <Calendar className="w-6 h-6" />}
              {coachMarkStep === 3 && <Flame className="w-6 h-6 text-amber-400" />}
              {coachMarkStep === 4 && <Settings className="w-6 h-6" />}
              {coachMarkStep === 5 && <Dumbbell className="w-6 h-6 text-purple-400" />}
              {coachMarkStep === 6 && <RotateCcw className="w-6 h-6 text-emerald-400" />}
            </div>

            {/* Title & Description */}
            <h4 className="text-[18px] font-bold text-[#111111] mb-1">
              {coachMarkStep === 1 && '1. Kebab Overflow Menu'}
              {coachMarkStep === 2 && '2. Workout Week Strip'}
              {coachMarkStep === 3 && '3. Warm-Up & Recovery'}
              {coachMarkStep === 4 && '4. Gear Personalization'}
              {coachMarkStep === 5 && '5. Exercise Rail & Sets'}
              {coachMarkStep === 6 && '6. Complete All & Logging'}
            </h4>
            <p className="text-[13px] text-[#9A9A9A] leading-relaxed mb-6">
              {coachMarkStep === 1 && 'Access workout settings, language changes, historical charts, and goal adjustments anytime from this menu.'}
              {coachMarkStep === 2 && 'Switch days of the week. Days with completed workouts show red rings, while future days remain locked.'}
              {coachMarkStep === 3 && 'Prepare your wrist and shoulder tendons with a 2-minute dynamic mobility sequence before heavy holds.'}
              {coachMarkStep === 4 && 'Add or remove calisthenics bars, parallettes, or gymnastic rings so workouts fit your current setup.'}
              {coachMarkStep === 5 && 'Track sets, reps, and tap the ⋮ menu on any card to swap progressions (Easier / Harder alternatives).'}
              {coachMarkStep === 6 && 'Press "Complete All" when finished to immediately log your session and update your streak.'}
            </p>

            {/* Pagination Dots (6 dots) (#13) */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5, 6].map((stepNo) => (
                  <div
                    key={stepNo}
                    className={`h-1.5 rounded-full transition-all ${
                      coachMarkStep === stepNo ? 'w-5 bg-[#111111]' : 'w-1.5 bg-slate-300'
                    }`}
                  />
                ))}
              </div>

              {/* Action Buttons: Skip & Next / Finish */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCoachMarkStep(null)}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTone(450, 0.08, 'sine');
                    if (coachMarkStep < 6) {
                      setCoachMarkStep(coachMarkStep + 1);
                    } else {
                      setCoachMarkStep(null);
                      audioEngine.playChime();
                    }
                  }}
                  className="px-4 py-1.5 rounded-full bg-[#111111] text-white text-xs font-bold shadow-xs hover:bg-black cursor-pointer"
                >
                  {coachMarkStep === 6 ? 'Got It' : 'Next'}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Rest Time Modal */}
      <RestTimeModal
        isOpen={showRestModal}
        onClose={() => setShowRestModal(false)}
        selectedSeconds={restDuration}
        onSelect={(sec) => setRestDuration(sec)}
      />

    </div>
  );
};
