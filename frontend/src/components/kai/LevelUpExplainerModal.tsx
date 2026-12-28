import React, { useState } from 'react';
import { CheckCircle2, X, Flame } from 'lucide-react';
import { AdBannerSlot } from './AdBannerSlot';

interface LevelUpExplainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  skillName: string;
  historyCount: number;
  streakDays: number;
  userIsPro?: boolean;
  onOpenUpgradeModal?: () => void;
}

export const LevelUpExplainerModal: React.FC<LevelUpExplainerModalProps> = ({
  isOpen,
  onClose,
  skillName,
  historyCount,
  streakDays,
  userIsPro,
  onOpenUpgradeModal,
}) => {
  const [hadPain, setHadPain] = useState(false);
  const [rpe, setRpe] = useState(7);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-6 space-y-5 shadow-2xl border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 block">
                WORKOUT LOGGED
              </span>
              <h3 className="text-xl font-black text-slate-900 leading-tight">
                Session Complete!
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Card */}
        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
              {skillName.replace(/_/g, ' ')}
            </div>
            <div className="text-sm font-bold text-slate-700 mt-0.5">
              {historyCount} {historyCount === 1 ? 'session' : 'sessions'} completed
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-emerald-200 text-xs font-extrabold text-[#ED1C24]">
            <Flame className="w-4 h-4 fill-[#ED1C24]" />
            <span>{streakDays}d streak</span>
          </div>
        </div>

        {/* Optional Personal Check-In */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Quick Recovery Note (Optional)
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">How did your joints feel?</span>
            <button
              type="button"
              onClick={() => setHadPain((v) => !v)}
              className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                hadPain ? 'bg-red-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              {hadPain ? 'Felt Discomfort' : 'Felt Great'}
            </button>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-slate-700">Effort (RPE)</span>
              <span className="font-bold text-slate-900">{rpe}/10</span>
            </div>
            <input
              type="range"
              min={4}
              max={10}
              value={rpe}
              onChange={(e) => setRpe(Number(e.target.value))}
              className="w-full accent-[#ED1C24] cursor-pointer"
            />
          </div>

          {hadPain && (
            <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
              Take an extra rest day or swap to an easier progression next session to protect your tendons.
            </p>
          )}
        </div>

        {/* Subtle Post-Workout Ad (Free tier only, hidden for Pro & until ad client ID is set) */}
        <AdBannerSlot
          placement="post_workout"
          userIsPro={userIsPro}
          onUpgradeClick={() => {
            onClose();
            onOpenUpgradeModal?.();
          }}
        />

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3.5 rounded-2xl bg-[#111111] hover:bg-black text-white text-sm font-extrabold cursor-pointer transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
};
