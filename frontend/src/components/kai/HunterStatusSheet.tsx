import React from 'react';
import type { User } from '../../types';
import { getHunterRank } from '../../content/hunterRank';
import {
  Award,
  CheckCircle2,
  Lock
} from 'lucide-react';

interface HunterStatusSheetProps {
  user: User;
  totalSessions?: number;
  masteredCount?: number;
}

export const HunterStatusSheet: React.FC<HunterStatusSheetProps> = ({
  user,
  totalSessions = 5,
  masteredCount = 1
}) => {
  const rank = getHunterRank(masteredCount + 1);

  // Dynamic Solo Leveling RPG Stats
  const stats = {
    str: 24 + masteredCount * 8 + Math.min(20, totalSessions * 2), // Strength / Tendon Force
    agi: 18 + masteredCount * 6 + Math.min(15, totalSessions),    // Agility / Kinetic Speed
    vit: 30 + Math.min(25, (user.streak_days || 1) * 3),          // Vitality / Hydration & Health
    end: 22 + masteredCount * 7 + Math.min(20, totalSessions * 2) // Endurance / Core Anti-Extension
  };

  const medals = [
    {
      id: 'm1',
      title: 'Iron Foundation',
      desc: 'Mastered deadstop push-up with 45° arrow elbows.',
      unlocked: true,
      icon: '🛡️'
    },
    {
      id: 'm2',
      title: 'Hollow Body Armor',
      desc: 'Achieved zero-sag posterior pelvic tilt on camera check.',
      unlocked: true,
      icon: '⚡'
    },
    {
      id: 'm3',
      title: 'Tendon Hydrator',
      desc: 'Logged 2,500ml water to protect synovial joint fluid.',
      unlocked: true,
      icon: '💧'
    },
    {
      id: 'm4',
      title: 'Vertical Pulling Gate',
      desc: 'Unlocked D-Rank dead-hang pull-ups.',
      unlocked: masteredCount >= 2,
      icon: '⚔️'
    },
    {
      id: 'm5',
      title: 'Lever Specialist',
      desc: 'Mastered horizontal core lever compression.',
      unlocked: masteredCount >= 4,
      icon: '🥋'
    },
    {
      id: 'm6',
      title: 'Shadow Monarch',
      desc: 'Full Planche static hold apex reached.',
      unlocked: masteredCount >= 9,
      icon: '👑'
    }
  ];

  return (
    <div className="space-y-4 text-left">
      
      {/* Hunter Status Sheet */}
      <div className="p-5 sm:p-6 rounded-xl bg-white border border-slate-200 text-slate-900 shadow-sm relative overflow-hidden">
        {/* Top Header & Title */}
        <div className="flex items-center justify-between mb-4 relative z-10 border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C3AED] block">
              STATUS OVERVIEW
            </span>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2 mt-0.5">
              <span>{user.name}</span>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${rank.badgeBg} shadow-sm`}>
                RANK {rank.rank}
              </span>
            </h3>
            <span className="text-xs font-semibold text-amber-800">
              Title: "{rank.title}"
            </span>
          </div>

          <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center shrink-0">
            <span className="text-xl font-bold text-[#7C3AED]">{rank.rank}</span>
          </div>
        </div>

        {/* Attributes Grid */}
        <div className="grid grid-cols-2 gap-2.5 relative z-10 mb-4">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-rose-700 uppercase">STR (Strength)</span>
              <span className="text-sm font-bold text-slate-900">{stats.str}</span>
            </div>
            <p className="text-[9px] text-slate-500 font-medium mt-0.5">Tendon tensile pushing & pulling load</p>
            <div className="w-full h-1 bg-slate-200 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-rose-600" style={{ width: `${Math.min(100, stats.str)}%` }} />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-amber-700 uppercase">AGI (Agility)</span>
              <span className="text-sm font-bold text-slate-900">{stats.agi}</span>
            </div>
            <p className="text-[9px] text-slate-500 font-medium mt-0.5">Kinetic velocity & transition power</p>
            <div className="w-full h-1 bg-slate-200 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-amber-600" style={{ width: `${Math.min(100, stats.agi)}%` }} />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-sky-700 uppercase">VIT (Vitality)</span>
              <span className="text-sm font-bold text-slate-900">{stats.vit}</span>
            </div>
            <p className="text-[9px] text-slate-500 font-medium mt-0.5">Synovial hydration & fascial health</p>
            <div className="w-full h-1 bg-slate-200 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-sky-600" style={{ width: `${Math.min(100, stats.vit)}%` }} />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-purple-700 uppercase">END (Endurance)</span>
              <span className="text-sm font-bold text-slate-900">{stats.end}</span>
            </div>
            <p className="text-[9px] text-slate-500 font-medium mt-0.5">Hollow-body anti-extension rigidity</p>
            <div className="w-full h-1 bg-slate-200 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-purple-600" style={{ width: `${Math.min(100, stats.end)}%` }} />
            </div>
          </div>
        </div>

        {/* Coach Quote */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 italic relative z-10">
          "{rank.quote}"
        </div>
      </div>

      {/* Hunter Medals & Achievement Case */}
      <div className="p-5 rounded-3xl bg-white border-2 border-purple-100 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-black text-slate-900 tracking-tight flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-500" />
            <span>Hunter Achievement Medals</span>
          </span>
          <span className="text-[10px] font-bold text-slate-400">
            {medals.filter((m) => m.unlocked).length} / {medals.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {medals.map((medal) => (
            <div
              key={medal.id}
              className={`p-3 rounded-2xl border transition-all ${
                medal.unlocked
                  ? 'bg-purple-50/60 border-purple-200 text-slate-800'
                  : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-lg">{medal.icon}</span>
                {medal.unlocked ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                )}
              </div>
              <h5 className="text-xs font-black text-slate-900 leading-tight">
                {medal.title}
              </h5>
              <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">
                {medal.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
