import { describe, it, expect } from 'vitest';
import { evaluateSafety, evaluateCriterion, assignStage, evaluateProgression } from './progression';
import type { UserProfile, Stage, Skill, ProgressionPolicy, ExposureLog } from '../models/types';

const baseProfile: UserProfile = {
  experience: 'new',
  goalSkillId: 'first_pull_up',
  daysPerWeek: 3,
  minutesPerSession: 30,
  equipment: ['pullUpBar'],
  preferredDays: [1, 3, 5],
  safety: {
    hasCurrentPain: false,
    hasMedicalRestriction: false,
    advisedToAvoidMovement: false,
  },
};

const policy: ProgressionPolicy = {
  exposuresRequired: 3,
  rpeHigh: 8,
  missedTargetsToRegress: 2,
  windowSize: 4,
  daysSkippedToRestart: 10,
  maxVariablesChangedPerStep: 1,
  coachReviewed: true,
};

const sampleSkill: Skill = {
  id: 'first_pull_up',
  name: 'First Pull-Up',
  description: 'Build pulling foundation',
  status: 'active',
  cautions: [],
  stageIds: ['s1', 's2'],
  prerequisiteSkillIds: [],
  coachReviewed: true,
};

const sampleStages: Stage[] = [
  {
    id: 's1',
    skillId: 'first_pull_up',
    order: 1,
    name: 'Dead Hang Foundation',
    rankTitle: 'Initiate',
    focus: ['Grip & scapulae'],
    summary: 'Build straight-arm hang',
    entryCriteria: [],
    exitCriteria: [{ testId: 'hang_sec', comparator: 'gte', value: 30, unit: 's', requireCleanForm: true }],
    workoutTemplateId: 't1',
    coachReviewed: true,
  },
  {
    id: 's2',
    skillId: 'first_pull_up',
    order: 2,
    name: 'Negative Pull-Ups',
    rankTitle: 'Vanguard',
    focus: ['Eccentric strength'],
    summary: 'Slow 5s eccentric',
    entryCriteria: [{ testId: 'hang_sec', comparator: 'gte', value: 30, unit: 's' }],
    exitCriteria: [{ testId: 'neg_reps', comparator: 'gte', value: 5, unit: 'reps', requireCleanForm: true }],
    workoutTemplateId: 't2',
    coachReviewed: true,
  },
];

describe('progression engine', () => {
  it('blocks progression when current pain or medical restriction is reported', () => {
    const painProfile: UserProfile = {
      ...baseProfile,
      safety: { ...baseProfile.safety, hasCurrentPain: true },
    };
    const safety = evaluateSafety(painProfile, []);
    expect(safety.isSafe).toBe(false);
    expect(safety.safetyFlags.length).toBeGreaterThan(0);

    const assignment = assignStage({
      skill: sampleSkill,
      stages: sampleStages,
      profile: painProfile,
      results: [],
    });
    expect(assignment.status).toBe('blocked');
  });

  it('rejects benchmark criterion when clean form is false', () => {
    const res = evaluateCriterion(
      { testId: 'hang_sec', comparator: 'gte', value: 30, unit: 's', requireCleanForm: true },
      { testId: 'hang_sec', status: 'done', value: 40, cleanForm: false, painDuringTest: false, recordedAt: '2026-12-06T00:00:00Z' }
    );
    expect(res).toBe('notMet');
  });

  it('assigns stage 2 when stage 1 exit criteria pass cleanly', () => {
    const assignment = assignStage({
      skill: sampleSkill,
      stages: sampleStages,
      profile: baseProfile,
      results: [
        { testId: 'hang_sec', status: 'done', value: 35, cleanForm: true, painDuringTest: false, recordedAt: '2026-12-06T00:00:00Z' },
        { testId: 'neg_reps', status: 'done', value: 2, cleanForm: true, painDuringTest: false, recordedAt: '2026-12-06T00:00:00Z' },
      ],
    });
    expect(assignment.status).toBe('assigned');
    expect(assignment.stageId).toBe('s2');
  });

  it('stops/protects joints when discomfortFlag is true in latest exposure', () => {
    const exposures: ExposureLog[] = [
      { sessionId: '1', stageId: 's2', date: '2026-12-06', targetsCompleted: true, rpe: 6, discomfortFlag: true, missedTargetCount: 0 },
    ];
    const decision = evaluateProgression({
      stage: sampleStages[1],
      exposures,
      policy,
      daysSinceLastSession: 1,
    });
    expect(decision.action).toBe('stopExercise');
  });

  it('holds stage when exposures are fewer than required or RPE is high', () => {
    const twoExposures: ExposureLog[] = [
      { sessionId: '2', stageId: 's1', date: '2026-12-06', targetsCompleted: true, rpe: 6, discomfortFlag: false, missedTargetCount: 0 },
      { sessionId: '1', stageId: 's1', date: '2026-12-05', targetsCompleted: true, rpe: 6, discomfortFlag: false, missedTargetCount: 0 },
    ];
    const holdDecision = evaluateProgression({
      stage: sampleStages[0],
      exposures: twoExposures,
      policy,
      daysSinceLastSession: 1,
    });
    expect(holdDecision.action).toBe('hold');

    const highRpeExposures: ExposureLog[] = [
      { sessionId: '3', stageId: 's1', date: '2026-12-06', targetsCompleted: true, rpe: 9, discomfortFlag: false, missedTargetCount: 0 },
      { sessionId: '2', stageId: 's1', date: '2026-12-05', targetsCompleted: true, rpe: 7, discomfortFlag: false, missedTargetCount: 0 },
      { sessionId: '1', stageId: 's1', date: '2026-12-04', targetsCompleted: true, rpe: 7, discomfortFlag: false, missedTargetCount: 0 },
    ];
    const rpeHold = evaluateProgression({
      stage: sampleStages[0],
      exposures: highRpeExposures,
      policy,
      daysSinceLastSession: 1,
    });
    expect(rpeHold.action).toBe('hold');
  });

  it('progresses dose after 3 clean low-RPE exposures', () => {
    const cleanExposures: ExposureLog[] = [
      { sessionId: '3', stageId: 's1', date: '2026-12-06', targetsCompleted: true, rpe: 6, discomfortFlag: false, missedTargetCount: 0 },
      { sessionId: '2', stageId: 's1', date: '2026-12-05', targetsCompleted: true, rpe: 7, discomfortFlag: false, missedTargetCount: 0 },
      { sessionId: '1', stageId: 's1', date: '2026-12-04', targetsCompleted: true, rpe: 6, discomfortFlag: false, missedTargetCount: 0 },
    ];
    const advance = evaluateProgression({
      stage: sampleStages[0],
      exposures: cleanExposures,
      policy,
      daysSinceLastSession: 1,
    });
    expect(advance.action).toBe('progressDose');
  });
});
