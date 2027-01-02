import React from 'react';
import type { KeypointName, Keypoints } from './types';

const BONES: [KeypointName, KeypointName][] = [
  ['left_shoulder', 'right_shoulder'],
  ['left_shoulder', 'left_hip'],
  ['right_shoulder', 'right_hip'],
  ['left_hip', 'right_hip'],
  ['left_shoulder', 'left_elbow'],
  ['left_elbow', 'left_wrist'],
  ['right_shoulder', 'right_elbow'],
  ['right_elbow', 'right_wrist'],
  ['left_hip', 'left_knee'],
  ['left_knee', 'left_ankle'],
  ['right_hip', 'right_knee'],
  ['right_knee', 'right_ankle'],
];

export type FormStatus = 'good' | 'warning' | 'error';

interface SkeletonOverlayProps {
  keypoints: Keypoints | null;
  containerWidth: number;
  containerHeight: number;
  formStatus?: FormStatus;
  minVisibilityToDraw?: number;
  mirrored?: boolean;
}

const STATUS_COLORS: Record<FormStatus, string> = {
  good: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
};

/**
 * Web SVG skeleton overlay ported from TRAINR AI's SkeletonOverlay.tsx.
 */
export const SkeletonOverlay: React.FC<SkeletonOverlayProps> = ({
  keypoints,
  containerWidth,
  containerHeight,
  formStatus,
  minVisibilityToDraw = 0.3,
  mirrored = true,
}) => {
  if (!keypoints) return null;

  const toPixel = (name: KeypointName) => {
    const kp = keypoints[name];
    if (!kp) return { x: 0, y: 0, visibility: 0 };
    const nx = mirrored ? 1 - kp.x : kp.x;
    return { x: nx * containerWidth, y: kp.y * containerHeight, visibility: kp.visibility };
  };

  const colorFor = (visibility: number): string => {
    if (formStatus) return STATUS_COLORS[formStatus];
    if (visibility < minVisibilityToDraw) return STATUS_COLORS.error;
    if (visibility < 0.75) return STATUS_COLORS.warning;
    return STATUS_COLORS.good;
  };

  return (
    <svg
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 10 }}
      width={containerWidth}
      height={containerHeight}
      viewBox={`0 0 ${containerWidth} ${containerHeight}`}
      aria-hidden="true"
    >
      {BONES.map(([fromName, toName], i) => {
        const from = toPixel(fromName);
        const to = toPixel(toName);
        const minVis = Math.min(from.visibility, to.visibility);
        if (minVis < minVisibilityToDraw) return null;

        return (
          <line
            key={`bone-${i}`}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke={colorFor(minVis)}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.9}
          />
        );
      })}

      {(Object.keys(keypoints) as KeypointName[]).map((name) => {
        const p = toPixel(name);
        if (p.visibility < minVisibilityToDraw) return null;

        return (
          <circle
            key={name}
            cx={p.x}
            cy={p.y}
            r={5}
            fill="#FFFFFF"
            stroke={colorFor(p.visibility)}
            strokeWidth={2.5}
          />
        );
      })}
    </svg>
  );
};
