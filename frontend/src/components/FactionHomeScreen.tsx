import React, { useState } from 'react';
import {
  Bell,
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
  ArrowRight
} from 'lucide-react';
import type { User } from '../types';

interface FactionHomeScreenProps {
  user: User;
  onGoToWorkouts: () => void;
  onGoToDiet: () => void;
  onOpenUpgradeModal: () => void;
}

export const FactionHomeScreen: React.FC<FactionHomeScreenProps> = ({
  user,
  onGoToWorkouts,
  onGoToDiet,
  onOpenUpgradeModal,
}) => {
  const [workoutMode, setWorkoutMode] = useState<'Home' | 'Park'>('Home');
  const [selectedDayIdx, setSelectedDayIdx] = useState(3); // Thursday default
  const [waterLiters, setWaterLiters] = useState(1.25);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Generate 7 days for the current week ribbon
  const weekDays = [
    { day: 'Mon', date: 23, count: 1 },
    { day: 'Tue', date: 24, count: 1 },
    { day: 'Wed', date: 25, count: 0 },
    { day: 'Thu', date: 26, count: 0, isToday: true },
    { day: 'Fri', date: 27, count: 0 },
    { day: 'Sat', date: 28, count: 0 },
    { day: 'Sun', date: 29, count: 0 },
  ];

  const handleAddWater = () => {
    setWaterLiters((prev) => Math.min(4.0, Number((prev + 0.25).toFixed(2))));
  };

  const waterPercent = Math.min(100, Math.round((waterLiters / 3.0) * 100));

  return (
    <div className="w-full max-w-lg mx-auto bg-white min-h-screen pb-28 font-sans text-slate-900 select-none">
      
      {/* 1. TOP HEADER */}
      <header className="px-5 pt-4 pb-3 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-30 border-b border-slate-100">
        <div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-1.5">
            Hey, {user.name || 'Warrior'} 👋
          </h1>
          <button
            type="button"
            onClick={() => setWorkoutMode(workoutMode === 'Home' ? 'Park' : 'Home')}
            className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <span>Workout Mode: {workoutMode} Calisthenics</span>
            <Edit2 className="w-3 h-3 text-slate-400" />
          </button>
        </div>

        {/* Top Right Quick Controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 relative transition-colors"
          >
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-[#DC2626] absolute top-2 right-2 ring-2 ring-white" />
          </button>

          <button
            type="button"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="px-2.5 py-1.5 rounded-full bg-slate-900 text-white flex items-center gap-1.5 text-xs font-bold shadow-xs hover:bg-black transition-colors"
          >
            {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => alert('KAI Mastery Help: Complete 1 full skill workout daily to advance along the 17-tier tendon ladder.')}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="px-5 space-y-6 pt-4">

        {/* 2. CHALLENGES CAROUSEL */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              Skill Accelerators
            </h2>
            <button
              type="button"
              onClick={onGoToWorkouts}
              className="text-xs font-extrabold text-[#DC2626] hover:underline"
            >
              See All
            </button>
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
            {/* Tier 4 Card: Planche & Iron Cross */}
            <div className="min-w-[280px] sm:min-w-[310px] p-5 rounded-3xl bg-gradient-to-br from-black via-slate-900 to-black border border-[#FF6B00]/30 text-white shadow-xl shadow-[#FF6B00]/15 relative overflow-hidden flex flex-col justify-between shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FF6B00]/20 text-[#FF6B00] border border-[#FF6B00]/30">
                  TIERS 13–17
                </span>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#FF6B00] text-black shadow-xs">
                  APEX GODS
                </span>
              </div>

              <div className="my-5">
                <h3 className="text-xl font-black leading-tight tracking-tight">
                  FULL PLANCHE &<br />IRON CROSS
                </h3>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mt-2">
                  <span>Anti-Gravity Levers</span>
                  <span className="text-[#FF6B00] font-black">Level 13+</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-[#FF6B00] h-full w-[25%]" />
                </div>
              </div>

              <button
                type="button"
                onClick={onGoToWorkouts}
                className="w-full py-2.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] text-black font-black text-xs tracking-wider uppercase shadow-md transition-all cursor-pointer"
              >
                Train Apex Tier →
              </button>
            </div>

            {/* Tier 3 Card: Muscle-Up & Back Lever */}
            <div className="min-w-[280px] sm:min-w-[310px] p-5 rounded-3xl bg-gradient-to-br from-slate-900 via-orange-950/40 to-black border border-orange-500/20 text-white shadow-xl relative overflow-hidden flex flex-col justify-between shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400">
                  TIERS 9–12
                </span>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-orange-500 text-black shadow-xs">
                  BREAKERS
                </span>
              </div>

              <div className="my-5">
                <h3 className="text-xl font-black leading-tight tracking-tight">
                  BAR MUSCLE-UP &<br />BACK LEVER
                </h3>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mt-2">
                  <span>Explosive Transition</span>
                  <span className="text-orange-400 font-black">Level 9+</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-orange-500 h-full w-[50%]" />
                </div>
              </div>

              <button
                type="button"
                onClick={onGoToWorkouts}
                className="w-full py-2.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-black text-xs tracking-wider uppercase shadow-md transition-all cursor-pointer"
              >
                Train Breakers Tier →
              </button>
            </div>

            {/* Tier 2 Card: Handstand & Dips */}
            <div className="min-w-[280px] sm:min-w-[310px] p-5 rounded-3xl bg-gradient-to-br from-blue-950 via-slate-900 to-black border border-blue-500/20 text-white shadow-xl relative overflow-hidden flex flex-col justify-between shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400">
                  TIERS 5–8
                </span>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-500 text-white shadow-xs">
                  ASCENDED
                </span>
              </div>

              <div className="my-5">
                <h3 className="text-xl font-black leading-tight tracking-tight">
                  HANDSTAND &<br />PARALLEL DIPS
                </h3>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mt-2">
                  <span>Vertical Balance</span>
                  <span className="text-blue-400 font-black">Level 5+</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-blue-500 h-full w-[65%]" />
                </div>
              </div>

              <button
                type="button"
                onClick={onGoToWorkouts}
                className="w-full py-2.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-black text-xs tracking-wider uppercase shadow-md transition-all cursor-pointer"
              >
                Train Ascended Tier →
              </button>
            </div>

            {/* Tier 1 Card: Foundation Monks */}
            <div className="min-w-[280px] sm:min-w-[310px] p-5 rounded-3xl bg-gradient-to-br from-red-950 via-slate-900 to-black border border-red-500/20 text-white shadow-xl relative overflow-hidden flex flex-col justify-between shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-400">
                  TIERS 1–4
                </span>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#DC2626] text-white shadow-xs">
                  MONKS
                </span>
              </div>

              <div className="my-5">
                <h3 className="text-xl font-black leading-tight tracking-tight">
                  CROW POSE &<br />STRICT PUSH-UPS
                </h3>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mt-2">
                  <span>Tendon Hardening</span>
                  <span className="text-red-400 font-black">Level 1+</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-[#DC2626] h-full w-[90%]" />
                </div>
              </div>

              <button
                type="button"
                onClick={onGoToWorkouts}
                className="w-full py-2.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-black text-xs tracking-wider uppercase shadow-md transition-all cursor-pointer"
              >
                Train Monks Tier →
              </button>
            </div>
          </div>
        </div>

        {/* 3. WEEKLY DATE RIBBON */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              Daily Fitness Report
            </h2>
            <button
              type="button"
              onClick={onGoToWorkouts}
              className="text-xs font-extrabold text-[#DC2626] hover:underline"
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
                  className={`py-3 rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-black text-white shadow-md scale-103'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/70'
                  }`}
                >
                  <span className={`text-[11px] font-bold ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                    {d.day}
                  </span>
                  <span className={`text-base font-black mt-0.5 ${
                    !isSelected && d.count > 0 ? 'w-6 h-6 rounded-full border border-[#DC2626] text-[#DC2626] flex items-center justify-center' : ''
                  }`}>
                    {d.date}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. TODAY WORKOUT HERO CARD */}
        <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200/90 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
              Today's Calisthenics
            </span>
            <span className="text-xs font-extrabold text-slate-700 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full shadow-xs">
              0 / 8 Skills
            </span>
          </div>

          <div className="flex items-center justify-between mt-2">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">
                {workoutMode} Calisthenics
              </h3>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[10px] font-extrabold">
                  📊 Intermediate
                </span>
                <span className="text-xs text-slate-500 font-semibold">
                  Tendon Armor & Pull Overload
                </span>
              </div>
            </div>

            {/* Visual Thumbnail */}
            <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shadow-xs overflow-hidden">
              <img
                src="/poses/kai_pushup_loop.gif"
                alt="Calisthenics workout"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          </div>

          {/* Metrics Row */}
          <div className="flex items-center gap-3 my-4 text-xs font-bold text-slate-700 border-t border-slate-200/60 pt-3">
            <span className="flex items-center gap-1">
              <Timer className="w-3.5 h-3.5 text-blue-600" />
              <span>35 Min</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Dumbbell className="w-3.5 h-3.5 text-purple-600" />
              <span>8 Skills</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>211 kcal</span>
            </span>
          </div>

          {/* Action Button */}
          <button
            type="button"
            onClick={onGoToWorkouts}
            className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-black text-sm tracking-wide shadow-md shadow-blue-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>Start Skill Workout</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 5. TODAY ACTIVITY (2-COLUMN CARDS) */}
        <div>
          <h2 className="text-base font-black text-slate-900 tracking-tight mb-3">
            Today Activity
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {/* Card 1: Workout */}
            <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200/80 flex flex-col items-center text-center justify-between">
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-2">
                <Dumbbell className="w-6 h-6" />
              </div>
              <div className="text-xs font-extrabold text-slate-500">
                Skills Completed
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight my-1">
                0 / 8
              </div>
              <button
                type="button"
                onClick={onGoToWorkouts}
                className="w-full py-2 rounded-xl bg-blue-600 text-white font-black text-xs hover:bg-blue-700 transition-all cursor-pointer mt-1"
              >
                Start Now
              </button>
            </div>

            {/* Card 2: Hydration */}
            <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200/80 flex flex-col items-center text-center justify-between">
              <div className="w-12 h-12 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center mb-2">
                <Droplets className="w-6 h-6 fill-cyan-500" />
              </div>
              <div className="text-xs font-extrabold text-slate-500">
                Water Intake
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight my-1">
                {waterLiters} / 3 L
              </div>
              <button
                type="button"
                onClick={handleAddWater}
                className="w-full py-2 rounded-xl bg-cyan-600 text-white font-black text-xs hover:bg-cyan-700 transition-all cursor-pointer mt-1 flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+250 ml</span>
              </button>
            </div>
          </div>
        </div>

        {/* 6. INSTANT HEALTHY MEALS CAROUSEL */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              Instant Athlete Meals
            </h2>
            <button
              type="button"
              onClick={onGoToDiet}
              className="text-xs font-extrabold text-[#DC2626] hover:underline"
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
                imgEmoji: '🥥'
              },
              {
                title: 'Banana Oats Pre-Workout',
                cals: '365 kcal',
                time: '5 Min',
                protein: '14g',
                carbs: '59g',
                fat: '10g',
                imgEmoji: '🍌'
              },
              {
                title: 'High-Protein Paneer Bowl',
                cals: '320 kcal',
                time: '10 Min',
                protein: '24g',
                carbs: '18g',
                fat: '12g',
                imgEmoji: '🥗'
              }
            ].map((meal) => (
              <div
                key={meal.title}
                onClick={onGoToDiet}
                className="min-w-[210px] p-4 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-all cursor-pointer shrink-0"
              >
                <div className="w-full h-24 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center text-4xl mb-3 shadow-xs">
                  {meal.imgEmoji}
                </div>
                <h4 className="font-extrabold text-slate-900 text-xs line-clamp-1 mb-1.5">
                  {meal.title}
                </h4>
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 mb-2">
                  <span>🔥 {meal.cals}</span>
                  <span>•</span>
                  <span>🕒 {meal.time}</span>
                </div>
                {/* Macro Pills */}
                <div className="flex gap-1.5">
                  <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 text-[10px] font-extrabold">
                    P: {meal.protein}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-extrabold">
                    C: {meal.carbs}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-amber-50 text-amber-700 text-[10px] font-extrabold">
                    F: {meal.fat}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 7. CALISTHENICS SKILLS CARDS */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              Calisthenics Skills
            </h2>
            <button
              type="button"
              onClick={onGoToWorkouts}
              className="text-xs font-extrabold text-[#FF6B00] hover:underline"
            >
              See All Skills
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {[
              { name: 'PLANCHE', sub: 'Anti-Gravity Push', icon: '🤸', level: 'Level 4' },
              { name: 'FRONT LEVER', sub: 'Straight-Arm Pull', icon: '🧗', level: 'Level 4' },
              { name: 'HANDSTAND', sub: 'Vertical Balance', icon: '🖐️', level: 'Level 2' },
              { name: 'MUSCLE-UP', sub: 'Bar Surge Transition', icon: '⚡', level: 'Level 3' },
              { name: 'HUMAN FLAG', sub: 'Lateral Core Tension', icon: '🚩', level: 'Level 4' },
              { name: 'V-SIT', sub: 'Active Compression', icon: '📐', level: 'Level 3' },
              { name: 'BACK LEVER', sub: 'Shoulder Tendon Armor', icon: '🦅', level: 'Level 3' },
              { name: 'IRON CROSS', sub: 'Gymnastic Ring Apex', icon: '⭕', level: 'Level 5' },
            ].map((skill) => (
              <div
                key={skill.name}
                onClick={onGoToWorkouts}
                className="min-w-[124px] p-4 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-[#FF6B00] flex flex-col items-center justify-center text-center transition-all cursor-pointer shrink-0 group hover:shadow-md"
              >
                <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{skill.icon}</div>
                <span className="text-xs font-black text-slate-900 tracking-wider">
                  {skill.name}
                </span>
                <span className="text-[10px] font-bold text-[#FF6B00] mt-0.5">
                  {skill.sub}
                </span>
                <span className="mt-1.5 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-600">
                  {skill.level}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 8. WATER INTAKE TRACKER WITH CIRCULAR DIAL */}
        <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-slate-900 text-sm tracking-tight flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-cyan-600 fill-cyan-600" />
              <span>Water Intake Tracker</span>
            </h3>
            <button
              type="button"
              onClick={handleAddWater}
              className="px-3 py-1 rounded-xl bg-black text-white text-xs font-extrabold hover:bg-slate-800 transition-all cursor-pointer"
            >
              + Enter Water
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-black text-slate-900 tracking-tight">
                {waterLiters} Liters
              </div>
              <div className="text-xs font-semibold text-slate-400 mt-0.5">
                Target: 3.0 Liters Daily
              </div>
            </div>

            {/* Circular Progress Ring */}
            <div className="relative w-20 h-20 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-200"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-cyan-500 transition-all duration-700"
                  strokeDasharray={`${waterPercent}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-xs font-black text-slate-900">{waterPercent}%</span>
                <span className="text-[9px] font-bold text-slate-400">Goal</span>
              </div>
            </div>
          </div>
        </div>

        {/* 9. PRO BANNER PROMO */}
        <div 
          onClick={onOpenUpgradeModal}
          className="p-5 rounded-3xl bg-black text-white shadow-xl shadow-black/20 relative overflow-hidden cursor-pointer hover:scale-101 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-2xl bg-amber-400/20 text-amber-400 flex items-center justify-center">
              <Crown className="w-5 h-5 fill-amber-400" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950">
              Limited Offer ₹599 / Year
            </span>
          </div>

          <h3 className="text-lg font-black leading-tight tracking-tight mb-2">
            Unlock Full Calisthenics Mastery Vault
          </h3>
          <p className="text-xs text-slate-400 font-semibold mb-4">
            Master Planche, Handstand & Muscle-Up with personalized form coaching.
          </p>

          <button
            type="button"
            className="w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs tracking-wider uppercase shadow-md flex items-center justify-center gap-1.5 transition-all"
          >
            <span>Upgrade Now</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
