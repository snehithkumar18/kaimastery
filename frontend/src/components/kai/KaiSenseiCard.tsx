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
    <div className={`rounded-3xl p-5 border ${badge.accent} bg-white shadow-sm transition-all hover:shadow-md mb-4`}>
      <div className="flex items-start gap-4">
        {/* Avatar Representation */}
        <div className="relative">
          <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-[#6D28D9] via-[#7C3AED] to-[#8B5CF6] p-0.5 shadow-md shadow-purple-600/20 flex-shrink-0">
            <div className="w-full h-full bg-[#111827] rounded-[14px] flex items-center justify-center">
              <span className="text-white font-black text-xl tracking-wider">KAI</span>
            </div>
          </div>
          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
            <Dumbbell className="w-2.5 h-2.5 text-white" />
          </div>
        </div>

        {/* Dialogue Bubble */}
        <div className="flex-1">
          <div className="flex items-center gap-1.5 mb-1 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            {badge.icon}
            <span>{badge.label}</span>
          </div>
          <p className="text-sm font-semibold text-slate-800 leading-snug">
            "{quote}"
          </p>
          {subtext && (
            <p className="text-xs text-slate-400 font-medium mt-1">
              {subtext}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
