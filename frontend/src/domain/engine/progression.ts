import type {
  Criterion,
  Stage,
  Skill,
  UserProfile,
  TestResult,
  StageAssignment,
  Reason,
  ProgressionPolicy,
  ExposureLog,
  ProgressionDecision,
  WeeklyPlan,
  SessionTemplate,
  Exercise,
  PlannedSession
} from '../models/types';

/**
 * 1. Safety Gate Evaluation
 */
export const evaluateSafety = (
  profile: UserProfile,
  results: TestResult[] = []
): { isSafe: boolean; safetyFlags: string[] } => {
  const flags: string[] = [];

  if (profile.safety.hasCurrentPain) {
    flags.push('Active joint, tendon, or muscle pain reported in onboarding.');
  }
  if (profile.safety.hasMedicalRestriction) {
    flags.push('Medical condition or medical restriction reported.');
  }
  if (profile.safety.advisedToAvoidMovement) {
    flags.push('Medical advice received to avoid specific upper body movements.');
  }

  const painResult = results.find((r) => r.painDuringTest);
  if (painResult) {
    flags.push(`Sharp discomfort or pain flagged during test: ${painResult.testId}`);
  }

  return {
    isSafe: flags.length === 0,
    safetyFlags: flags
  };
};

/**
 * 2. Criterion Evaluation
 */
export const evaluateCriterion = (
  criterion: Criterion,
  result?: TestResult
): 'met' | 'notMet' | 'unknown' => {
  if (!result || result.status !== 'done' || result.value === undefined) {
    return 'unknown';
  }

  if (criterion.requireCleanForm && result.cleanForm === false) {
    return 'notMet';
  }

  const { comparator, value } = criterion;
  const userVal = result.value;

  if (comparator === 'gte') return userVal >= value ? 'met' : 'notMet';
  if (comparator === 'lte') return userVal <= value ? 'met' : 'notMet';
  if (comparator === 'eq') return userVal === value ? 'met' : 'notMet';

  return 'unknown';
};

/**
 * 3. Deterministic Stage Assignment Engine
 */
export const assignStage = ({
  skill: _skill,
  stages,
  profile,
  results
}: {
  skill: Skill;
  stages: Stage[];
  profile: UserProfile;
  results: TestResult[];
}): StageAssignment => {
  // A. Safety Check
  const safety = evaluateSafety(profile, results);
  if (!safety.isSafe) {
    return {
      status: 'blocked',
      completedPath: false,
      reasons: safety.safetyFlags.map((flag) => ({
        code: 'SAFETY_RESTRICTION',
        text: flag,
        evidence: []
      })),
      missingTestIds: [],
      safetyFlags: safety.safetyFlags
    };
  }

  // Sort stages ascending by order
  const sortedStages = [...stages].sort((a, b) => a.order - b.order);
  const reasons: Reason[] = [];
  const missingTests = new Set<string>();
  let workingStage: Stage = sortedStages[0];
  let isProvisional = false;
  let allPassed = true;

  const resultMap = new Map<string, TestResult>();
  results.forEach((r) => resultMap.set(r.testId, r));

  for (const stage of sortedStages) {
    let stageExitPassed = true;

    for (const crit of stage.exitCriteria) {
      const res = resultMap.get(crit.testId);
      const evalStatus = evaluateCriterion(crit, res);

      if (evalStatus === 'unknown') {
        stageExitPassed = false;
        missingTests.add(crit.testId);
      } else if (evalStatus === 'notMet') {
        stageExitPassed = false;
        reasons.push({
          code: 'EXIT_CRITERION_NOT_MET',
          text: `Benchmark for advancing past ${stage.name} (${crit.testId} ≥ ${crit.value}) not yet met.`,
          evidence: [{ testId: crit.testId, value: res?.value }]
        });
      } else {
        reasons.push({
          code: 'EXIT_CRITERION_MET',
          text: `Mastered ${crit.testId} benchmark for ${stage.name}.`,
          evidence: [{ testId: crit.testId, value: res?.value }]
        });
      }
    }

    if (!stageExitPassed) {
      workingStage = stage;
      allPassed = false;
      break;
    }
  }

  // Check entry criteria of working stage
  for (const crit of workingStage.entryCriteria) {
    const res = resultMap.get(crit.testId);
    const evalStatus = evaluateCriterion(crit, res);

    if (evalStatus === 'unknown') {
      isProvisional = true;
      missingTests.add(crit.testId);
    } else if (evalStatus === 'notMet') {
      // Drop one stage if entry criteria not met
      const currentIndex = sortedStages.findIndex((s) => s.id === workingStage.id);
      if (currentIndex > 0) {
        workingStage = sortedStages[currentIndex - 1];
        isProvisional = true;
        reasons.push({
          code: 'ENTRY_FALLBACK',
          text: `Entry requirements for ${sortedStages[currentIndex].name} not yet solidified. Starting at ${workingStage.name} for foundational adaptation.`,
          evidence: [{ testId: crit.testId, value: res?.value }]
        });
      }
    }
  }

  if (missingTests.size > 0) {
    isProvisional = true;
  }

  return {
    status: isProvisional ? 'provisional' : 'assigned',
    stageId: workingStage.id,
    completedPath: allPassed,
    reasons,
    missingTestIds: Array.from(missingTests),
    safetyFlags: []
  };
};

/**
 * 4. Progressive Overload Evaluation
 */
export const evaluateProgression = ({
  stage: _stage,
  exposures,
  policy,
  daysSinceLastSession
}: {
  stage: Stage;
  exposures: ExposureLog[];
  policy: ProgressionPolicy;
  daysSinceLastSession: number;
}): ProgressionDecision => {
  if (exposures.length === 0) {
    return {
      action: 'hold',
      variable: 'none',
      text: 'First training session logged. Baseline volume set.',
      evidence: []
    };
  }

  const latest = exposures[0];

  // 1. Immediate Discomfort Rule
  if (latest.discomfortFlag) {
    return {
      action: 'stopExercise',
      variable: 'none',
      text: 'Discomfort reported in latest session. Calibrating volume down to protect joints.',
      evidence: ['Discomfort flag active']
    };
  }

  // 2. Long Gap Re-Entry Rule
  if (daysSinceLastSession >= policy.daysSkippedToRestart) {
    return {
      action: 'restartSession',
      variable: 'none',
      text: `Welcome back after ${daysSinceLastSession} days! Let's resume with a light re-activation session.`,
      evidence: [`${daysSinceLastSession} days since last session`]
    };
  }

  // 3. Progressive Overload Trigger
  const recentWindow = exposures.slice(0, policy.windowSize);
  const successfulRecent = recentWindow.filter(
    (e) => e.targetsCompleted && e.rpe < policy.rpeHigh && !e.discomfortFlag
  );

  if (successfulRecent.length >= policy.exposuresRequired) {
    return {
      action: 'progressDose',
      variable: 'reps',
      text: `Clean form maintained across ${successfulRecent.length} sessions. Adding 1 rep to training sets.`,
      evidence: [`${successfulRecent.length} successful sessions with RPE < ${policy.rpeHigh}`]
    };
  }

  // 4. Overload Fatigue Regression
  const missedCount = recentWindow.filter((e) => !e.targetsCompleted || e.rpe >= policy.rpeHigh).length;
  if (missedCount >= policy.missedTargetsToRegress) {
    return {
      action: 'regressDose',
      variable: 'reps',
      text: 'Fatigue accumulation detected. Adjusting working volume down by 10% for supercompensation.',
      evidence: [`${missedCount} sessions with high RPE or missed targets`]
    };
  }

  return {
    action: 'hold',
    variable: 'none',
    text: 'Current training stimulus dialed in. Continue solidifying movement quality.',
    evidence: ['Volume within target adaptation zone']
  };
};

/**
 * 5. Weekly Training Plan Generator
 */
export const generatePlan = ({
  profile,
  assignment,
  stage,
  template,
  exercises,
  now = new Date()
}: {
  profile: UserProfile;
  assignment: StageAssignment;
  stage: Stage;
  template: SessionTemplate;
  exercises: Exercise[];
  now?: Date;
}): WeeklyPlan => {
  if (assignment.status === 'blocked') {
    throw new Error('Cannot generate plan for safety-blocked profile.');
  }

  const exerciseMap = new Map<string, Exercise>();
  exercises.forEach((ex) => exerciseMap.set(ex.id, ex));

  // Determine workout days based on daysPerWeek & preferredDays
  const daysPerWeek = Math.min(Math.max(profile.daysPerWeek || 3, 2), 6);
  const preferredDays = profile.preferredDays?.length > 0 ? profile.preferredDays : [1, 3, 5]; // Mon, Wed, Fri default

  const days: WeeklyPlan['days'] = [];

  for (let d = 0; d < 7; d++) {
    const isWorkoutDay = preferredDays.includes(d) && days.filter((x) => x.session).length < daysPerWeek;

    if (isWorkoutDay) {
      // Build tailored session blocks
      const plannedBlocks = template.blocks.map((block) => {
        const ex = exerciseMap.get(block.exerciseId);
        let why = ex?.whyTemplate || 'Foundational strength adaptation.';
        let finalExerciseId = block.exerciseId;
        let swappedFrom: string | undefined = undefined;

        // Check equipment availability
        if (ex && !ex.equipment.every((eq) => profile.equipment.includes(eq))) {
          if (ex.substitutionExerciseIds.length > 0) {
            swappedFrom = ex.id;
            finalExerciseId = ex.substitutionExerciseIds[0];
            why = `Swapped for home equipment alternative.`;
          }
        }

        return {
          ...block,
          exerciseId: finalExerciseId,
          why,
          swappedFrom
        };
      });

      const session: PlannedSession = {
        templateId: template.id,
        name: template.name,
        estimatedMinutes: Math.min(template.estimatedMinutes, profile.minutesPerSession || 30),
        blocks: plannedBlocks
      };

      days.push({
        dayOfWeek: d,
        session,
        light: false
      });
    } else {
      days.push({
        dayOfWeek: d,
        session: undefined,
        light: true
      });
    }
  }

  return {
    planVersionId: `plan_v1_${stage.id}_${now.getTime()}`,
    stageId: stage.id,
    provisional: assignment.status === 'provisional',
    missingTestIds: assignment.missingTestIds,
    days,
    reasons: assignment.reasons,
    generatedFrom: `Stage: ${stage.name}`
  };
};
