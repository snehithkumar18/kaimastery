import React, { useState } from 'react';
import { TrendingUp, Check, ShieldCheck, Sparkles } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

interface OverloadAdaptationCardProps {
  totalSessions: number;
  currentSkillName: string;
  onApplyAdaptation?: (incrementReps: number) => void;
}

export const OverloadAdaptationCard: React.FC<OverloadAdaptationCardProps> = ({
  totalSessions,
  currentSkillName,
  onApplyAdaptation
}) => {
  const [isAccepted, setIsAccepted] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Trigger adaptation proposal if trainee has logged >= 2 sessions
  if (totalSessions < 2 || isDismissed) return null;

  const handleAccept = () => {
    setIsAccepted(true);
    audioEngine.playSuccessFanfare();
    audioEngine.speakKai('Volume increased. Let’s build progressive overload.');
    onApplyAdaptation?.(1);
  };

  return (
    <div className="rounded-3xl bg-gradient-to-r from-purple-50 via-indigo-50/70 to-purple-50 p-5 border border-purple-200/90 shadow-sm relative overflow-hidden mb-4">
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-2xl bg-[#7C3AED] text-white flex items-center justify-center flex-shrink-0 shadow-md shadow-purple-500/25">
          <TrendingUp className="w-5 h-5" />
        </div>

        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#6D28D9] flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Progressive Overload Adaptation
            </span>
            <span className="text-[10px] font-bold text-slate-400">
              {totalSessions} Sessions Logged
            </span>
          </div>

          <h4 className="text-sm font-extrabold text-slate-900">
            {isAccepted ? 'Overload Applied to Your Routine!' : `Advance ${currentSkillName} Volume?`}
          </h4>

          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            {isAccepted
              ? 'Kai updated your working sets by +1 rep. Neuromuscular recruitment stimulated.'
              : 'Consistent clean form detected. The progression engine suggests adding +1 rep to your working sets to stimulate hypertrophy.'}
          </p>

          {!isAccepted ? (
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleAccept}
                className="px-4 py-2 rounded-full bg-[#111827] text-white text-xs font-bold hover:bg-black transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Accept +1 Rep Target</span>
              </button>
              <button
                onClick={() => setIsDismissed(true)}
                className="px-3.5 py-2 rounded-full text-slate-500 hover:text-slate-800 text-xs font-semibold cursor-pointer"
              >
                Keep Current
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Routine auto-updated in local database.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
