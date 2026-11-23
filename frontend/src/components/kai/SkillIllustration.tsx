import React, { useState } from 'react';
import { Lock } from 'lucide-react';

export const SKILL_TOUGHEST_POSE_MAP: Record<string, { img: string; name: string }> = {
  // Level 1
  push_up: { img: '/poses/kai_pushup_loop.gif', name: 'Strict Push-Up' },
  // Level 2
  scapular_conditioning: { img: '/poses/inverted_row.png', name: 'Inverted Australian Row' },
  // Level 3
  pull_up_and_dips: { img: '/poses/pull_up.png', name: 'Strict Bar Pull-Up' },
  pull_up: { img: '/poses/pull_up.png', name: 'Strict Bar Pull-Up' },
  dips: { img: '/poses/dips.png', name: 'Parallel Bar Dip' },
  // Level 4
  crow_and_leverage: { img: '/poses/crow_pose.png', name: 'Crow Pose / Frog Stand' },
  crow_pose: { img: '/poses/crow_pose.png', name: 'Crow Pose' },
  // Level 5
  elbow_lever_and_hang: { img: '/poses/elbow_lever.png', name: 'Elbow Lever Balance' },
  elbow_lever: { img: '/poses/elbow_lever.png', name: 'Elbow Lever' },
  // Level 6
  l_sit_compression: { img: '/poses/l_sit.png', name: 'Strict Floor L-Sit Hold' },
  l_sit: { img: '/poses/l_sit.png', name: 'Floor L-Sit Hold' },
  // Level 7
  back_lever_and_pistol: { img: '/poses/back_lever.png', name: 'Full Back Lever' },
  back_lever: { img: '/poses/back_lever.png', name: 'Full Back Lever' },
  // Level 8
  handstand_and_dragon_flag: { img: '/poses/handstand.png', name: 'Freestanding Handstand' },
  handstand: { img: '/poses/handstand.png', name: 'Freestanding Handstand' },
  // Level 9
  muscle_up_and_straddle_fl: { img: '/poses/muscle_up.png', name: 'Strict Bar Muscle-Up' },
  muscle_up: { img: '/poses/muscle_up.png', name: 'Strict Bar Muscle-Up' },
  // Level 10
  freestanding_hspu_and_vsit: { img: '/poses/hspu.png', name: 'Freestanding HSPU' },
  hspu: { img: '/poses/hspu.png', name: 'Freestanding HSPU' },
  // Level 11
  front_lever_and_human_flag: { img: '/poses/human_flag.png', name: 'The Human Flag' },
  human_flag: { img: '/poses/human_flag.png', name: 'The Human Flag' },
  front_lever: { img: '/poses/front_lever.png', name: 'Front Lever' },
  // Level 12
  straddle_planche_and_fl_rows: { img: '/poses/straddle_planche.png', name: 'Straddle Planche' },
  straddle_planche: { img: '/poses/straddle_planche.png', name: 'Straddle Planche' },
  // Level 13
  one_arm_pullup_and_manna: { img: '/poses/one_arm_pullup.png', name: 'The One-Arm Pull-Up' },
  one_arm_pullup: { img: '/poses/one_arm_pullup.png', name: 'One-Arm Pull-Up' },
  // Level 14
  full_planche_and_hefesto: { img: '/poses/planche.png', name: 'Full Planche Levitation' },
  planche: { img: '/poses/planche.png', name: 'Full Planche' },
  // Level 15
  iron_cross_and_planche_pushups: { img: '/poses/iron_cross.png', name: 'Ring Iron Cross' },
  iron_cross: { img: '/poses/iron_cross.png', name: 'Ring Iron Cross' },
  // Level 16
  maltese_and_two_finger_pushup: { img: '/poses/two_finger_pushup.png', name: 'Two-Finger Push-Up' },
  two_finger_pushup: { img: '/poses/two_finger_pushup.png', name: 'Two-Finger Push-Up' },
  // Level 17
  shadow_monarch_apex: { img: '/poses/two_finger_handstand.png', name: 'Two-Finger Handstand' },
  two_finger_handstand: { img: '/poses/two_finger_handstand.png', name: 'Two-Finger Handstand' }
};

export const LEVEL_TOUGHEST_POSE_MAP: Record<number, { img: string; name: string }> = {
  1: { img: '/poses/kai_pushup_loop.gif', name: 'Strict Push-Up' },
  2: { img: '/poses/inverted_row.png', name: 'Inverted Row' },
  3: { img: '/poses/pull_up.png', name: 'Strict Pull-Up' },
  4: { img: '/poses/crow_pose.png', name: 'Crow Pose / Frog Stand' },
  5: { img: '/poses/elbow_lever.png', name: 'The Elbow Lever' },
  6: { img: '/poses/l_sit.png', name: 'Floor L-Sit Hold' },
  7: { img: '/poses/back_lever.png', name: 'Full Back Lever' },
  8: { img: '/poses/handstand.png', name: 'Freestanding Handstand' },
  9: { img: '/poses/muscle_up.png', name: 'Strict Bar Muscle-Up' },
  10: { img: '/poses/hspu.png', name: 'Freestanding HSPU' },
  11: { img: '/poses/human_flag.png', name: 'The Human Flag' },
  12: { img: '/poses/straddle_planche.png', name: 'Straddle Planche' },
  13: { img: '/poses/one_arm_pullup.png', name: 'The One-Arm Pull-Up' },
  14: { img: '/poses/planche.png', name: 'The Full Planche' },
  15: { img: '/poses/iron_cross.png', name: 'Ring Iron Cross' },
  16: { img: '/poses/two_finger_pushup.png', name: 'Two-Finger Push-Up' },
  17: { img: '/poses/two_finger_handstand.png', name: 'Two-Finger Handstand' }
};

interface SkillIllustrationProps {
  skillId: string;
  level?: number;
  isLocked?: boolean;
  className?: string;
  onUnlockClick?: () => void;
}

export const SkillIllustration: React.FC<SkillIllustrationProps> = ({
  skillId,
  level,
  isLocked = false,
  className = 'w-full h-52',
  onUnlockClick
}) => {
  const [imageError, setImageError] = useState(false);

  // Lookup pose info by skillId or level fallback
  const poseInfo = SKILL_TOUGHEST_POSE_MAP[skillId] || (level ? LEVEL_TOUGHEST_POSE_MAP[level] : undefined);
  const imageSrc = poseInfo ? poseInfo.img : (skillId === 'push_up' ? '/poses/kai_pushup_loop.gif' : `/poses/${skillId}.png`);
  const poseName = poseInfo?.name || 'Kai Form Cue';

  return (
    <div className={`relative rounded-3xl bg-gradient-to-b from-[#F5F3FF] to-[#EDE9FE] border border-purple-200/80 p-3 flex flex-col items-center justify-center overflow-hidden shadow-inner ${className}`}>
      
      {/* Ambient Radial Glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-purple-400/10 via-transparent to-indigo-500/15 pointer-events-none" />

      {/* Actual Anime Kai Character Pose - Always visible underneath */}
      {!imageError ? (
        <div className="relative w-full h-full flex items-center justify-center p-1 z-10">
          <img
            src={imageSrc}
            alt={`Kai performing ${poseName}`}
            onError={() => setImageError(true)}
            className={`w-full h-full object-contain filter drop-shadow-[0_8px_16px_rgba(109,40,217,0.22)] transition-transform duration-300 hover:scale-105 ${
              isLocked ? 'brightness-90 contrast-95' : ''
            }`}
          />

          {/* Form Cue Callout Tag */}
          <div className="absolute bottom-1 right-2 px-2.5 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md text-[10px] font-extrabold text-white border border-white/20 shadow-sm z-10">
            {poseName}
          </div>
        </div>
      ) : (
        <div className="text-xs font-bold text-slate-400">
          {poseName}
        </div>
      )}

      {/* Lock Overlay for Level 5+ when locked, while preserving pose visibility */}
      {isLocked && (
        <div
          onClick={(e) => {
            if (onUnlockClick) {
              e.stopPropagation();
              onUnlockClick();
            }
          }}
          className="absolute inset-0 z-20 bg-slate-950/45 backdrop-blur-[1.5px] flex flex-col items-center justify-center p-2 text-center transition-all hover:bg-slate-950/55 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/40 mb-1.5 group-hover:scale-110 transition-transform">
            <Lock className="w-5 h-5 text-slate-950 fill-slate-950" />
          </div>
          <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 drop-shadow flex items-center gap-1">
            <span>🔒 PRO PASS REQUIRED</span>
          </span>
          <span className="text-[9px] text-white/90 font-bold mt-0.5">
            Level {level || 5}+ Toughest Feat • Tap to Unlock
          </span>
        </div>
      )}
    </div>
  );
};
