import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import type { User } from '../../types';
import { acceptDisclaimer, isDisclaimerAccepted } from '../../lib/prefs';

interface MedicalDisclaimerProps {
  user?: User | null;
}

export const MedicalDisclaimer: React.FC<MedicalDisclaimerProps> = ({ user }) => {
  const [accepted, setAccepted] = useState(() => isDisclaimerAccepted(user));

  if (accepted || isDisclaimerAccepted(user)) {
    return null;
  }

  const handleAccept = () => {
    acceptDisclaimer();
    setAccepted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="medical-disclaimer-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 id="medical-disclaimer-title" className="text-base font-black text-slate-900">
              Health &amp; Safety Notice
            </h2>
            <p className="text-[11px] font-semibold text-slate-500">
              Please review before starting training
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-700 leading-relaxed">
          This app is for general fitness information, not medical advice. Consult a doctor before
          starting any exercise program, especially if you have heart, joint, or blood pressure
          conditions. Stop exercising immediately if you feel sharp pain, dizziness, or discomfort.
        </p>

        <button
          type="button"
          onClick={handleAccept}
          className="w-full py-3 rounded-2xl bg-[#111111] hover:bg-black text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>I Understand &amp; Agree</span>
        </button>
      </div>
    </div>
  );
};
