import React, { useState } from 'react';
import { getSkillCombos } from '../../content';
import type { SkillComboTrack, SkillComboExercise } from '../../types';
import {
  Zap,
  ShieldCheck,
  Activity,
  Dumbbell,
  Play,
  Flame,
  Sparkles
} from 'lucide-react';

interface HunterComboTrackViewProps {
  currentTier?: string;
  onLaunchComboWorkout: (combo: SkillComboTrack) => void;
}

const YoutubeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

export const HunterComboTrackView: React.FC<HunterComboTrackViewProps> = ({
  currentTier = 'E-Rank',
  onLaunchComboWorkout
}) => {
  const allCombos = getSkillCombos();
  const [selectedComboId, setSelectedComboId] = useState<string>(
    allCombos.find((c) => c.tier.toLowerCase() === currentTier.toLowerCase())?.id || allCombos[0].id
  );

  const activeCombo = allCombos.find((c) => c.id === selectedComboId) || allCombos[0];

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'E-Rank':
        return 'from-slate-700 to-slate-900 border-slate-600 text-slate-200';
      case 'D-Rank':
        return 'from-blue-600 to-indigo-800 border-blue-500 text-blue-200';
      case 'C-Rank':
        return 'from-purple-600 to-violet-900 border-purple-500 text-purple-200';
      case 'B-Rank':
        return 'from-rose-600 to-pink-900 border-rose-500 text-rose-200';
      case 'A-Rank':
        return 'from-amber-600 to-orange-900 border-amber-500 text-amber-200';
      case 'S-Rank':
        return 'from-purple-600 via-pink-600 to-amber-500 border-purple-400 text-amber-300';
      default:
        return 'from-purple-600 to-indigo-800 border-purple-500 text-purple-200';
    }
  };

  const renderExerciseCard = (ex: SkillComboExercise, phaseLabel: string, idx: number) => {
    return (
      <div
        key={`${phaseLabel}_${idx}`}
        className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/40 transition-all space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-400">
                {phaseLabel} • #{idx + 1}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono font-bold">
                {ex.sets} Sets
              </span>
            </div>
            <h4 className="text-sm font-black text-white mt-0.5">
              {ex.name}
            </h4>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-black text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-xl font-mono">
              {ex.dose}
            </span>
          </div>
        </div>

        {/* Animation Visual Box or Slot Placeholder */}
        <div className="relative rounded-2xl bg-black/60 border border-purple-500/20 p-2 overflow-hidden flex flex-col items-center justify-center min-h-[120px]">
          {ex.animation?.loopGif ? (
            <img
              src={ex.animation.loopGif}
              alt={ex.name}
              className="max-h-32 w-auto object-contain filter drop-shadow-[0_8px_16px_rgba(124,58,237,0.3)]"
            />
          ) : (
            <div className="text-center py-4 space-y-1.5">
              <div className="w-10 h-10 rounded-xl bg-purple-900/30 border border-purple-700/40 text-purple-400 flex items-center justify-center mx-auto">
                <Dumbbell className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-300 block">
                Kai Reference 2 Animation Slot
              </span>
              <span className="text-[10px] text-slate-500">
                3-1-1 Cadence Loop
              </span>
            </div>
          )}

          {/* YouTube Video Link Button */}
          {ex.animation?.youtubeUrl && (
            <a
              href={ex.animation.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute top-2 right-2 px-2.5 py-1 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white text-[10px] font-black flex items-center gap-1 shadow-md transition-all cursor-pointer"
            >
              <YoutubeIcon className="w-3 h-3 text-white" />
              <span>Tutorial</span>
            </a>
          )}
        </div>

        {/* Biomechanical Cues & Tempo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-400 block mb-0.5">Tempo Cadence:</span>
            <span className="text-purple-300 font-mono font-bold">{ex.tempo}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800/80">
            <span className="text-[10px] font-bold text-slate-400 block mb-0.5">Recovery Rest:</span>
            <span className="text-emerald-400 font-mono font-bold">{ex.rest}</span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-purple-950/20 border border-purple-500/20 text-xs text-slate-300 flex items-start gap-2">
          <span className="text-sm">🥋</span>
          <p className="text-[11px] leading-relaxed">
            <strong className="text-purple-300">Kai Sensei Cue:</strong> {ex.cue}
          </p>
        </div>

        {/* Target Muscles */}
        <div className="flex flex-wrap gap-1 pt-1">
          {ex.targetMuscles.map((muscle, i) => (
            <span
              key={i}
              className="text-[9px] font-extrabold px-2 py-0.5 rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/60"
            >
              {muscle}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full rounded-[2.5rem] bg-[#0A0D18] border border-purple-900/40 p-4 sm:p-6 text-slate-100 shadow-2xl space-y-4 font-sans">
      
      {/* Header Banner */}
      <div className="pb-4 border-b border-purple-900/40">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-purple-600/30 text-purple-300 border border-purple-500/30 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            Hunter Rank Specialized Combos
          </span>
          <span className="text-xs text-slate-400 font-bold">
            All Tiers (E-Rank to S-Rank)
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
          Antagonist Multi-Skill Tracks
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Scientifically paired skill combos designed for maximum neurological adaptation without joint overuse.
        </p>
      </div>

      {/* Combo Selector Pills (Horizontal Scroll) */}
      <div className="py-1 overflow-x-auto flex items-center gap-2 no-scrollbar">
        {allCombos.map((combo) => (
          <button
            key={combo.id}
            onClick={() => setSelectedComboId(combo.id)}
            className={`px-3.5 py-2.5 rounded-2xl text-xs font-black whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
              selectedComboId === combo.id
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/40 scale-102 border border-purple-400/50'
                : 'bg-slate-900/90 text-slate-400 hover:text-white border border-slate-800 hover:border-purple-800/60'
            }`}
          >
            <span className="px-1.5 py-0.5 rounded-lg bg-black/40 text-[10px] font-mono">
              {combo.tier}
            </span>
            <span>{combo.title.split('(')[0].trim()}</span>
          </button>
        ))}
      </div>

      {/* Active Selected Combo Detail Card */}
      <div className={`rounded-3xl bg-gradient-to-br ${getTierColor(activeCombo.tier)} p-5 text-white shadow-xl border space-y-3`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-black/40 text-white border border-white/20">
                {activeCombo.tier}: {activeCombo.tierTitle}
              </span>
              <span className="text-xs font-bold opacity-90">
                • {activeCombo.pairingType}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-black mt-1">
              {activeCombo.title}
            </h3>
          </div>

          <button
            onClick={() => onLaunchComboWorkout(activeCombo)}
            className="px-5 py-3 rounded-2xl bg-white text-slate-900 font-black text-xs shadow-xl hover:bg-slate-100 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <Play className="w-4 h-4 fill-slate-900" />
            <span>Launch Combo Workout</span>
          </button>
        </div>

        {/* Biomechanical Rationale Box */}
        <div className="p-3.5 rounded-2xl bg-black/30 backdrop-blur-md border border-white/15 text-xs text-white/90 space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
            <Zap className="w-3 h-3 text-amber-300" />
            Antagonist Pairing Rationale:
          </span>
          <p className="text-[11px] leading-relaxed font-medium">
            {activeCombo.biomechanicalRationale}
          </p>
        </div>

        {/* Skills Included Tag Cloud */}
        <div className="flex items-center gap-2 pt-1 flex-wrap">
          <span className="text-[10px] font-black uppercase text-white/70">Paired Skills:</span>
          {activeCombo.skills.map((skill, sIdx) => (
            <span
              key={sIdx}
              className="text-xs font-extrabold px-3 py-1 rounded-xl bg-white/20 border border-white/20 text-white"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Complete Specialized 3-Phase Workout Plan */}
      <div className="space-y-4 pt-2">
        {/* Phase 1: Joint & Tendon Conditioning */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
              Phase 1: Connective Tissue & Joint Loading (Warmup)
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeCombo.workout.phase1_jointPrep.map((ex, idx) =>
              renderExerciseCard(ex, 'Phase 1 Warmup', idx)
            )}
          </div>
        </div>

        {/* Phase 2: Neurological Skill & Muscle Engine Overload */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-400" />
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
              Phase 2: Neurological Skill Holds & Strength Overload
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeCombo.workout.phase2_skillAndStrength.map((ex, idx) =>
              renderExerciseCard(ex, 'Phase 2 Skill', idx)
            )}
          </div>
        </div>

        {/* Phase 3: Core Armor & Prehab Finisher */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-400" />
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
              Phase 3: Core Armor & Tendon Remodeling Finisher
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeCombo.workout.phase3_coreArmor.map((ex, idx) =>
              renderExerciseCard(ex, 'Phase 3 Finisher', idx)
            )}
          </div>
        </div>
      </div>

      {/* Footer Launch Action */}
      <div className="pt-4 border-t border-purple-900/40 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs text-slate-400 text-center sm:text-left">
          Ready to train this specialized combo under Kai's 3-1-1 Cadence Metronome?
        </div>
        <button
          onClick={() => onLaunchComboWorkout(activeCombo)}
          className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 text-white font-black text-xs shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 cursor-pointer hover:opacity-95 active:scale-95 transition-all"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Launch Complete Session ({activeCombo.tier})</span>
        </button>
      </div>

    </div>
  );
};
