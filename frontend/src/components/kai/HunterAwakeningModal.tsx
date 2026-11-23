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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      {/* Main Awakening Dialogue Card */}
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-2xl text-center text-slate-900 overflow-hidden">
        
        {/* Top Header */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-[10px] font-bold tracking-wider text-[#7C3AED] uppercase mb-4 shadow-sm">
          <Zap className="w-3.5 h-3.5 text-[#7C3AED]" />
          <span>RANK PROMOTION ACHIEVED</span>
        </div>

        {/* Rank Emblem */}
        <div className="relative my-3 flex items-center justify-center">
          <div
            className={`w-20 h-20 rounded-2xl bg-[#7C3AED] text-white flex items-center justify-center shadow-lg transform transition-transform duration-500 ${
              showGlow ? 'scale-105' : 'scale-95'
            }`}
          >
            <div className="text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider block text-purple-200">
                RANK
              </span>
              <span className="text-4xl font-black text-white tracking-tight">
                {rank.rank}
              </span>
            </div>
          </div>
        </div>

        {/* Rank Title & Hunter Subtitle */}
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-2">
          {rank.title}
        </h2>
        <p className="text-xs font-semibold text-purple-700 tracking-wide uppercase mt-0.5">
          Hunter Level {level} Breakthrough
        </p>

        {/* Kai Sensei Voice Line Callout */}
        <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left flex items-start gap-3">
          <button
            onClick={handlePlayVoice}
            title="Replay Voice Alert"
            className="w-8 h-8 rounded-lg bg-purple-100 hover:bg-purple-200 text-[#7C3AED] flex items-center justify-center shrink-0 border border-purple-200 transition-all cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <div className="flex-1 text-xs text-slate-600 leading-snug">
            <span className="text-[10px] font-bold uppercase text-[#7C3AED] block tracking-wider">
              Coach Audio Briefing
            </span>
            <span className="italic font-medium text-slate-800">
              "{rank.quote}"
            </span>
          </div>
        </div>

        {/* Stat Upgrades Table */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[9px] font-semibold text-slate-500 uppercase block">Tendon Armor</span>
            <span className="text-xs font-bold text-emerald-700 mt-0.5 block">+15% Tensile</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[9px] font-semibold text-slate-500 uppercase block">Scapula Lat</span>
            <span className="text-xs font-bold text-amber-700 mt-0.5 block">+20% Torque</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[9px] font-semibold text-slate-500 uppercase block">Core Beam</span>
            <span className="text-xs font-bold text-[#7C3AED] mt-0.5 block">+25% Rigidity</span>
          </div>
        </div>

        {/* Unlocked Skill Tag */}
        {unlockedSkillName && (
          <div className="mt-4 p-2.5 rounded-xl bg-purple-50/70 border border-purple-200 flex items-center justify-between text-left">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#7C3AED] shrink-0" />
              <div>
                <span className="text-[10px] font-semibold text-slate-500 block uppercase">Unlocked Skill</span>
                <span className="text-xs font-bold text-slate-900">{unlockedSkillName}</span>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-800 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300">
              ACTIVE
            </span>
          </div>
        )}

        {/* Primary Action Button */}
        <div className="mt-5">
          <button
            onClick={onClose}
            className="w-full py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Flame className="w-4 h-4 fill-current text-amber-300" />
            <span>Confirm Rank & Continue</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
