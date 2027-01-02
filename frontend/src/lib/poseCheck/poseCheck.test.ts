import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { calculateJointAngle, evaluatePoseHoldSequence } from './angles';
import { KeypointSmoother } from './smoothing';
import { POSE_CHECK_TARGETS } from './targets';
import type { Keypoints, PoseFrame, PoseTargetDefinition } from './types';

function makePlankKeypoints(overrides: Partial<Keypoints> = {}): Keypoints {
  return {
    nose: { x: 0.2, y: 0.4, visibility: 1 },
    left_shoulder: { x: 0.3, y: 0.5, visibility: 1 },
    right_shoulder: { x: 0.3, y: 0.5, visibility: 1 },
    left_elbow: { x: 0.3, y: 0.65, visibility: 1 },
    right_elbow: { x: 0.3, y: 0.65, visibility: 1 },
    left_wrist: { x: 0.3, y: 0.8, visibility: 1 },
    right_wrist: { x: 0.3, y: 0.8, visibility: 1 },
    left_hip: { x: 0.55, y: 0.5, visibility: 1 },
    right_hip: { x: 0.55, y: 0.5, visibility: 1 },
    left_knee: { x: 0.72, y: 0.5, visibility: 1 },
    right_knee: { x: 0.72, y: 0.5, visibility: 1 },
    left_ankle: { x: 0.9, y: 0.5, visibility: 1 },
    right_ankle: { x: 0.9, y: 0.5, visibility: 1 },
    ...overrides,
  };
}

describe('poseCheck engine (Step 2)', () => {
  const pushUpTarget = POSE_CHECK_TARGETS.push_up;

  it('calculates straight-line 180° and 90° joint angles accurately', () => {
    expect(
      calculateJointAngle({ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 })
    ).toBe(180);
    expect(
      calculateJointAngle({ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 })
    ).toBe(90);
  });

  it('passes a correct hold meeting holdSeconds', () => {
    const kp = makePlankKeypoints();
    const frames: PoseFrame[] = [
      { timestampMs: 0, keypoints: kp },
      { timestampMs: 1000, keypoints: kp },
      { timestampMs: 2000, keypoints: kp },
      { timestampMs: 3200, keypoints: kp },
    ];
    const res = evaluatePoseHoldSequence(frames, pushUpTarget);
    expect(res.passed).toBe(true);
    expect(res.heldSeconds).toBeGreaterThanOrEqual(3);
  });

  it('fails when a hold breaks early (bent elbow mid-hold)', () => {
    const good = makePlankKeypoints();
    const broken = makePlankKeypoints({
      left_elbow: { x: 0.45, y: 0.65, visibility: 1 }, // bent arm
    });
    const frames: PoseFrame[] = [
      { timestampMs: 0, keypoints: good },
      { timestampMs: 1500, keypoints: good },
      { timestampMs: 2000, keypoints: broken },
      { timestampMs: 3500, keypoints: good },
    ];
    const res = evaluatePoseHoldSequence(frames, pushUpTarget);
    expect(res.passed).toBe(false);
    expect(res.heldSeconds).toBeLessThan(3);
  });

  it('fails when body is missing or keypoints have low visibility', () => {
    const missingBodyFrames: PoseFrame[] = [
      { timestampMs: 0, keypoints: null },
      { timestampMs: 3500, keypoints: null },
    ];
    const resNull = evaluatePoseHoldSequence(missingBodyFrames, pushUpTarget);
    expect(resNull.passed).toBe(false);
    expect(resNull.heldSeconds).toBe(0);

    const lowVis = makePlankKeypoints({
      left_ankle: { x: 0.9, y: 0.5, visibility: 0.1 },
    });
    const resVis = evaluatePoseHoldSequence(
      [
        { timestampMs: 0, keypoints: lowVis },
        { timestampMs: 3500, keypoints: lowVis },
      ],
      pushUpTarget
    );
    expect(resVis.passed).toBe(false);
    expect(resVis.heldSeconds).toBe(0);
  });

  it('does not pass a partial hold under holdSeconds', () => {
    const kp = makePlankKeypoints();
    const frames: PoseFrame[] = [
      { timestampMs: 0, keypoints: kp },
      { timestampMs: 1800, keypoints: kp },
    ];
    const res = evaluatePoseHoldSequence(frames, pushUpTarget);
    expect(res.passed).toBe(false);
    expect(res.heldSeconds).toBe(1.8);
  });

  it('fails safely when target has no valid joints or is disabled (low-confidence)', () => {
    const kp = makePlankKeypoints();
    const frames: PoseFrame[] = [
      { timestampMs: 0, keypoints: kp },
      { timestampMs: 4000, keypoints: kp },
    ];

    const emptyTarget: PoseTargetDefinition = {
      skillId: 'invalid',
      level: 1,
      title: 'Invalid',
      holdSeconds: 3,
      confidence: 'high',
      targets: [],
    };
    const resEmpty = evaluatePoseHoldSequence(frames, emptyTarget);
    expect(resEmpty.passed).toBe(false);
    expect(resEmpty.heldSeconds).toBe(0);

    const lowConfTarget = POSE_CHECK_TARGETS.full_planche_and_hefesto;
    const resLowConf = evaluatePoseHoldSequence(frames, lowConfTarget);
    expect(resLowConf.passed).toBe(false);
    expect(resLowConf.reason).toBe('Video review or self-report coming soon.');
  });

  it('rejects every disabled low-confidence level (11-12, 14-24) even with long valid holds', () => {
    const kp = makePlankKeypoints();
    const longFrames: PoseFrame[] = [
      { timestampMs: 0, keypoints: kp },
      { timestampMs: 10_000, keypoints: kp },
    ];
    const disabledLevels = Object.values(POSE_CHECK_TARGETS).filter(
      (t) => t.level === 11 || t.level === 12 || (t.level >= 14 && t.level <= 24)
    );
    expect(disabledLevels).toHaveLength(13);
    for (const target of disabledLevels) {
      const res = evaluatePoseHoldSequence(longFrames, target);
      expect(res.passed).toBe(false);
      expect(res.heldSeconds).toBe(0);
      expect(res.reason).toBe('Video review or self-report coming soon.');
    }
  });

  it('smooths keypoint jitter via EMA filter', () => {
    const smoother = new KeypointSmoother(0.65);
    const f1 = smoother.smoothKeypoints(makePlankKeypoints());
    const f2 = smoother.smoothKeypoints(
      makePlankKeypoints({ nose: { x: 0.4, y: 0.4, visibility: 1 } })
    );
    expect(f1.nose.x).toBe(0.2);
    expect(f2.nose.x).toBeCloseTo(0.33, 2);
  });

  it('confirms POST /api/skills/pose-check handler is not created yet', () => {
    const handlerPath = path.resolve(
      process.cwd(),
      'api/_handlers/skills/pose-check.js'
    );
    expect(fs.existsSync(handlerPath)).toBe(false);
  });
});
