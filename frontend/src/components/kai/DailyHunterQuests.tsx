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
    <div className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200 text-slate-900 shadow-sm relative overflow-hidden text-left">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-center text-[#7C3AED]">
            <Trophy className="w-4 h-4 text-[#7C3AED]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold tracking-tight text-slate-900 uppercase">
                DAILY OBJECTIVES
              </span>
              <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded bg-purple-50 text-[#7C3AED] border border-purple-200">
                DAILY GOALS
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-normal">
              Complete daily objectives to forge your tendon rank.
            </p>
          </div>
        </div>

        {/* Quest Counter Badge */}
        <div className="text-right">
          <span className="text-xs font-bold text-[#7C3AED] font-mono">
            {completedCount}/{quests.length}
          </span>
          <span className="text-[9px] text-slate-400 block uppercase font-medium">Cleared</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-100 mb-3.5 overflow-hidden">
        <div
          className="h-full bg-[#7C3AED] transition-all duration-500"
          style={{ width: `${(completedCount / quests.length) * 100}%` }}
        />
      </div>

      {/* All Cleared Banner */}
      {isAllClear && (
        <div className="mb-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-0.5 animate-in fade-in">
          <span className="text-xs font-bold text-emerald-800 flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>ALL OBJECTIVES CLEARED! (+250 XP BONUS)</span>
          </span>
          <p className="text-[10px] text-emerald-700 font-normal">
            Daily consistency bonuses applied to your profile.
          </p>
        </div>
      )}

      {/* Quest List */}
      <div className="space-y-2 relative z-10">
        {quests.map((quest) => (
          <div
            key={quest.id}
            onClick={() => toggleQuest(quest.id)}
            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
              quest.isCompleted
                ? 'bg-slate-50/60 border-slate-200 text-slate-500'
                : 'bg-slate-50 hover:bg-slate-100/80 border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  quest.isCompleted
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-600'
                    : 'bg-white border border-slate-200'
                }`}
              >
                {renderIcon(quest.iconType)}
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-xs font-bold tracking-tight ${
                      quest.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    {quest.title}
                  </span>
                  <span className="text-[9px] font-semibold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
                    +{quest.xpReward} XP
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 font-normal leading-tight mt-0.5">
                  {quest.desc}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              {quest.isCompleted ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <Circle className="w-5 h-5 text-slate-300 hover:text-slate-400" />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
