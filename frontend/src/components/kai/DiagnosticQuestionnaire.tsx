import React, { useState } from 'react';
import type { SkillLadderItem } from '../../types';
import skillLadderData from '../../content/skill_ladder.json';
import { SkillIllustration } from './SkillIllustration';
import { CheckCircle2, XCircle, ArrowRight, Lock, Dumbbell, Sparkles, ShieldCheck } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

interface DiagnosticQuestionnaireProps {
  onComplete: (activeSkillId: string, masteredSkillIds: string[]) => void;
}

export const DiagnosticQuestionnaire: React.FC<DiagnosticQuestionnaireProps> = ({ onComplete }) => {
  const ladder: SkillLadderItem[] = skillLadderData as SkillLadderItem[];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [masteredSkills, setMasteredSkills] = useState<string[]>([]);
  const [identifiedTargetSkill, setIdentifiedTargetSkill] = useState<SkillLadderItem | null>(null);

  const currentSkill = ladder[currentIndex];

  const handleAnswerYes = () => {
    const updatedMastered = [...masteredSkills, currentSkill.id];
    setMasteredSkills(updatedMastered);
    audioEngine.playTone(880, 0.1, 'sine');

    // If there is another skill in the ladder, continue asking
    if (currentIndex + 1 < ladder.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // User mastered ALL skills up to Planche!
      setIdentifiedTargetSkill(ladder[ladder.length - 1]);
    }
  };

  const handleAnswerNo = () => {
    // STOP HERE! The first skill the user says NO to is the exact skill to train!
    setIdentifiedTargetSkill(currentSkill);
    audioEngine.playTone(440, 0.2, 'triangle');
    audioEngine.speakKai(`Foundation first. We forge the joints and prerequisite strength for ${currentSkill.name}.`);
  };

  const handleConfirmFocusSkill = () => {
    if (identifiedTargetSkill) {
      onComplete(identifiedTargetSkill.id, masteredSkills);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F4F3F9] flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto font-sans">
      <div className="w-full max-w-[420px] sm:max-w-[440px] my-auto">
        
        {/* Top Header */}
        <div className="flex items-center justify-between mb-3 px-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#7C3AED] flex items-center justify-center text-white shadow-md shadow-purple-500/20">
              <Dumbbell className="w-4 h-4" />
            </div>
            <div>
              <span className="font-extrabold text-slate-900 text-sm">CALISTHENICS LEVEL CHECK</span>
              <span className="text-[10px] text-purple-600 block font-semibold uppercase tracking-wider">
                Step-by-step Skill Gate
              </span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-purple-100 text-[#6D28D9] text-xs font-black">
            {currentSkill.level} of {ladder.length}
          </span>
        </div>

        {!identifiedTargetSkill ? (
          /* Step-By-Step Diagnostic Question Card */
          <div className="bg-white rounded-[2.5rem] p-6 shadow-[0_20px_50px_-15px_rgba(109,40,217,0.12)] border border-purple-50">
            
            {/* Category / Level Tag */}
            <div className="flex items-center justify-between mb-2">
              <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-extrabold uppercase tracking-wider">
                Level {currentSkill.level}: {currentSkill.name}
              </span>
              <span className="text-[11px] font-bold text-[#7C3AED]">
                {currentSkill.category}
              </span>
            </div>

            {/* Clean One-Line Question */}
            <h2 className="text-2xl font-black text-slate-900 tracking-tight my-2 text-center">
              {currentSkill.question}
            </h2>

            {/* Prominent Visual Illustration of the Skill */}
            <SkillIllustration
              skillId={currentSkill.id}
              className="w-full h-44 my-3"
            />

            {/* Mastered Skills Counter */}
            {masteredSkills.length > 0 && (
              <div className="mb-4 p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span className="text-xs font-bold text-emerald-800">
                  {masteredSkills.length} {masteredSkills.length === 1 ? 'skill' : 'skills'} verified so far
                </span>
              </div>
            )}

            {/* Clear Yes / No Decision Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={handleAnswerYes}
                className="py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>YES</span>
              </button>

              <button
                onClick={handleAnswerNo}
                className="py-3.5 rounded-full bg-[#111827] hover:bg-black text-white font-extrabold text-sm shadow-xl shadow-slate-900/10 flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>NO</span>
              </button>
            </div>

          </div>
        ) : (
          /* Calibration Result: FOUNDATION FIRST REQUIRED! */
          <div className="bg-white rounded-[2.5rem] p-6 shadow-[0_20px_50px_-15px_rgba(109,40,217,0.15)] border border-purple-50 text-center">
            
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-2 shadow-md shadow-amber-500/15">
              <ShieldCheck className="w-7 h-7" />
            </div>

            <div className="flex items-center justify-center gap-1.5 mb-1">
              <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-amber-500 text-white">
                Phase 1: Foundation First Required
              </span>
            </div>

            <h2 className="text-xl font-black text-slate-900 mt-1">
              Level {identifiedTargetSkill.level}: {identifiedTargetSkill.name}
            </h2>

            {/* Visual Illustration of Target Skill */}
            <SkillIllustration
              skillId={identifiedTargetSkill.id}
              className="w-full h-32 my-2"
            />

            {/* Why Foundation First Box */}
            <div className="my-3 p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200/80 text-left space-y-1.5">
              <div className="flex items-center gap-1.5 text-[#6D28D9] text-xs font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Kai's Biomechanics Rule:</span>
              </div>
              <p className="text-[11px] text-slate-700 leading-relaxed font-medium">
                {identifiedTargetSkill.workoutGuide.foundation.whyFoundationFirst}
              </p>
            </div>

            {/* Prerequisite Drills to Build First */}
            <div className="my-3 p-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100 text-left space-y-2">
              <span className="text-[11px] font-bold text-slate-900 block">
                Foundations to Train First:
              </span>
              <div className="space-y-1.5">
                {identifiedTargetSkill.workoutGuide.foundation.prerequisites.map((prereq, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <span className="w-4 h-4 rounded-full bg-[#7C3AED] text-white text-[9px] font-bold flex items-center justify-center flex-shrink-0">
                      ✓
                    </span>
                    <span>{prereq}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Locked Skills Banner Notice */}
            <div className="my-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-left flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <p className="text-[11px] text-amber-900 font-medium">
                All next skills remain locked until foundation and mastery criteria are met.
              </p>
            </div>

            {/* Primary Action Button */}
            <button
              onClick={handleConfirmFocusSkill}
              className="w-full py-4 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white font-bold text-sm shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 transition-all hover:opacity-95 active:scale-[0.98] cursor-pointer"
            >
              <Dumbbell className="w-4 h-4" />
              <span>Start {identifiedTargetSkill.name} Foundation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
