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
      
      {/* Holographic Hunter Status Sheet */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#090D16] border-2 border-purple-500/40 text-white shadow-[0_0_40px_rgba(124,58,237,0.3)] relative overflow-hidden">
        {/* Holographic Cyan & Violet Scanlines */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(124,58,237,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(14,165,233,0.05)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
        <div className="absolute top-0 right-0 w-56 h-56 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Top Hunter Emblem & Title */}
        <div className="flex items-center justify-between mb-4 relative z-10 border-b border-purple-900/60 pb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-purple-400 block">
              STATUS WINDOW • SYSTEM v2.6
            </span>
            <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <span>{user.name}</span>
              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${rank.badgeBg} shadow-sm`}>
                RANK {rank.rank}
              </span>
            </h3>
            <span className="text-xs font-bold text-amber-400">
              Title: "{rank.title}"
            </span>
          </div>

          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-700 via-indigo-700 to-rose-700 p-0.5 shadow-lg border border-white/20 flex items-center justify-center shrink-0">
            <span className="text-2xl font-black text-white">{rank.rank}</span>
          </div>
        </div>

        {/* RPG Attributes Grid */}
        <div className="grid grid-cols-2 gap-2.5 relative z-10 mb-4">
          <div className="p-3 rounded-2xl bg-slate-900/80 border border-purple-500/30">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-rose-400 uppercase">STR (Strength)</span>
              <span className="text-sm font-black text-white">{stats.str}</span>
            </div>
            <p className="text-[9px] text-slate-400 font-medium mt-0.5">Tendon tensile pushing & pulling load</p>
            <div className="w-full h-1 bg-slate-950 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-rose-500" style={{ width: `${Math.min(100, stats.str)}%` }} />
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/80 border border-purple-500/30">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-amber-400 uppercase">AGI (Agility)</span>
              <span className="text-sm font-black text-white">{stats.agi}</span>
            </div>
            <p className="text-[9px] text-slate-400 font-medium mt-0.5">Kinetic velocity & transition power</p>
            <div className="w-full h-1 bg-slate-950 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-amber-500" style={{ width: `${Math.min(100, stats.agi)}%` }} />
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/80 border border-purple-500/30">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-sky-400 uppercase">VIT (Vitality)</span>
              <span className="text-sm font-black text-white">{stats.vit}</span>
            </div>
            <p className="text-[9px] text-slate-400 font-medium mt-0.5">Synovial hydration & fascial health</p>
            <div className="w-full h-1 bg-slate-950 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-sky-500" style={{ width: `${Math.min(100, stats.vit)}%` }} />
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-900/80 border border-purple-500/30">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-purple-400 uppercase">END (Endurance)</span>
              <span className="text-sm font-black text-white">{stats.end}</span>
            </div>
            <p className="text-[9px] text-slate-400 font-medium mt-0.5">Hollow-body anti-extension rigidity</p>
            <div className="w-full h-1 bg-slate-950 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-purple-500" style={{ width: `${Math.min(100, stats.end)}%` }} />
            </div>
          </div>
        </div>

        {/* Hunter System Quote */}
        <div className="p-3 rounded-2xl bg-black/50 border border-purple-900/50 text-xs text-slate-300 italic relative z-10">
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
