import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Trophy,
  Zap,
  Droplets,
  Dumbbell,
  Utensils,
  Sparkles
} from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

export interface QuestItem {
  id: string;
  title: string;
  desc: string;
  iconType: 'workout' | 'water' | 'food' | 'core';
  xpReward: number;
  isCompleted: boolean;
}

const STORAGE_QUESTS_KEY = 'kai_mastery_daily_quests_v1';

interface DailyHunterQuestsProps {
  onXpEarned?: (xp: number) => void;
  waterLoggedMl?: number;
  workoutsLoggedToday?: number;
}

export const DailyHunterQuests: React.FC<DailyHunterQuestsProps> = ({
  onXpEarned,
  waterLoggedMl = 0,
  workoutsLoggedToday = 0
}) => {
  const todayDateStr = new Date().toISOString().split('T')[0];

  const defaultQuests: QuestItem[] = [
    {
      id: 'quest_workout',
      title: 'Combat Training: Complete Daily Session',
      desc: 'Complete at least 1 calisthenics routine or foundation session.',
      iconType: 'workout',
      xpReward: 100,
      isCompleted: workoutsLoggedToday > 0
    },
    {
      id: 'quest_water',
      title: 'Tendon Lubrication: Drink 2,500ml Water',
      desc: 'Protect joint collagen with steady intracellular hydration.',
      iconType: 'water',
      xpReward: 50,
      isCompleted: waterLoggedMl >= 2500
    },
    {
      id: 'quest_food',
      title: 'Clean Fuel: 0 Inflammatory Foods Logged',
      desc: 'Log today\'s fuel and apply clean swaps for processed snacks.',
      iconType: 'food',
      xpReward: 50,
      isCompleted: false
    },
    {
      id: 'quest_core',
      title: 'Iron Spine: 60s Hollow-Body Hold',
      desc: 'Flatten lumbar spine completely with posterior pelvic tilt.',
      iconType: 'core',
      xpReward: 50,
      isCompleted: false
    }
  ];

  const [quests, setQuests] = useState<QuestItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_QUESTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.date === todayDateStr && Array.isArray(parsed.quests)) {
          return parsed.quests;
        }
      }
    } catch (_) {}
    return defaultQuests;
  });

  const [allCompletedBanner, setAllCompletedBanner] = useState(false);

  // Sync automatic progress
  useEffect(() => {
    setQuests((prev) =>
      prev.map((q) => {
        if (q.id === 'quest_workout' && workoutsLoggedToday > 0 && !q.isCompleted) {
          return { ...q, isCompleted: true };
        }
        if (q.id === 'quest_water' && waterLoggedMl >= 2500 && !q.isCompleted) {
          return { ...q, isCompleted: true };
        }
        return q;
      })
    );
  }, [workoutsLoggedToday, waterLoggedMl]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_QUESTS_KEY,
        JSON.stringify({ date: todayDateStr, quests })
      );
    } catch (_) {}
  }, [quests, todayDateStr]);

  const completedCount = quests.filter((q) => q.isCompleted).length;
  const isAllClear = completedCount === quests.length;

  const toggleQuest = (id: string) => {
    setQuests((prev) =>
      prev.map((q) => {
        if (q.id === id) {
          const nextState = !q.isCompleted;
          if (nextState) {
            audioEngine.playTone(880, 0.15, 'triangle');
            if (onXpEarned) onXpEarned(q.xpReward);
          } else {
            audioEngine.playTone(440, 0.1, 'sine');
          }
          return { ...q, isCompleted: nextState };
        }
        return q;
      })
    );
  };

  useEffect(() => {
    if (isAllClear && !allCompletedBanner) {
      setAllCompletedBanner(true);
      audioEngine.playSuccessFanfare();
      audioEngine.speakKai('Daily system quests cleared! Outstanding hunter discipline.');
    }
  }, [isAllClear]);

  const renderIcon = (type: QuestItem['iconType']) => {
    switch (type) {
      case 'workout':
        return <Dumbbell className="w-4 h-4 text-rose-400" />;
      case 'water':
        return <Droplets className="w-4 h-4 text-sky-400" />;
      case 'food':
        return <Utensils className="w-4 h-4 text-amber-400" />;
      case 'core':
        return <Zap className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-[#0B0F19] border-2 border-purple-500/30 text-white shadow-xl relative overflow-hidden text-left">
      {/* Background Energy Glow */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300 shadow-md">
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black tracking-tight text-white uppercase">
                DAILY SYSTEM QUESTS
              </span>
              <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-purple-900/80 text-purple-300 border border-purple-500/30">
                SOLO HUNTER
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">
              Complete daily objectives to forge your tendon rank.
            </p>
          </div>
        </div>

        {/* Quest Counter Badge */}
        <div className="text-right">
          <span className="text-xs font-black text-amber-400 font-mono">
            {completedCount}/{quests.length}
          </span>
          <span className="text-[9px] text-slate-500 block uppercase font-bold">Cleared</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-800 mb-3.5 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 transition-all duration-500"
          style={{ width: `${(completedCount / quests.length) * 100}%` }}
        />
      </div>

      {/* All Cleared Banner */}
      {isAllClear && (
        <div className="mb-3 p-3 rounded-2xl bg-gradient-to-r from-amber-500/20 via-purple-500/20 to-emerald-500/20 border border-amber-400/40 text-center space-y-1 animate-in fade-in">
          <span className="text-xs font-black text-amber-300 flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>DAILY SYSTEM QUESTS CLEARED! (+250 XP BONUS)</span>
          </span>
          <p className="text-[10px] text-slate-300 font-medium">
            System reward distributed. You avoided the Penalty Zone.
          </p>
        </div>
      )}

      {/* Quest List */}
      <div className="space-y-2 relative z-10">
        {quests.map((quest) => (
          <div
            key={quest.id}
            onClick={() => toggleQuest(quest.id)}
            className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
              quest.isCompleted
                ? 'bg-slate-900/60 border-emerald-500/40 text-slate-300'
                : 'bg-slate-900/90 hover:bg-slate-800/90 border-slate-800 text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                  quest.isCompleted
                    ? 'bg-emerald-950/80 border border-emerald-500/40 text-emerald-400'
                    : 'bg-slate-800 border border-slate-700'
                }`}
              >
                {renderIcon(quest.iconType)}
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs font-black tracking-tight ${
                      quest.isCompleted ? 'line-through text-slate-400' : 'text-white'
                    }`}
                  >
                    {quest.title}
                  </span>
                  <span className="text-[9px] font-bold text-amber-400 bg-amber-950/50 px-1.5 py-0.2 rounded border border-amber-500/30">
                    +{quest.xpReward} XP
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium leading-tight mt-0.5">
                  {quest.desc}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              {quest.isCompleted ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-950" />
              ) : (
                <Circle className="w-5 h-5 text-slate-600 hover:text-slate-400" />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
