import React, { useState, useEffect, useMemo } from 'react';
import {
  Droplets,
  Plus,
  RotateCcw,
  Bell,
  BellOff,
  Flame,
  ShieldCheck,
  Volume2,
  Sliders,
  X
} from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

interface HydrationTrackerProps {
  userWeightKg?: number;
  isCompact?: boolean;
  onClose?: () => void;
}

interface HydrationStorage {
  date: string;
  currentMl: number;
  goalMl: number;
  streak: number;
  lastDrinkTime?: string;
  remindersEnabled?: boolean;
}

const STORAGE_KEY = 'kai_mastery_hydration_data';

export const HydrationTracker: React.FC<HydrationTrackerProps> = ({
  userWeightKg = 70,
  isCompact = false,
  onClose
}) => {
  // Current date key YYYY-MM-DD
  const todayKey = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Calculate recommended default goal based on weight: 35ml/kg + 500ml for workout
  const recommendedGoal = useMemo(() => {
    const calculated = Math.round((userWeightKg * 35 + 500) / 250) * 250;
    return Math.max(2500, Math.min(4500, calculated));
  }, [userWeightKg]);

  const [currentMl, setCurrentMl] = useState(0);
  const [goalMl, setGoalMl] = useState(recommendedGoal);
  const [streak, setStreak] = useState(1);
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [customGoalInput, setCustomGoalInput] = useState(recommendedGoal.toString());
  const [recentAdd, setRecentAdd] = useState<number | null>(null);
  const [showAlertBanner, setShowAlertBanner] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: HydrationStorage = JSON.parse(saved);
        if (parsed.date === todayKey) {
          // Same day
          setCurrentMl(parsed.currentMl || 0);
          setGoalMl(parsed.goalMl || recommendedGoal);
          setStreak(parsed.streak || 1);
          setRemindersEnabled(!!parsed.remindersEnabled);
        } else {
          // New day: check if yesterday's goal was met to advance streak
          const prevGoalMet = parsed.currentMl >= parsed.goalMl;
          const nextStreak = prevGoalMet ? (parsed.streak || 1) + 1 : 1;
          setCurrentMl(0);
          setGoalMl(parsed.goalMl || recommendedGoal);
          setStreak(nextStreak);
          setRemindersEnabled(!!parsed.remindersEnabled);
          
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              date: todayKey,
              currentMl: 0,
              goalMl: parsed.goalMl || recommendedGoal,
              streak: nextStreak,
              remindersEnabled: !!parsed.remindersEnabled
            })
          );
        }
      } else {
        // Initial setup
        setGoalMl(recommendedGoal);
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            date: todayKey,
            currentMl: 0,
            goalMl: recommendedGoal,
            streak: 1,
            remindersEnabled: false
          })
        );
      }
    } catch (_) {}
  }, [todayKey, recommendedGoal]);

  // Periodic Hydration Reminder Engine (Every 45 mins if enabled)
  useEffect(() => {
    if (!remindersEnabled) return;

    const interval = setInterval(() => {
      setShowAlertBanner(true);
      audioEngine.playWaterDrop();
      audioEngine.speakKai('Tendon hydration alert. Drink water to protect joint elasticity.');
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification('💧 Kai Tendon Hydration Alert', {
          body: 'Time to drink 250ml water! Maintain collagen elasticity.',
          icon: '/icon-192.png'
        });
      }
    }, 45 * 60 * 1000);

    return () => clearInterval(interval);
  }, [remindersEnabled]);

  // Persist updates
  const saveState = (newMl: number, newGoal: number, newReminders: boolean, newStreak: number) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          date: todayKey,
          currentMl: newMl,
          goalMl: newGoal,
          streak: newStreak,
          remindersEnabled: newReminders,
          lastDrinkTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        })
      );
    } catch (_) {}
  };

  const percentage = Math.min(100, Math.round((currentMl / goalMl) * 100));

  // Circular progress math (radius 80, circumference 502.65)
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const handleAddWater = (amount: number) => {
    const next = Math.max(0, currentMl + amount);
    const wasBelow = currentMl < goalMl;
    const nowAbove = next >= goalMl;

    setCurrentMl(next);
    setRecentAdd(amount);
    setTimeout(() => setRecentAdd(null), 1200);

    audioEngine.playWaterDrop();

    if (wasBelow && nowAbove) {
      setTimeout(() => {
        audioEngine.playWaterGoalComplete();
        audioEngine.speakKai('Daily hydration goal conquered. Your tendons and joints are fully protected.');
      }, 300);
    }

    saveState(next, goalMl, remindersEnabled, streak);
  };

  const handleReset = () => {
    setCurrentMl(0);
    saveState(0, goalMl, remindersEnabled, streak);
    audioEngine.playTone(300, 0.1, 'sine');
  };

  const handleSaveGoal = (target: number) => {
    const valid = Math.max(1500, Math.min(6000, target));
    setGoalMl(valid);
    setIsEditingGoal(false);
    saveState(currentMl, valid, remindersEnabled, streak);
    audioEngine.playTone(660, 0.1, 'triangle');
  };

  const toggleReminders = async () => {
    if (!remindersEnabled) {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          setRemindersEnabled(true);
          saveState(currentMl, goalMl, true, streak);
          audioEngine.speakKai('Water reminders active. I will remind you to hydrate your joints.');
          new Notification('Kai Mastery Hydration', {
            body: 'Hydration reminders enabled! Keep your joints fortified.',
            icon: '/icon-192.png'
          });
          return;
        }
      }
      setRemindersEnabled(true);
      saveState(currentMl, goalMl, true, streak);
      audioEngine.speakKai('Water reminders activated.');
    } else {
      setRemindersEnabled(false);
      saveState(currentMl, goalMl, false, streak);
    }
  };

  // Biomechanical tendon status insight based on percentage
  const tendonInsight = useMemo(() => {
    if (percentage === 0) {
      return {
        title: 'Morning Tendon Decompression',
        desc: 'Drink 500ml now to rehydrate spinal discs and activate blood flow.',
        color: 'text-slate-600',
        bg: 'bg-slate-50 border-slate-200'
      };
    }
    if (percentage < 35) {
      return {
        title: 'Collagen Elasticity Phase',
        desc: 'Sipping water steadily delivers synovial fluid to your elbow and shoulder capsules.',
        color: 'text-sky-700',
        bg: 'bg-sky-50 border-sky-200'
      };
    }
    if (percentage < 70) {
      return {
        title: 'Intracellular Force Protection',
        desc: 'Muscle cells are expanding. Optimal tendon compliance reduces strain by 30%.',
        color: 'text-indigo-700',
        bg: 'bg-indigo-50 border-indigo-200'
      };
    }
    if (percentage < 100) {
      return {
        title: 'Pre-Workout Volumization',
        desc: 'Almost at full hydration lock. Your joints are primed for explosive bodyweight power.',
        color: 'text-purple-700',
        bg: 'bg-purple-50 border-purple-200'
      };
    }
    return {
      title: 'Tendon Hydro-Mastery Achieved!',
      desc: '100% of daily hydration unlocked. Unbreakable joints and optimal recovery.',
      color: 'text-emerald-800',
      bg: 'bg-emerald-50 border-emerald-200'
    };
  }, [percentage]);

  return (
    <div className={`w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden text-left relative ${isCompact ? 'p-4 sm:p-5' : 'p-5 sm:p-7'}`}>
      
      {/* Background Subtle Wave Glow */}
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-sky-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-indigo-200/20 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#0EA5E9] to-[#38BDF8] flex items-center justify-center text-white shadow-md shadow-sky-500/25">
            <Droplets className="w-5 h-5 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-black text-slate-900 text-sm tracking-tight">TENDON HYDRATION</span>
              <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 font-extrabold text-[9px] uppercase tracking-wider">
                Joint Armor
              </span>
            </div>
            <span className="text-[10px] text-sky-600 block font-bold">
              Dynamic Daily Water Engine
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Daily Streak Badge */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-[10px] font-black">
            <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{streak}d Streak</span>
          </div>

          {/* Goal Settings Button */}
          <button
            type="button"
            onClick={() => setIsEditingGoal(!isEditingGoal)}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
            title="Adjust Daily Water Target"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Goal Customizer Inline Drawer */}
      {isEditingGoal && (
        <div className="mb-4 p-3.5 rounded-2xl bg-[#F0F9FF] border border-sky-200 space-y-2 relative z-10 animate-in fade-in duration-150">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
            <span>Set Daily Water Target</span>
            <span className="text-[10px] text-sky-700">Formula: {userWeightKg}kg × 35ml + 500ml</span>
          </div>
          
          <div className="flex gap-2">
            {[2500, 3000, 3500, 4000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleSaveGoal(preset)}
                className={`flex-1 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  goalMl === preset
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : 'bg-white text-slate-700 hover:bg-sky-100 border border-sky-100'
                }`}
              >
                {(preset / 1000).toFixed(1)}L
              </button>
            ))}
          </div>

          <div className="flex gap-2 pt-1">
            <input
              type="number"
              step="100"
              placeholder="Custom ml (e.g. 3200)"
              value={customGoalInput}
              onChange={(e) => setCustomGoalInput(e.target.value)}
              className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              onClick={() => handleSaveGoal(parseInt(customGoalInput, 10) || recommendedGoal)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
            >
              Set Goal
            </button>
          </div>
        </div>
      )}

      {/* Active Hydration Alert Banner */}
      {showAlertBanner && (
        <div className="mb-4 p-3.5 rounded-2xl bg-gradient-to-r from-sky-500 via-blue-600 to-sky-600 text-white shadow-lg flex items-center justify-between gap-3 relative z-10 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Droplets className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider block text-sky-100">
                Tendon Hydration Alert
              </span>
              <p className="text-xs font-bold leading-tight">
                Drink 250ml water now to maintain joint collagen elasticity!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                handleAddWater(250);
                setShowAlertBanner(false);
              }}
              className="px-3 py-1.5 rounded-xl bg-white text-sky-800 font-black text-xs shadow hover:bg-sky-50 transition-all cursor-pointer"
            >
              Drink 250ml
            </button>
            <button
              onClick={() => setShowAlertBanner(false)}
              className="p-1 text-white/80 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Hydration Display: Circular Ring + Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center my-3 relative z-10">
        
        {/* Left: The Circular Water Ring Gauge */}
        <div className="sm:col-span-6 flex flex-col items-center justify-center">
          <div className="relative w-48 h-48 flex items-center justify-center">
            
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
              {/* Outer Track Ring */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                stroke="#E0F2FE"
                strokeWidth="14"
                fill="transparent"
              />

              {/* Animated Glowing Progress Ring */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                stroke="url(#kaiWaterGradient)"
                strokeWidth="14"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-700 ease-out"
                style={{
                  filter: percentage >= 100
                    ? 'drop-shadow(0 0 10px rgba(14, 165, 233, 0.6))'
                    : 'drop-shadow(0 2px 6px rgba(14, 165, 233, 0.3))'
                }}
              />

              {/* Gradient definition */}
              <defs>
                <linearGradient id="kaiWaterGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="50%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#0284C7" />
                </linearGradient>
              </defs>
            </svg>

            {/* Center Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
              
              {/* Animated Floating Bubbles */}
              <div className="relative mb-1">
                <Droplets className={`w-6 h-6 text-[#0284C7] fill-sky-200 transition-transform ${recentAdd ? 'scale-125 text-emerald-500' : ''}`} />
                {recentAdd && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-black text-emerald-600 animate-bounce">
                    +{recentAdd}
                  </span>
                )}
              </div>

              {/* Main Number */}
              <span className="text-2xl font-black text-slate-900 tracking-tight leading-none">
                {currentMl.toLocaleString()}
              </span>
              <span className="text-[11px] font-bold text-slate-400 mt-0.5">
                of {goalMl.toLocaleString()} ml
              </span>

              {/* Percentage Badge */}
              <div className="mt-1.5">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  percentage >= 100
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-sky-100 text-[#0284C7]'
                }`}>
                  {percentage}% Achieved
                </span>
              </div>

            </div>

          </div>
        </div>

        {/* Right: Quick-Log Actions & Stats */}
        <div className="sm:col-span-6 space-y-3">
          
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
            <span>One-Tap Quick Log:</span>
            {currentMl > 0 && (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleAddWater(-250)}
                  className="text-[10px] text-slate-400 hover:text-rose-500 font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Undo (-250ml)</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-[10px] text-slate-400 hover:text-rose-500 font-bold transition-colors cursor-pointer"
                  title="Reset daily water count"
                >
                  Reset
                </button>
              </div>
            )}
          </div>

          {/* Quick-Log Intake Buttons */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { ml: 250, label: 'Glass', icon: '🥛' },
              { ml: 500, label: 'Bottle', icon: '🍶' },
              { ml: 750, label: 'Shaker', icon: '🥤' },
              { ml: 1000, label: 'Jug', icon: '💧' }
            ].map((item) => (
              <button
                key={item.ml}
                type="button"
                onClick={() => handleAddWater(item.ml)}
                className="p-2.5 rounded-2xl bg-[#F0F9FF] border-2 border-sky-100 hover:border-sky-300 hover:bg-sky-100/60 active:scale-95 transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-base group-hover:scale-110 transition-transform">{item.icon}</span>
                  <div className="text-left">
                    <span className="text-xs font-black text-slate-900 block leading-none">
                      +{item.ml} ml
                    </span>
                    <span className="text-[9px] font-bold text-slate-400">
                      {item.label}
                    </span>
                  </div>
                </div>
                <div className="w-5 h-5 rounded-full bg-white text-sky-600 flex items-center justify-center shadow-xs">
                  <Plus className="w-3 h-3 stroke-[3]" />
                </div>
              </button>
            ))}
          </div>

          {/* Daily Milestone Status Banner */}
          <div className={`p-3 rounded-2xl border ${tendonInsight.bg} transition-all`}>
            <div className="flex items-center gap-1.5 mb-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
              <span className={`text-[10px] font-black uppercase tracking-wider ${tendonInsight.color}`}>
                {tendonInsight.title}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 font-medium leading-snug">
              {tendonInsight.desc}
            </p>
          </div>

        </div>

      </div>

      {/* Bottom Controls: Notifications Toggle + Kai Audio Voice */}
      <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between text-xs relative z-10">
        
        {/* Water Reminder Toggle & Test Alert */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleReminders}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
              remindersEnabled
                ? 'bg-sky-50 border-sky-300 text-sky-800'
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800'
            }`}
          >
            {remindersEnabled ? (
              <>
                <Bell className="w-3.5 h-3.5 text-sky-600 animate-bounce" />
                <span>Reminders ON</span>
              </>
            ) : (
              <>
                <BellOff className="w-3.5 h-3.5 text-slate-400" />
                <span>Enable Reminders</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowAlertBanner(true);
              audioEngine.playWaterDrop();
              audioEngine.speakKai('Tendon hydration alert. Drink water to protect joint elasticity.');
            }}
            title="Test Hydration Audio & Visual Alert"
            className="px-2 py-1.5 rounded-xl bg-slate-100 hover:bg-sky-100 text-slate-600 hover:text-sky-800 text-[10px] font-bold transition-colors cursor-pointer"
          >
            Test Alert 🔔
          </button>
        </div>

        {/* Coach Voice Feedback Button */}
        <button
          type="button"
          onClick={() => {
            audioEngine.speakKai(
              percentage >= 100
                ? 'Hydration master status. Your tendons are resilient and ready for maximum overload.'
                : `You are at ${percentage} percent of your daily water intake. Drink another glass to keep your joints lubricated.`
            );
          }}
          className="flex items-center gap-1 text-[11px] font-extrabold text-[#0284C7] hover:underline cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Kai Voice Check</span>
        </button>

      </div>

    </div>
  );
};

export default HydrationTracker;