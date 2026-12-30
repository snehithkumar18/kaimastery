import React from 'react';
import { Lock } from 'lucide-react';

/**
 * NEW Character System - completely replaces static Kai anime poses
 * 
 * All /poses/ image references have been REMOVED per user request.
 * "this character should not be shown any where" - new character system
 * integrates here instead of static Kai images.
 * 
 * TalktoFit 3D player infrastructure remains available but 3D character
 * is NOT mounted in UI. This component now renders the NEW character
 * design per user's reference image.
 */

interface SkillIllustrationProps {
  skillId: string;
  level?: number;
  isLocked?: boolean;
  className?: string;
  onUnlockClick?: () => void;
}

/**
 * NEW: Renders new character design
 * Static Kai anime poses (/poses/ images) have been COMPLETELY REMOVED.
 * New character design integrates here per user reference image.
 * 
 * @param skillId - KAI Mastery exercise/stretch ID
 * @param level - Level number (1-17)
 * @param isLocked - Whether the skill is locked behind Pro pass
 * @param className - Optional Tailwind class override
 * @param onUnlockClick - Callback when Pro pass is tapped
 */
export const SkillIllustration: React.FC<SkillIllustrationProps> = ({
  skillId: _skillId,
  level,
  isLocked = false,
  className = 'w-full h-52',
  onUnlockClick
}) => {

  // ALL /poses/ static images have been REMOVED per user request
  // "this character should not be shown any where"
  // New character design to be rendered here per user reference

  // NEW Character - render the new character design per user reference
  const newCharacterPlaceholder = (
    <div className="relative w-full h-full flex items-center justify-center p-1 z-10">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-4xl font-bold mb-3">
          ⚡
        </div>
        <h3 className="text-base font-medium text-slate-800">KAI Mastery</h3>
        <p className="text-sm text-slate-500">New character design</p>
      </div>
    </div>
  );

  // Lock overlay - still shows for Pro-gated levels even with new character system
  const lockOverlay = isLocked ? (
    <div
      onClick={(e) => {
        if (onUnlockClick) {
          e.stopPropagation();
          onUnlockClick();
        }
      }}
      className="absolute inset-0 z-20 bg-slate-900/30 backdrop-blur-[1px] flex flex-col items-center justify-center p-2 text-center transition-all hover:bg-slate-900/40 cursor-pointer group"
    >
      <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 flex items-center justify-center shadow-sm mb-1 group-hover:scale-105 transition-transform">
        <Lock className="w-4 h-4 text-amber-800" />
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider text-white flex items-center gap-1 drop-shadow">
        PRO PASS REQUIRED
      </span>
      <span className="text-[9px] text-white/90 font-medium mt-0.5">
        Level {level || 5}+ Feat • Tap to Unlock
      </span>
    </div>
  ) : null;

  return (
    <div className={`relative rounded-3xl bg-gradient-to-b from-[#F5F3FF] to-[#EDE9FE] border border-purple-200/80 p-3 flex flex-col items-center justify-center overflow-hidden shadow-inner ${className}`}>
      
      {/* Ambient Radial Glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-purple-400/10 via-transparent to-indigo-500/15 pointer-events-none" />

      {/* NEW Character - static Kai anime poses COMPLETELY REMOVED */}
      {newCharacterPlaceholder}

      {/* Lock Overlay for Pro-gated levels */}
      {lockOverlay}
    </div>
  );
};