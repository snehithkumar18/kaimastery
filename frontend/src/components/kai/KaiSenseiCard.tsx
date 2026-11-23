import React from 'react';
import { Sparkles, ShieldAlert, Award, Dumbbell } from 'lucide-react';

interface KaiSenseiCardProps {
  pose?: 'welcome' | 'advice' | 'caution' | 'celebrate';
  quote: string;
  subtext?: string;
}

export const KaiSenseiCard: React.FC<KaiSenseiCardProps> = ({
  pose = 'welcome',
  quote,
  subtext
}) => {
  const getBadge = () => {
    switch (pose) {
      case 'caution':
        return {
          icon: <ShieldAlert className="w-4 h-4 text-rose-500" />,
          label: 'Kai Biomechanics Caution',
          accent: 'border-rose-100 bg-rose-50/50'
        };
      case 'celebrate':
        return {
          icon: <Award className="w-4 h-4 text-amber-500" />,
          label: 'Kai Mastery Breakthrough',
          accent: 'border-amber-100 bg-amber-50/50'
        };
      default:
        return {
          icon: <Sparkles className="w-4 h-4 text-[#7C3AED]" />,
          label: 'Kai Sensei Advice',
          accent: 'border-purple-100 bg-purple-50/50'
        };
    }
  };

  const badge = getBadge();

  return (
    <div className="rounded-xl p-4 border border-slate-200 bg-white shadow-sm transition-all mb-4">
      <div className="flex items-start gap-3.5">
        {/* Avatar Representation */}
        <div className="relative">
          <div className="w-11 h-11 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center flex-shrink-0">
            <span className="text-[#7C3AED] font-bold text-sm tracking-wider">KAI</span>
          </div>
          <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border border-white flex items-center justify-center">
            <Dumbbell className="w-2 h-2 text-white" />
          </div>
        </div>

        {/* Dialogue Bubble */}
        <div className="flex-1">
          <div className="flex items-center gap-1.5 mb-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            {badge.icon}
            <span>{badge.label}</span>
          </div>
          <p className="text-sm font-semibold text-slate-800 leading-snug">
            "{quote}"
          </p>
          {subtext && (
            <p className="text-xs text-slate-500 font-normal mt-1">
              {subtext}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
