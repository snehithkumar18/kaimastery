import React, { useEffect, useState } from 'react';
import { getHunterRank } from '../../content/hunterRank';
import { audioEngine } from '../../lib/audioEngine';
import { Zap, ChevronRight, Volume2, Award, Flame } from 'lucide-react';

interface HunterAwakeningModalProps {
  level: number;
  unlockedSkillName?: string;
  onClose: () => void;
}

export const HunterAwakeningModal: React.FC<HunterAwakeningModalProps> = ({
  level,
  unlockedSkillName,
  onClose
}) => {
  const rank = getHunterRank(level);
  const [showGlow, setShowGlow] = useState(false);

  useEffect(() => {
    // Play rank up fanfare and BrianNeural awakening audio
    audioEngine.playRankUpFanfare();
    const timer = setTimeout(() => setShowGlow(true), 150);
    return () => clearTimeout(timer);
  }, []);

  const handlePlayVoice = () => {
    audioEngine.playKaiVoice('awakening_level_up');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      {/* Background Energy Vortex */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        <div
          className={`w-[480px] h-[480px] rounded-full bg-gradient-to-tr ${rank.auraGradient} opacity-20 blur-[100px] animate-pulse`}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/10 via-transparent to-transparent" />
      </div>

      {/* Main Awakening Dialogue Card */}
      <div className="relative w-full max-w-md bg-[#090D16] border-2 border-purple-500/40 rounded-3xl p-6 sm:p-7 shadow-[0_0_50px_rgba(124,58,237,0.4)] text-center text-white overflow-hidden">
        
        {/* Top Cyber System Header */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-400/30 text-[10px] font-black tracking-widest text-purple-300 uppercase mb-4 shadow-sm">
          <Zap className="w-3 h-3 text-amber-400 animate-bounce" />
          <span>SYSTEM AWAKENING PROTOCOL</span>
        </div>

        {/* Solo Leveling Rank Emblem */}
        <div className="relative my-3 flex items-center justify-center">
          <div
            className={`w-24 h-24 rounded-3xl bg-gradient-to-tr ${rank.auraGradient} flex items-center justify-center shadow-[0_0_30px_rgba(225,29,72,0.5)] border-2 border-white/20 transform transition-transform duration-500 ${
              showGlow ? 'scale-105 rotate-0' : 'scale-90 -rotate-6'
            }`}
          >
            <div className="text-center">
              <span className="text-[11px] font-black uppercase tracking-wider block text-white/80">
                RANK
              </span>
              <span className="text-5xl font-black text-white tracking-tighter drop-shadow-md">
                {rank.rank}
              </span>
            </div>
          </div>
        </div>

        {/* Rank Title & Hunter Subtitle */}
        <h2 className="text-2xl font-black tracking-tight text-white mt-2">
          {rank.title}
        </h2>
        <p className="text-xs font-bold text-purple-300 tracking-wide uppercase mt-0.5">
          Hunter Level {level} Breakthrough
        </p>

        {/* Kai Sensei Voice Line Callout */}
        <div className="mt-4 p-3 rounded-2xl bg-[#111827] border border-purple-900/50 text-left flex items-start gap-3">
          <button
            onClick={handlePlayVoice}
            title="Replay Voice Alert"
            className="w-8 h-8 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 text-purple-300 flex items-center justify-center shrink-0 border border-purple-500/30 transition-all cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-purple-200" />
          </button>
          <div className="flex-1 text-xs text-slate-300 leading-snug">
            <span className="text-[10px] font-black uppercase text-purple-400 block tracking-wider">
              Kai Voice Notification (BrianNeural)
            </span>
            <span className="italic font-medium text-slate-200">
              "{rank.quote}"
            </span>
          </div>
        </div>

        {/* Stat Upgrades Table */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="p-2.5 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Tendon Armor</span>
            <span className="text-xs font-black text-emerald-400 mt-0.5 block">+15% Tensile</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Scapula Lat</span>
            <span className="text-xs font-black text-amber-400 mt-0.5 block">+20% Torque</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Core Beam</span>
            <span className="text-xs font-black text-purple-400 mt-0.5 block">+25% Rigidity</span>
          </div>
        </div>

        {/* Unlocked Skill Tag */}
        {unlockedSkillName && (
          <div className="mt-4 p-2.5 rounded-2xl bg-gradient-to-r from-purple-900/30 to-indigo-900/30 border border-purple-500/30 flex items-center justify-between text-left">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Unlocked Skill</span>
                <span className="text-xs font-black text-white">{unlockedSkillName}</span>
              </div>
            </div>
            <span className="text-[10px] font-black text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/30">
              ACTIVE
            </span>
          </div>
        )}

        {/* Primary Action Button */}
        <div className="mt-5">
          <button
            onClick={onClose}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 via-red-600 to-purple-700 hover:from-rose-500 hover:to-purple-600 active:scale-[0.98] text-white font-black text-sm tracking-wide shadow-lg shadow-purple-900/40 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Flame className="w-4 h-4 text-amber-300" />
            <span>CLAIM AWAKENING & CONTINUE</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
