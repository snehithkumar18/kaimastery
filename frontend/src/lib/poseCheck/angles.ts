import type {
  Keypoint,
  Keypoints,
  PoseFrame,
  PoseHoldEvaluation,
  PoseTargetDefinition,
} from './types';

/**
 * Calculates 2D angle between three keypoints (A -> B -> C) in degrees.
 * B is the vertex point (ported from TRAINR AI poseEstimation.ts).
 */
export function calculateJointAngle(
  pA: Pick<Keypoint, 'x' | 'y'> | undefined,
  pB: Pick<Keypoint, 'x' | 'y'> | undefined,
  pC: Pick<Keypoint, 'x' | 'y'> | undefined
): number {
  if (!pA || !pB || !pC) return 180;

  const radians =
    Math.atan2(pC.y - pB.y, pC.x - pB.x) - Math.atan2(pA.y - pB.y, pA.x - pB.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);

  if (angle > 180.0) {
    angle = 360.0 - angle;
  }

  return Math.round(angle);
}

/**
 * Evaluates a single frame of keypoints against a generic target definition.
 */
export function evaluatePoseTargetFrame(
  keypoints: Keypoints | null | undefined,
  target: PoseTargetDefinition,
  minVisibility = 0.35
): { inTarget: boolean; reason: string; measuredAngles: Record<string, number> } {
  if (target.disabledReason) {
    return {
      inTarget: false,
      reason: target.disabledReason,
      measuredAngles: {},
    };
  }

  if (!target.targets || target.targets.length === 0) {
    return {
      inTarget: false,
      reason: 'No valid joint targets configured for this readiness check.',
      measuredAngles: {},
    };
  }

  if (!keypoints) {
    return {
      inTarget: false,
      reason: 'Body not detected. Step back so your full body is in frame.',
      measuredAngles: {},
    };
  }

  const measuredAngles: Record<string, number> = {};

  for (const jt of target.targets) {
    if (!jt.joints || jt.joints.length !== 3) {
      return {
        inTarget: false,
        reason: 'Invalid joint target configuration.',
        measuredAngles,
      };
    }

    const [aName, bName, cName] = jt.joints;
    const pA = keypoints[aName];
    const pB = keypoints[bName];
    const pC = keypoints[cName];

    if (
      !pA ||
      !pB ||
      !pC ||
      pA.visibility < minVisibility ||
      pB.visibility < minVisibility ||
      pC.visibility < minVisibility
    ) {
      return {
        inTarget: false,
        reason: `Move into full view so ${jt.label.toLowerCase()} is clearly visible.`,
        measuredAngles,
      };
    }

    const angle = calculateJointAngle(pA, pB, pC);
    measuredAngles[jt.label] = angle;

    if (angle < jt.minAngle || angle > jt.maxAngle) {
      return {
        inTarget: false,
        reason: `Adjust ${jt.label.toLowerCase()} into the ${jt.minAngle}°–${jt.maxAngle}° starting range.`,
        measuredAngles,
      };
    }
  }

  return {
    inTarget: true,
    reason: 'Starting position aligned. Hold steady.',
    measuredAngles,
  };
}

/**
 * Pure hold-timer evaluator over a sequence of landmark frames.
 * Returns pass/fail and maximum continuous held seconds.
 */
export function evaluatePoseHoldSequence(
  frames: PoseFrame[],
  target: PoseTargetDefinition,
  minVisibility = 0.35
): PoseHoldEvaluation {
  if (target.disabledReason) {
    return {
      passed: false,
      heldSeconds: 0,
      inTarget: false,
      reason: target.disabledReason,
      measuredAngles: {},
    };
  }

  if (!target.targets || target.targets.length === 0 || target.holdSeconds <= 0) {
    return {
      passed: false,
      heldSeconds: 0,
      inTarget: false,
      reason: 'No valid joint targets configured for this readiness check.',
      measuredAngles: {},
    };
  }

  if (!frames || frames.length === 0) {
    return {
      passed: false,
      heldSeconds: 0,
      inTarget: false,
      reason: 'No pose frames captured.',
      measuredAngles: {},
    };
  }

  const ordered = [...frames].sort((a, b) => a.timestampMs - b.timestampMs);
  let holdStartMs: number | null = null;
  let maxHeldSeconds = 0;
  let lastInTarget = false;
  let lastReason = 'Hold not yet started.';
  let lastAngles: Record<string, number> = {};

  for (const frame of ordered) {
    const res = evaluatePoseTargetFrame(frame.keypoints, target, minVisibility);
    lastInTarget = res.inTarget;
    lastReason = res.reason;
    lastAngles = res.measuredAngles;

    if (!res.inTarget) {
      holdStartMs = null;
      continue;
    }

    if (holdStartMs === null) {
      holdStartMs = frame.timestampMs;
    }

    const held = Math.max(0, (frame.timestampMs - holdStartMs) / 1000);
    if (held > maxHeldSeconds) {
      maxHeldSeconds = held;
    }
  }

  const roundedHeld = Number(maxHeldSeconds.toFixed(2));
  const passed = roundedHeld >= target.holdSeconds;

  return {
    passed,
    heldSeconds: roundedHeld,
    inTarget: lastInTarget,
    reason: passed
      ? 'Starting-position check passed.'
      : lastInTarget
      ? `Keep holding (${roundedHeld.toFixed(1)}s / ${target.holdSeconds}s).`
      : lastReason,
    measuredAngles: lastAngles,
  };
}
