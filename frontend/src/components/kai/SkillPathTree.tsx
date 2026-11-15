import React, { useState } from 'react';
import type { Stage } from '../../domain/models/types';
import { CheckCircle2, Lock, ChevronRight, Target, Flame } from 'lucide-react';

interface SkillPathTreeProps {
  stages: Stage[];
  currentStageId: string;
  onSelectStage?: (stage: Stage) => void;
}

export const SkillPathTree: React.FC<SkillPathTreeProps> = ({
  stages,
  currentStageId,
  onSelectStage
}) => {
  const [selectedStage, setSelectedStage] = useState<Stage | null>(
    stages.find((s) => s.id === currentStageId) || stages[0]
  );

  const currentIndex = stages.findIndex((s) => s.id === currentStageId);

  return (
    <div className="space-y-4">
      {/* Header Info */}
      <div className="flex items-center justify-between px-1">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED]">
            Skill Roadmap
          </span>
          <h3 className="text-base font-extrabold text-slate-900">
            First Strict Pull-Up Path
          </h3>
        </div>
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-100 text-[#6D28D9] text-xs font-bold">
          <Flame className="w-3.5 h-3.5 fill-[#6D28D9]" />
          <span>Stage {currentIndex + 1} of {stages.length}</span>
        </div>
      </div>

      {/* Vertical Interactive Node Stream */}
      <div className="relative pl-6 space-y-4 before:absolute before:left-[21px] before:top-4 before:bottom-4 before:w-[2.5px] before:bg-gradient-to-b before:from-[#7C3AED] before:via-purple-200 before:to-slate-200">
        {stages.map((stage, idx) => {
          const isPassed = idx < currentIndex;
          const isCurrent = stage.id === currentStageId;
          const isLocked = idx > currentIndex;

          return (
            <div
              key={stage.id}
              onClick={() => {
                setSelectedStage(stage);
                onSelectStage?.(stage);
              }}
              className={`relative cursor-pointer transition-all duration-200 p-4 rounded-2xl border ${
                isCurrent
                  ? 'bg-gradient-to-r from-purple-50/80 to-white border-[#7C3AED] shadow-md shadow-purple-500/10 scale-[1.02]'
                  : isPassed
                  ? 'bg-white border-slate-200/90 hover:border-purple-200'
                  : 'bg-slate-50/60 border-slate-200/60 opacity-75 hover:opacity-100'
              }`}
            >
              {/* Left Pin Indicator */}
              <div
                className={`absolute -left-[31px] top-5 w-6 h-6 rounded-full flex items-center justify-center border-2 ${
                  isCurrent
                    ? 'bg-[#7C3AED] border-white text-white shadow-md shadow-purple-500/30'
                    : isPassed
                    ? 'bg-emerald-500 border-white text-white'
                    : 'bg-slate-200 border-white text-slate-500'
                }`}
              >
                {isPassed ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : isLocked ? (
                  <Lock className="w-3 h-3" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                )}
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-900 text-white">
                      {stage.rankTitle}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-bold text-[#7C3AED] uppercase tracking-wider animate-pulse">
                        ● Current Rank
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {stage.name}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                    {stage.summary}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Stage Detail Drawer */}
      {selectedStage && (
        <div className="p-4 rounded-3xl bg-white border border-purple-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Stage Benchmarks
            </span>
            <span className="text-xs font-bold text-[#7C3AED]">
              {selectedStage.rankTitle}
            </span>
          </div>

          <div className="space-y-2">
            <div className="text-xs text-slate-600 font-medium">
              <span className="font-bold text-slate-800">Biomechanics Focus:</span>{' '}
              {selectedStage.focus.join(' • ')}
            </div>

            <div className="bg-[#F8F7FD] p-3 rounded-2xl border border-purple-100/60">
              <span className="text-[11px] font-bold text-[#6D28D9] block mb-1 flex items-center gap-1">
                <Target className="w-3.5 h-3.5" />
                Criteria to Move Up
              </span>
              <ul className="space-y-1">
                {selectedStage.exitCriteria.map((crit, idx) => (
                  <li key={idx} className="text-xs text-slate-700 flex items-center gap-1.5 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
                    <span>{crit.testId.replace(/_/g, ' ')}:</span>
                    <span className="font-bold text-slate-900">
                      ≥ {crit.value} {crit.unit || 'reps'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
