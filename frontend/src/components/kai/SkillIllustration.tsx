import React, { useState } from 'react';
import { Lock } from 'lucide-react';

export const SKILL_TOUGHEST_POSE_MAP: Record<string, { img: string; name: string }> = {
  // Level 1
  push_up: { img: '/poses/kai_pushup_loop.gif', name: 'Strict Push-Up' },
  // Level 2
  scapular_conditioning: { img: '/poses/inverted_row.jpg', name: 'Inverted Australian Row' },
  // Level 3
  pull_up_and_dips: { img: '/poses/pull_up.jpg', name: 'Strict Bar Pull-Up' },
  pull_up: { img: '/poses/pull_up.jpg', name: 'Strict Bar Pull-Up' },
  dips: { img: '/poses/dips.jpg', name: 'Parallel Bar Dip' },
  // Level 4
  crow_and_leverage: { img: '/poses/crow_pose.jpg', name: 'Crow Pose / Frog Stand' },
  crow_pose: { img: '/poses/crow_pose.jpg', name: 'Crow Pose' },
  // Level 5
  elbow_lever_and_hang: { img: '/poses/elbow_lever.jpg', name: 'Elbow Lever Balance' },
  elbow_lever: { img: '/poses/elbow_lever.jpg', name: 'Elbow Lever' },
  // Level 6
  l_sit_compression: { img: '/poses/l_sit.jpg', name: 'Strict Floor L-Sit Hold' },
  l_sit: { img: '/poses/l_sit.jpg', name: 'Floor L-Sit Hold' },
  // Level 7
  back_lever_and_pistol: { img: '/poses/back_lever.jpg', name: 'Full Back Lever' },
  back_lever: { img: '/poses/back_lever.jpg', name: 'Full Back Lever' },
  // Level 8
  handstand_and_dragon_flag: { img: '/poses/handstand.jpg', name: 'Freestanding Handstand' },
  handstand: { img: '/poses/handstand.jpg', name: 'Freestanding Handstand' },
  // Level 9
  muscle_up_and_straddle_fl: { img: '/poses/muscle_up.jpg', name: 'Strict Bar Muscle-Up' },
  muscle_up: { img: '/poses/muscle_up.jpg', name: 'Strict Bar Muscle-Up' },
  // Level 10
  freestanding_hspu_and_vsit: { img: '/poses/hspu.jpg', name: 'Freestanding HSPU' },
  hspu: { img: '/poses/hspu.jpg', name: 'Freestanding HSPU' },
  // Level 11
  front_lever_and_human_flag: { img: '/poses/human_flag.jpg', name: 'The Human Flag' },
  human_flag: { img: '/poses/human_flag.jpg', name: 'The Human Flag' },
  front_lever: { img: '/poses/front_lever.jpg', name: 'Front Lever' },
  // Level 12
  straddle_planche_and_fl_rows: { img: '/poses/straddle_planche.jpg', name: 'Straddle Planche' },
  straddle_planche: { img: '/poses/straddle_planche.jpg', name: 'Straddle Planche' },
  // Level 13
  one_arm_pullup_and_manna: { img: '/poses/one_arm_pullup.jpg', name: 'The One-Arm Pull-Up' },
  one_arm_pullup: { img: '/poses/one_arm_pullup.jpg', name: 'One-Arm Pull-Up' },
  // Level 14
  full_planche_and_hefesto: { img: '/poses/planche.jpg', name: 'Full Planche Levitation' },
  planche: { img: '/poses/planche.jpg', name: 'Full Planche' },
  // Level 15
  iron_cross_and_planche_pushups: { img: '/poses/iron_cross.jpg', name: 'Ring Iron Cross' },
  iron_cross: { img: '/poses/iron_cross.jpg', name: 'Ring Iron Cross' },
  // Level 16
  maltese_and_two_finger_pushup: { img: '/poses/two_finger_pushup.jpg', name: 'Two-Finger Push-Up' },
  two_finger_pushup: { img: '/poses/two_finger_pushup.jpg', name: 'Two-Finger Push-Up' },
  // Level 17
  shadow_monarch_apex: { img: '/poses/two_finger_handstand.jpg', name: 'Two-Finger Handstand' },
  two_finger_handstand: { img: '/poses/two_finger_handstand.jpg', name: 'Two-Finger Handstand' }
};

export const LEVEL_TOUGHEST_POSE_MAP: Record<number, { img: string; name: string }> = {
  1: { img: '/poses/kai_pushup_loop.gif', name: 'Strict Push-Up' },
  2: { img: '/poses/inverted_row.jpg', name: 'Inverted Row' },
  3: { img: '/poses/pull_up.jpg', name: 'Strict Pull-Up' },
  4: { img: '/poses/crow_pose.jpg', name: 'Crow Pose / Frog Stand' },
  5: { img: '/poses/elbow_lever.jpg', name: 'The Elbow Lever' },
  6: { img: '/poses/l_sit.jpg', name: 'Floor L-Sit Hold' },
  7: { img: '/poses/back_lever.jpg', name: 'Full Back Lever' },
  8: { img: '/poses/handstand.jpg', name: 'Freestanding Handstand' },
  9: { img: '/poses/muscle_up.jpg', name: 'Strict Bar Muscle-Up' },
  10: { img: '/poses/hspu.jpg', name: 'Freestanding HSPU' },
  11: { img: '/poses/human_flag.jpg', name: 'The Human Flag' },
  12: { img: '/poses/straddle_planche.jpg', name: 'Straddle Planche' },
  13: { img: '/poses/one_arm_pullup.jpg', name: 'The One-Arm Pull-Up' },
  14: { img: '/poses/planche.jpg', name: 'The Full Planche' },
  15: { img: '/poses/iron_cross.jpg', name: 'Ring Iron Cross' },
  16: { img: '/poses/two_finger_pushup.jpg', name: 'Two-Finger Push-Up' },
  17: { img: '/poses/two_finger_handstand.jpg', name: 'Two-Finger Handstand' }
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
  const imageSrc = poseInfo ? poseInfo.img : (skillId === 'push_up' ? '/poses/kai_pushup_loop.gif' : `/poses/${skillId}.jpg`);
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
      )}
    </div>
  );
};
