import React, { useState } from 'react';

interface SkillIllustrationProps {
  skillId: string;
  className?: string;
}

export const SkillIllustration: React.FC<SkillIllustrationProps> = ({ skillId, className = 'w-full h-52' }) => {
  const [imageError, setImageError] = useState(false);

  const imageSrc = skillId === 'push_up' ? '/poses/kai_pushup_loop.gif' : `/poses/${skillId}.png`;

  return (
    <div className={`relative rounded-3xl bg-gradient-to-b from-[#F5F3FF] to-[#EDE9FE] border border-purple-200/80 p-3 flex flex-col items-center justify-center overflow-hidden shadow-inner ${className}`}>
      
      {/* Ambient Radial Glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-purple-400/10 via-transparent to-indigo-500/15 pointer-events-none" />

      {/* Actual Anime Kai Character Pose */}
      {!imageError ? (
        <div className="relative w-full h-full flex items-center justify-center p-1 z-10">
          <img
            src={imageSrc}
            alt={`Kai performing ${skillId}`}
            onError={() => setImageError(true)}
            className="w-full h-full object-contain filter drop-shadow-[0_8px_16px_rgba(109,40,217,0.22)] transition-transform duration-300 hover:scale-105"
          />

          {/* Form Cue Callout Tag */}
          <div className="absolute bottom-1 right-2 px-2.5 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md text-[10px] font-extrabold text-white border border-white/20 shadow-sm">
            KAI FORM CUE
          </div>
        </div>
      ) : (
        <div className="text-xs font-bold text-slate-400">
          Kai Movement Pose
        </div>
      )}
    </div>
  );
};
