import React, { useState, useEffect } from 'react';
import { CheckCircle2, X, Flame, Trophy, Sparkles } from 'lucide-react';
import { AdBannerSlot } from './AdBannerSlot';
import { audioEngine } from '../../lib/audioEngine';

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

  useEffect(() => {
    if (isOpen) {
      audioEngine.playSuccessFanfare();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const confettiParticles = [
    { left: '10%', delay: '0s', color: '#10B981', size: 8 },
    { left: '22%', delay: '0.08s', color: '#F59E0B', size: 10 },
    { left: '35%', delay: '0.04s', color: '#EF4444', size: 7 },
    { left: '48%', delay: '0.12s', color: '#3B82F6', size: 9 },
    { left: '62%', delay: '0.06s', color: '#EC4899', size: 8 },
    { left: '75%', delay: '0.1s', color: '#10B981', size: 10 },
    { left: '88%', delay: '0.03s', color: '#FACC15', size: 7 },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <style>{`
        @keyframes kaiModalPop {
          0% { opacity: 0; transform: scale(0.9) translateY(18px); }
          65% { opacity: 1; transform: scale(1.02) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes kaiConfettiBurst {
          0% { opacity: 0; transform: translateY(20px) scale(0.4) rotate(0deg); }
          25% { opacity: 1; }
          100% { opacity: 0; transform: translateY(-90px) scale(1.1) rotate(240deg); }
        }
      `}</style>
      <div
        className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-6 space-y-5 shadow-2xl border border-slate-100 relative overflow-hidden"
        style={{ animation: 'kaiModalPop 0.42s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Celebratory Confetti Particles */}
        <div className="pointer-events-none absolute inset-x-0 top-12 h-28 overflow-visible">
          {confettiParticles.map((p, idx) => (
            <span
              key={idx}
              className="absolute rounded-sm"
              style={{
                left: p.left,
                top: '55%',
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                animation: `kaiConfettiBurst 1.35s ease-out ${p.delay} forwards`,
              }}
            />
          ))}
        </div>

        {/* Header */}
        <div className="flex items-start justify-between relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/30 animate-bounce">
              <Trophy className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-400 text-slate-900 flex items-center justify-center shadow-xs">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>WORKOUT LOGGED</span>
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
