import React, { useState } from 'react';
import type { SkillLadderItem } from '../../types';
import skillLadderData from '../../content/skill_ladder.json';
import { SKILL_TOUGHEST_POSE_MAP, LEVEL_TOUGHEST_POSE_MAP } from './SkillIllustration';
import { Lock, ChevronRight, RotateCcw } from 'lucide-react';
import { getHunterRank } from '../../content/hunterRank';
import { SkillBenchmarkModal } from './SkillBenchmarkModal';
import { isUserPro } from '../../lib/paymentConfig';
import { HunterProPassModal } from './HunterProPassModal';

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
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [isPro, setIsPro] = useState(() => isUserPro());

  return (
    <div className="space-y-5">
      
      {/* The Full 17-Level Calisthenics Skill Tree (Gated Progression) */}
      <div className="bg-white rounded-[2rem] p-5 sm:p-6 border border-purple-50 shadow-sm space-y-3">
        <div className="flex items-center justify-between mb-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED]">
              Progressive Ladder
            </span>
            <h3 className="text-base font-black text-slate-900">
              17 Progression Levels
            </h3>
          </div>
          <button
            onClick={onRetakeDiagnostic}
            className="text-[11px] font-bold text-[#7C3AED] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Retake</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {ladder.map((skill) => {
            const isMastered = masteredSkillIds.includes(skill.id);
            const isActive = skill.id === activeSkill.id;
            const isProLevel = skill.level >= 5;
            const poseData = SKILL_TOUGHEST_POSE_MAP[skill.id] || LEVEL_TOUGHEST_POSE_MAP[skill.level];
            const poseImg = poseData?.img || '/poses/push_up.jpg';
            const poseName = poseData?.name || skill.name;

            return (
              <div
                key={skill.id}
                onClick={() => {
                  if (isProLevel && !isPro) {
                    setIsPaywallOpen(true);
                  } else {
                    onStartSkillWorkout(skill);
                  }
                }}
                className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                  isActive
                    ? 'bg-purple-50/80 border-[#7C3AED] shadow-sm'
                    : isMastered
                    ? 'bg-white border-emerald-200 hover:border-emerald-300'
                    : 'bg-slate-50/70 border-slate-200/70 opacity-90'
                } ${isProLevel && !isPro ? 'cursor-pointer hover:border-amber-400' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Toughest Exercise Pose Thumbnail with Lock Overlay */}
                  <div className="relative w-12 h-12 rounded-xl bg-purple-50 border border-purple-200/80 overflow-hidden shrink-0 flex items-center justify-center shadow-inner">
                    <img
                      src={poseImg}
                      alt={poseName}
                      className={`w-full h-full object-contain p-0.5 ${isProLevel && !isPro ? 'brightness-90 contrast-95' : ''}`}
                      loading="lazy"
                    />
                    {isProLevel && !isPro && (
                      <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[0.5px] flex items-center justify-center">
                        <Lock className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded ${getHunterRank(skill.level).badgeBg}`}>
                        Rank {getHunterRank(skill.level).rank}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 truncate">
                        Lvl {skill.level}: {skill.name}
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
                      {!isProLevel ? (
                        <span className="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono">
                          FREE
                        </span>
                      ) : isPro ? (
                        <span className="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-mono">
                          PRO
                        </span>
                      ) : (
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsPaywallOpen(true);
                          }}
                          className="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-950 text-amber-300 font-mono flex items-center gap-0.5 cursor-pointer hover:bg-purple-900 border border-amber-400/30"
                        >
                          <Lock className="w-2.5 h-2.5 text-amber-300" />
                          PRO PASS
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium block truncate mt-0.5">
                      Toughest Feat: <strong className="text-purple-700">{poseName}</strong>
                    </span>
                  </div>
                </div>

                <div className="shrink-0 ml-2">
                  {isProLevel && !isPro ? (
                    <div className="w-7 h-7 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700">
                      <Lock className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Benchmark Verification Engine */}
      {isTestModalOpen && (
        <SkillBenchmarkModal
          skill={activeSkill}
          nextSkill={nextSkill}
          onSuccess={(currId, nxtId) => {
            onVerifyMastery(currId, nxtId);
            setIsTestModalOpen(false);
          }}
          onClose={() => setIsTestModalOpen(false)}
        />
      )}

      {/* Dual Engine Hunter Pro Pass Paywall */}
      <HunterProPassModal
        isOpen={isPaywallOpen}
        onClose={() => setIsPaywallOpen(false)}
        onUnlockSuccess={() => setIsPro(true)}
      />
    </div>
  );
};
