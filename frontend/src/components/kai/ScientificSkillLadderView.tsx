import React, { useState } from 'react';
import type { SkillLadderItem } from '../../types';
import skillLadderData from '../../content/skill_ladder.json';
import { SkillIllustration } from './SkillIllustration';
import { Lock, Award, ChevronRight, RotateCcw, ShieldCheck, Sparkles, Dumbbell } from 'lucide-react';

interface ScientificSkillLadderViewProps {
  activeSkillId: string;
  masteredSkillIds: string[];
  onStartSkillWorkout: (skill: SkillLadderItem) => void;
  onVerifyMastery: (currentSkillId: string, nextSkillId?: string) => void;
  onRetakeDiagnostic: () => void;
}

export const ScientificSkillLadderView: React.FC<ScientificSkillLadderViewProps> = ({
  activeSkillId,
  masteredSkillIds,
  onStartSkillWorkout,
  onVerifyMastery,
  onRetakeDiagnostic
}) => {
  const ladder: SkillLadderItem[] = skillLadderData as SkillLadderItem[];
  
  // Find active skill object, default to level 1
  const activeSkill = ladder.find((s) => s.id === activeSkillId) || ladder[0];
  const activeIndex = ladder.findIndex((s) => s.id === activeSkill.id);
  const nextSkill = activeIndex + 1 < ladder.length ? ladder[activeIndex + 1] : undefined;

  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [testScore, setTestScore] = useState(activeSkill.testBenchmark.target);
  const [activePhase, setActivePhase] = useState<'foundation' | 'peak'>('foundation');

  const handleTestSubmit = () => {
    if (testScore >= activeSkill.testBenchmark.target) {
      alert(`🎉 Breakthrough Verified! You mastered ${activeSkill.name} with ${testScore} ${activeSkill.testBenchmark.type}! Level ${activeSkill.level + 1} (${nextSkill?.name || 'Grandmaster'}) is now UNLOCKED!`);
      setIsTestModalOpen(false);
      onVerifyMastery(activeSkill.id, nextSkill?.id);
    } else {
      alert(`Keep training! Your score of ${testScore} is below the required mastery benchmark of ${activeSkill.testBenchmark.target} ${activeSkill.testBenchmark.type}. Follow your daily workout guide to build tendon strength.`);
      setIsTestModalOpen(false);
    }
  };

  const currentRoutine = activePhase === 'foundation'
    ? activeSkill.workoutGuide.foundation.session
    : activeSkill.workoutGuide.session;

  return (
    <div className="space-y-5">
      
      {/* Active Focus Skill Card */}
      <div className="bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#8B5CF6] rounded-[2.5rem] p-6 text-white shadow-xl shadow-purple-600/20 relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 flex items-center gap-1 shadow-sm">
            <ShieldCheck className="w-3 h-3 text-slate-900" />
            Phase 1: Foundation First
          </span>
          <span className="text-xs font-bold text-purple-200">
            {masteredSkillIds.length} Mastered
          </span>
        </div>

        <h2 className="text-2xl font-black tracking-tight mt-1">
          {activeSkill.name}
        </h2>
        <p className="text-xs text-purple-100/90 font-medium mt-1 leading-relaxed">
          {activeSkill.workoutGuide.tagline}
        </p>

        {/* Visual Illustration of Active Skill */}
        <div className="my-3 rounded-2xl bg-white/10 p-1">
          <SkillIllustration skillId={activeSkill.id} className="w-full h-36 bg-white/95" />
        </div>

        {/* Kai Biomechanics Rule Banner */}
        <div className="my-3 p-3 rounded-2xl bg-black/25 backdrop-blur-md border border-white/20 text-left space-y-1">
          <span className="text-[10px] text-amber-300 font-extrabold uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-300" />
            Kai's Foundation Rule
          </span>
          <p className="text-[11px] text-purple-50 leading-relaxed font-medium">
            {activeSkill.workoutGuide.foundation.whyFoundationFirst}
          </p>
        </div>

        {/* Mastery Threshold Box */}
        <div className="my-3 p-3.5 rounded-2xl bg-black/20 backdrop-blur-md border border-white/15 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-purple-200 uppercase tracking-wider font-bold block">
              Required to Unlock Next Skill:
            </span>
            <span className="text-sm font-black text-amber-300">
              {activeSkill.masteryThreshold}
            </span>
          </div>
          <button
            onClick={() => setIsTestModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-white text-slate-900 text-xs font-black shadow-md hover:bg-purple-50 transition-all cursor-pointer"
          >
            Verify Mastery 🏆
          </button>
        </div>

        {/* Start Workout Button */}
        <button
          onClick={() => onStartSkillWorkout(activeSkill)}
          className="w-full py-4 rounded-full bg-[#111827] text-white font-bold text-sm shadow-xl shadow-slate-900/30 flex items-center justify-center gap-2 hover:bg-black active:scale-[0.98] transition-all cursor-pointer"
        >
          <Dumbbell className="w-4 h-4 fill-white" />
          <span>Launch Foundation Workout ({activeSkill.name})</span>
        </button>
      </div>

      {/* Dedicated Scientific Workout Guide for Current Skill */}
      <div className="bg-white rounded-[2rem] p-5 sm:p-6 border border-purple-50 shadow-sm space-y-4">
        
        {/* Phase Toggle Pills */}
        <div className="p-1 bg-[#F4F3F9] rounded-2xl flex items-center border border-purple-100">
          <button
            onClick={() => setActivePhase('foundation')}
            className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 cursor-pointer ${
              activePhase === 'foundation'
                ? 'bg-[#111827] text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>1. Foundation Drills</span>
          </button>
          <button
            onClick={() => setActivePhase('peak')}
            className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 cursor-pointer ${
              activePhase === 'peak'
                ? 'bg-[#111827] text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>2. Peak Progression</span>
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED]">
              {activePhase === 'foundation' ? 'Prerequisite Joint Conditioning' : 'Peak Mastery Routine'}
            </span>
            <h3 className="text-base font-black text-slate-900">
              {currentRoutine.title}
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-purple-100 text-[#7C3AED] text-xs font-bold">
            {currentRoutine.estimatedMinutes} min
          </span>
        </div>

        {/* Prerequisites Checklist (if in Foundation) */}
        {activePhase === 'foundation' && (
          <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/70 space-y-2">
            <span className="text-xs font-bold text-amber-900 block">
              Prerequisites to Build First:
            </span>
            <div className="space-y-1.5">
              {activeSkill.workoutGuide.foundation.prerequisites.map((prereq, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-amber-950 font-medium">
                  <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center flex-shrink-0">
                    ✓
                  </span>
                  <span>{prereq}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Target Muscles */}
        <div className="flex flex-wrap gap-1.5">
          {activeSkill.workoutGuide.focusMuscles.map((muscle, i) => (
            <span key={i} className="px-2 py-0.5 rounded-lg bg-[#F6F5FC] text-slate-600 text-[10px] font-bold border border-purple-100/60">
              {muscle}
            </span>
          ))}
        </div>

        {/* Step-by-Step Exercise Routine */}
        <div className="space-y-2.5 pt-1">
          {currentRoutine.exercises.map((ex, idx) => (
            <div key={idx} className="p-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100/60 flex items-start justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-slate-900 block">
                  {idx + 1}. {ex.name}
                </span>
                <p className="text-[11px] text-slate-500 font-medium">
                  💡 <span className="font-semibold text-slate-700">Form:</span> {ex.cue}
                </p>
              </div>
              <div className="text-right flex-shrink-0 ml-3">
                <span className="text-xs font-black text-[#7C3AED] block">{ex.sets} sets</span>
                <span className="text-[10px] font-bold text-slate-400">{ex.dose}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Progression Steps Breakdown (if in Peak mode) */}
        {activePhase === 'peak' && (
          <div className="pt-2 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-800 block mb-2">
              Step-by-Step Skill Progression:
            </span>
            <div className="space-y-1.5">
              {activeSkill.workoutGuide.progressionSteps.map((step, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                  <span className="w-5 h-5 rounded-full bg-purple-100 text-[#7C3AED] text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                    {step.step}
                  </span>
                  <span>{step.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* The Full 10-Level Calisthenics Skill Tree (Gated Progression) */}
      <div className="bg-white rounded-[2rem] p-5 sm:p-6 border border-purple-50 shadow-sm space-y-3">
        <div className="flex items-center justify-between mb-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED]">
              Calisthenics Mastery Ladder
            </span>
            <h3 className="text-base font-black text-slate-900">
              All 10 Scientific Levels
            </h3>
          </div>
          <button
            onClick={onRetakeDiagnostic}
            className="text-[11px] font-bold text-[#7C3AED] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Retake Diagnostic</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {ladder.map((skill) => {
            const isMastered = masteredSkillIds.includes(skill.id);
            const isActive = skill.id === activeSkill.id;
            const isLocked = !isMastered && !isActive;

            return (
              <div
                key={skill.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                  isActive
                    ? 'bg-purple-50/80 border-[#7C3AED] shadow-sm'
                    : isMastered
                    ? 'bg-white border-emerald-200 hover:border-emerald-300'
                    : 'bg-slate-50/70 border-slate-200/70 opacity-65'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black ${
                      isMastered
                        ? 'bg-emerald-500 text-white'
                        : isActive
                        ? 'bg-[#7C3AED] text-white shadow-md shadow-purple-500/30'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isMastered ? '✔' : isLocked ? <Lock className="w-3.5 h-3.5" /> : skill.level}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-900">
                        Level {skill.level}: {skill.name}
                      </h4>
                      {isMastered && (
                        <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                          Mastered
                        </span>
                      )}
                      {isActive && (
                        <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#7C3AED] text-white animate-pulse">
                          Active Target
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {isLocked ? `Locked: Master Level ${activeSkill.level} First` : skill.masteryThreshold}
                    </span>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            );
          })}
        </div>
      </div>

      {/* Mastery Verification Test Modal */}
      {isTestModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-sm p-6 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-purple-100 text-[#7C3AED] flex items-center justify-center mx-auto">
              <Award className="w-7 h-7" />
            </div>

            <h3 className="text-lg font-black text-slate-900">
              Verify {activeSkill.name}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Target Benchmark: <span className="font-bold text-slate-800">{activeSkill.masteryThreshold}</span>
            </p>

            {/* Stepper Input */}
            <div className="bg-[#F8F7FD] p-4 rounded-2xl border border-purple-100">
              <span className="text-xs font-bold text-slate-600 block mb-2">
                Your Performed Score ({activeSkill.testBenchmark.type}):
              </span>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => setTestScore((s) => Math.max(0, s - 1))}
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-800 font-black text-base cursor-pointer"
                >
                  -
                </button>
                <span className="text-3xl font-black text-slate-900 w-12">
                  {testScore}
                </span>
                <button
                  onClick={() => setTestScore((s) => s + 1)}
                  className="w-10 h-10 rounded-xl bg-[#7C3AED] text-white font-black text-base cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={handleTestSubmit}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white font-bold text-xs shadow-lg shadow-purple-600/25 cursor-pointer"
              >
                Submit Score & Unlock Next Level
              </button>
              <button
                onClick={() => setIsTestModalOpen(false)}
                className="w-full py-2.5 rounded-full text-slate-500 font-bold text-xs hover:text-slate-800 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
