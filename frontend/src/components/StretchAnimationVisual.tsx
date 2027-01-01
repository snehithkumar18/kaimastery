import React from 'react';
import type { StretchAnimationType } from '../lib/personalizedWorkoutEngine';
import { TalkToFitPlayer3D } from './kai/TalkToFitPlayer3D';

const STRETCH_TO_TALKTOFIT_ID: Partial<Record<StretchAnimationType, string>> = {
  wrist_circles: 'stretch_wrist_decompression',
  chest_opener: 'stretch_chest_pectoral_opener',
  scapular_cars: 'stretch_scapular_cars',
  lat_hang_stretch: 'stretch_lat_thoracic_release',
  pike_hamstring: 'stretch_pike_hip_compression',
  shoulder_dislocate: 'stretch_shoulder_dislocate_glide',
  bicep_wall_stretch: 'stretch_lat_thoracic_release',
  side_bend_reach: 'stretch_chest_pectoral_opener',
  finger_tendon_prep: 'stretch_wrist_decompression',
};

interface StretchAnimationVisualProps {
  animationType: StretchAnimationType;
  gender?: string;
  musclePart: string;
  compact?: boolean;
  heroOnly?: boolean;
}

const STRETCH_COLOR_MAP: Record<StretchAnimationType, { accent: string; badge: string; jointAngle: string }> = {
  wrist_circles: { accent: '#ED1C24', badge: 'Carpal Mobility', jointAngle: '90° Wrist Extension Pulse' },
  chest_opener: { accent: '#ED1C24', badge: 'Anterior Arc', jointAngle: '135° Scapular Retraction' },
  scapular_cars: { accent: '#6C5CE7', badge: 'Scapular Glide', jointAngle: '360° Protraction-Depression' },
  lat_hang_stretch: { accent: '#2563EB', badge: 'Overhead Decompression', jointAngle: '180° Lat Elongation' },
  pike_hamstring: { accent: '#EA580C', badge: 'Posterior Hinge', jointAngle: '45°–90° Hip Compression' },
  bicep_wall_stretch: { accent: '#E11D48', badge: 'Distal Tendon Prep', jointAngle: '180° Supinated Lockout' },
  shoulder_dislocate: { accent: '#7C3AED', badge: 'Rotator Capsule', jointAngle: '270° Full Circumduction' },
  side_bend_reach: { accent: '#0D9488', badge: 'Lateral Oblique', jointAngle: '35° Lateral Spine Reach' },
  finger_tendon_prep: { accent: '#DC2626', badge: 'Digital Pulley Armor', jointAngle: 'Active Tendon Flare' }
};

const STRETCH_VIDEO_MAP: Partial<Record<StretchAnimationType, string>> = {
  bicep_wall_stretch: '/videos/kai_stretch_bicep_loop.mp4',
  side_bend_reach: '/videos/kai_stretch_oblique_loop.mp4',
  finger_tendon_prep: '/videos/kai_stretch_finger_loop.mp4'
};

export const StretchAnimationVisual: React.FC<StretchAnimationVisualProps> = ({
  animationType,
  gender = 'Male',
  musclePart,
  compact = false,
  heroOnly = false
}) => {
  const isFemale = gender.toLowerCase() === 'female';
  const shoulderW = isFemale ? 14 : 18;
  const hipW = isFemale ? 14 : 12;
  const meta = STRETCH_COLOR_MAP[animationType];
  const videoUrl = STRETCH_VIDEO_MAP[animationType];
  const ttfStretchId = STRETCH_TO_TALKTOFIT_ID[animationType];

  if (ttfStretchId && !compact) {
    return (
      <TalkToFitPlayer3D
        kaiId={ttfStretchId}
        compact={false}
        heightClass={heroOnly ? 'h-72 sm:h-80' : 'h-56'}
      />
    );
  }

  const renderAnimatedFigure = () => {
    switch (animationType) {
      case 'wrist_circles':
        return (
          <svg viewBox="0 0 180 120" className="w-full h-full">
            {/* Floor line */}
            <line x1="20" y1="100" x2="160" y2="100" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
            {/* Forearms leaning onto palms */}
            <g className="origin-[90px_92px] animate-[kaiRock_2.8s_ease-in-out_infinite]">
              {/* Torso */}
              <path
                d={`M65,42 L115,42 L112,72 L68,72 Z`}
                fill="#0F172A"
                rx="8"
              />
              {/* Head */}
              <circle cx="90" cy="24" r="11" fill="#1E293B" />
              {/* Arms straight down */}
              <line x1="70" y1="45" x2="62" y2="96" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
              <line x1="110" y1="45" x2="118" y2="96" stroke="#1E293B" strokeWidth="7" strokeLinecap="round" />
            </g>
            {/* Palms & Glowing Wrist Targets */}
            <ellipse cx="62" cy="97" rx="9" ry="3.5" fill="#0F172A" />
            <ellipse cx="118" cy="97" rx="9" ry="3.5" fill="#0F172A" />
            <circle cx="62" cy="92" r="9" fill={meta.accent} opacity="0.28" className="animate-ping" />
            <circle cx="118" cy="92" r="9" fill={meta.accent} opacity="0.28" className="animate-ping" />
            <circle cx="62" cy="92" r="4.5" fill={meta.accent} />
            <circle cx="118" cy="92" r="4.5" fill={meta.accent} />
            {/* Circular rotation guide arcs */}
            <path d="M46,84 A16,8 0 1,1 76,84" fill="none" stroke={meta.accent} strokeWidth="2" strokeDasharray="3 2" />
            <path d="M104,84 A16,8 0 1,1 134,84" fill="none" stroke={meta.accent} strokeWidth="2" strokeDasharray="3 2" />
          </svg>
        );

      case 'chest_opener':
        return (
          <svg viewBox="0 0 180 120" className="w-full h-full">
            <line x1="30" y1="106" x2="150" y2="106" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
            {/* Standing Athlete */}
            <circle cx="90" cy="24" r="10" fill="#0F172A" />
            <path d={`M${90 - shoulderW},38 L${90 + shoulderW},38 L${90 + hipW},74 L${90 - hipW},74 Z`} fill="#0F172A" />
            <line x1="83" y1="74" x2="80" y2="104" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
            <line x1="97" y1="74" x2="100" y2="104" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
            {/* Sweeping Open Arms */}
            <g className="origin-[74px_41px] animate-[kaiArmLeft_3s_ease-in-out_infinite]">
              <line x1="74" y1="41" x2="34" y2="34" stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
              <circle cx="33" cy="34" r="3.5" fill={meta.accent} />
            </g>
            <g className="origin-[106px_41px] animate-[kaiArmRight_3s_ease-in-out_infinite]">
              <line x1="106" y1="41" x2="146" y2="34" stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
              <circle cx="147" cy="34" r="3.5" fill={meta.accent} />
            </g>
            {/* Glowing Pectoral Stretch Zone */}
            <ellipse cx="90" cy="46" rx="15" ry="7" fill={meta.accent} opacity="0.35" className="animate-pulse" />
            <path d="M55,30 Q90,20 125,30" fill="none" stroke={meta.accent} strokeWidth="2" strokeDasharray="3 3" />
          </svg>
        );

      case 'scapular_cars':
        return (
          <svg viewBox="0 0 180 120" className="w-full h-full">
            <line x1="20" y1="102" x2="160" y2="102" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
            {/* Athlete in tabletop scapular protraction */}
            <g className="animate-[kaiScapGlide_2.8s_ease-in-out_infinite]">
              <circle cx="132" cy="40" r="9.5" fill="#0F172A" />
              {/* Plank torso */}
              <path d="M56,48 L120,44 L120,57 L58,60 Z" fill="#0F172A" />
              {/* Glowing Scapula Circle */}
              <circle cx="110" cy="48" r="10" fill={meta.accent} opacity="0.35" className="animate-ping" />
              <circle cx="110" cy="48" r="5" fill={meta.accent} />
            </g>
            {/* Fixed Arms & Legs */}
            <line x1="112" y1="53" x2="114" y2="99" stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
            <line x1="60" y1="56" x2="40" y2="99" stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
            {/* Up-down glide arrows */}
            <path d="M110,28 L110,64" stroke={meta.accent} strokeWidth="2" strokeDasharray="2.5 2.5" />
          </svg>
        );

      case 'lat_hang_stretch':
        return (
          <svg viewBox="0 0 180 120" className="w-full h-full">
            {/* Pull-up / Wall bar at top */}
            <line x1="35" y1="14" x2="145" y2="14" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
            {/* Hanging/Extending Athlete */}
            <g className="animate-[kaiStretchDrop_3s_ease-in-out_infinite]">
              <circle cx="90" cy="44" r="9.5" fill="#0F172A" />
              {/* Arms overhead gripping bar */}
              <line x1="76" y1="52" x2="68" y2="15" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
              <line x1="104" y1="52" x2="112" y2="15" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
              {/* Torso */}
              <path d={`M${90 - shoulderW + 2},54 L${90 + shoulderW - 2},54 L${90 + hipW - 1},86 L${90 - hipW + 1},86 Z`} fill="#0F172A" />
              {/* Glowing Lats on sides */}
              <ellipse cx="75" cy="64" rx="5" ry="11" fill={meta.accent} opacity="0.45" className="animate-pulse" />
              <ellipse cx="105" cy="64" rx="5" ry="11" fill={meta.accent} opacity="0.45" className="animate-pulse" />
              {/* Legs */}
              <line x1="84" y1="86" x2="82" y2="110" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
              <line x1="96" y1="86" x2="98" y2="110" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
            </g>
          </svg>
        );

      case 'pike_hamstring':
        return (
          <svg viewBox="0 0 180 120" className="w-full h-full">
            {/* Floor */}
            <line x1="20" y1="98" x2="160" y2="98" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
            {/* Seated straight legs */}
            <line x1="62" y1="92" x2="146" y2="92" stroke="#0F172A" strokeWidth="8.5" strokeLinecap="round" />
            {/* Glowing Hamstring Highlight */}
            <ellipse cx="105" cy="92" rx="26" ry="5" fill={meta.accent} opacity="0.45" className="animate-pulse" />
            {/* Folding Torso & Reaching Arms */}
            <g className="origin-[62px_90px] animate-[kaiPikeFold_3.2s_ease-in-out_infinite]">
              <line x1="62" y1="90" x2="92" y2="48" stroke="#0F172A" strokeWidth="11" strokeLinecap="round" />
              <circle cx="99" cy="37" r="9.5" fill="#1E293B" />
              <line x1="87" y1="52" x2="132" y2="74" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
            </g>
            {/* Hip hinge angle indicator */}
            <path d="M84,90 A22,22 0 0,0 74,72" fill="none" stroke={meta.accent} strokeWidth="2" strokeDasharray="3 2" />
          </svg>
        );

      case 'bicep_wall_stretch':
        return (
          <svg viewBox="0 0 180 120" className="w-full h-full">
            <line x1="25" y1="102" x2="155" y2="102" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
            {/* Supinated Elbow/Bicep Plank Lean */}
            <g className="animate-[kaiRock_3s_ease-in-out_infinite]">
              <circle cx="118" cy="36" r="9.5" fill="#0F172A" />
              <path d="M52,70 L108,42 L113,54 L58,82 Z" fill="#0F172A" />
              <line x1="56" y1="78" x2="44" y2="99" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
            </g>
            {/* Supinated Straight Arm */}
            <line x1="106" y1="52" x2="102" y2="99" stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
            {/* Glowing Distal Bicep / Elbow Pit */}
            <circle cx="104" cy="76" r="9" fill={meta.accent} opacity="0.32" className="animate-ping" />
            <circle cx="104" cy="76" r="4.5" fill={meta.accent} />
          </svg>
        );

      case 'shoulder_dislocate':
        return (
          <svg viewBox="0 0 180 120" className="w-full h-full">
            <line x1="30" y1="106" x2="150" y2="106" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="90" cy="32" r="9.5" fill="#0F172A" />
            <path d={`M${90 - shoulderW},46 L${90 + shoulderW},46 L${90 + hipW},78 L${90 - hipW},78 Z`} fill="#0F172A" />
            <line x1="83" y1="78" x2="80" y2="104" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
            <line x1="97" y1="78" x2="100" y2="104" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
            {/* Rotating Overhead Band / Sweep */}
            <g className="origin-[90px_48px] animate-[kaiArcSweep_3.4s_ease-in-out_infinite]">
              <line x1="50" y1="22" x2="130" y2="22" stroke={meta.accent} strokeWidth="3.5" strokeLinecap="round" />
              <line x1="74" y1="48" x2="52" y2="22" stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="106" y1="48" x2="128" y2="22" stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" />
            </g>
            <circle cx="74" cy="47" r="6" fill={meta.accent} opacity="0.4" className="animate-pulse" />
            <circle cx="106" cy="47" r="6" fill={meta.accent} opacity="0.4" className="animate-pulse" />
          </svg>
        );

      case 'side_bend_reach':
        return (
          <svg viewBox="0 0 180 120" className="w-full h-full">
            <line x1="30" y1="106" x2="150" y2="106" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="82" y1="76" x2="77" y2="104" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
            <line x1="98" y1="76" x2="103" y2="104" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
            <g className="origin-[90px_76px] animate-[kaiSideReach_3s_ease-in-out_infinite]">
              <path d="M77,42 L103,42 L100,76 L80,76 Z" fill="#0F172A" />
              <circle cx="90" cy="27" r="9.5" fill="#1E293B" />
              <line x1="103" y1="44" x2="124" y2="16" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
              <ellipse cx="101" cy="59" rx="5" ry="13" fill={meta.accent} opacity="0.5" className="animate-pulse" />
            </g>
          </svg>
        );

      case 'finger_tendon_prep':
        return (
          <svg viewBox="0 0 180 120" className="w-full h-full">
            {/* Stylised Forearm + Splayed Phalangeal Fingers */}
            <rect x="78" y="64" width="24" height="44" rx="8" fill="#0F172A" />
            <g className="origin-[90px_64px] animate-[kaiFingerPulse_2.2s_ease-in-out_infinite]">
              <ellipse cx="90" cy="56" rx="17" ry="13" fill="#1E293B" />
              <line x1="74" y1="54" x2="54" y2="38" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
              <line x1="81" y1="45" x2="73" y2="20" stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="90" y1="43" x2="90" y2="16" stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="99" y1="45" x2="108" y2="21" stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="105" y1="51" x2="122" y2="34" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
              {/* Glowing Thumb + Index (Martial Focus) */}
              <circle cx="54" cy="38" r="5" fill={meta.accent} className="animate-ping" />
              <circle cx="73" cy="20" r="5" fill={meta.accent} className="animate-ping" />
              <circle cx="54" cy="38" r="3.5" fill={meta.accent} />
              <circle cx="73" cy="20" r="3.5" fill={meta.accent} />
            </g>
          </svg>
        );
    }
  };

  return (
    <div
      className={`relative overflow-hidden select-none flex flex-col justify-between ${
        heroOnly
          ? 'h-72 sm:h-80 w-full bg-white rounded-[24px]'
          : `rounded-2xl bg-gradient-to-br from-slate-50 via-white to-purple-50/40 border border-slate-200 ${compact ? 'h-28 p-2' : 'h-56 p-3'}`
      }`}
    >
      {/* Inline Keyframes so SVG muscle stretches animate cleanly on all mobile/desktop browsers */}
      <style>{`
        @keyframes kaiRock { 0%, 100% { transform: translateX(-5px) rotate(-2deg); } 50% { transform: translateX(6px) rotate(3deg); } }
        @keyframes kaiArmLeft { 0%, 100% { transform: rotate(8deg); } 50% { transform: rotate(-16deg); } }
        @keyframes kaiArmRight { 0%, 100% { transform: rotate(-8deg); } 50% { transform: rotate(16deg); } }
        @keyframes kaiScapGlide { 0%, 100% { transform: translateY(3px); } 50% { transform: translateY(-6px); } }
        @keyframes kaiStretchDrop { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(5px); } }
        @keyframes kaiPikeFold { 0%, 100% { transform: rotate(-8deg); } 50% { transform: rotate(18deg); } }
        @keyframes kaiArcSweep { 0%, 100% { transform: rotate(-18deg); } 50% { transform: rotate(18deg); } }
        @keyframes kaiSideReach { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-18deg); } }
        @keyframes kaiFingerPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.07); } }
      `}</style>

      {!heroOnly && (
        <div className="flex items-center justify-between z-10">
          <span className="px-2 py-0.5 rounded-full bg-white/90 border border-slate-200 text-[9px] font-black uppercase tracking-wider text-slate-700 shadow-xs">
            {musclePart}
          </span>
          {!compact && (
            <span className="px-2 py-0.5 rounded-full bg-[#ED1C24]/10 text-[#ED1C24] text-[9px] font-bold">
              {meta.badge}
            </span>
          )}
        </div>
      )}

      <div className="flex-1 flex items-center justify-center min-h-0">
        {videoUrl ? (
          <video
            src={videoUrl}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-contain mix-blend-multiply brightness-[1.06] contrast-[1.04]"
          />
        ) : (
          renderAnimatedFigure()
        )}
      </div>

      {!compact && !heroOnly && (
        <div className="text-[10px] font-bold text-slate-500 text-center">
          {meta.jointAngle} • {isFemale ? 'Female' : 'All Athletes'} Form Cue
        </div>
      )}
    </div>
  );
};
