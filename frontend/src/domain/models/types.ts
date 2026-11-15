export type Equipment =
  | 'none'
  | 'pullUpBar'
  | 'lowBar'
  | 'parallettes'
  | 'rings'
  | 'resistanceBand'
  | 'wall'
  | 'floor';

export type ResultType = 'reps' | 'seconds' | 'boolean' | 'choice';
export type Comparator = 'gte' | 'lte' | 'eq';
export type ResultStatus = 'done' | 'skipped' | 'cantTestNow';
export type ExperienceBand = 'new' | 'lt6m' | 'm6to12' | 'y1to2' | 'y2plus';

export interface Criterion {
  testId: string;
  comparator: Comparator;
  value: number;
  unit?: string;
  requireCleanForm?: boolean;
}

export interface AssessmentTest {
  id: string;
  skillId: string;
  name: string;
  instructions: string;
  setup: string;
  safeExit: string;
  resultType: ResultType;
  unit?: string;
  stopCriteria: string[];
  restSecondsAfter: number;
  requiredEquipment: Equipment[];
  demoAsset?: string;
  demoAlt?: string;
  riskLevel: 1 | 2 | 3;
}

export interface Stage {
  id: string;
  skillId: string;
  order: number;
  name: string;
  rankTitle: string; // Anime Calisthenics Rank
  summary: string;
  entryCriteria: Criterion[];
  exitCriteria: Criterion[];
  focus: string[];
  regressionStageId?: string;
  nextStageId?: string;
  workoutTemplateId: string;
  coachReviewed: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  movementPattern: string;
  equipment: Equipment[];
  demoAsset?: string;
  demoAlt?: string;
  cues: string[];
  commonErrors: string[];
  doseType: 'reps' | 'hold';
  cautions: string[];
  regressionExerciseId?: string;
  substitutionExerciseIds: string[];
  whyTemplate: string;
  targetMuscles: string[]; // e.g. ["Lats", "Scapula", "Forearms"]
  coachReviewed: boolean;
}

export interface ExerciseBlock {
  exerciseId: string;
  role: 'warmup' | 'skill' | 'strength' | 'support';
  sets: number;
  repsMin?: number;
  repsMax?: number;
  holdSecMin?: number;
  holdSecMax?: number;
  restSec: number;
  priority: number;
}

export interface SessionTemplate {
  id: string;
  name: string;
  pattern: string;
  blocks: ExerciseBlock[];
  estimatedMinutes: number;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'planned';
  cautions: string[];
  stageIds: string[];
  prerequisiteSkillIds: string[];
  coachReviewed: boolean;
}

export interface SafetyScreen {
  hasCurrentPain: boolean;
  hasMedicalRestriction: boolean;
  advisedToAvoidMovement: boolean;
}

export interface UserProfile {
  goalSkillId: string;
  experience: ExperienceBand;
  daysPerWeek: number;
  minutesPerSession: number;
  equipment: Equipment[];
  preferredDays: number[];
  safety: SafetyScreen;
}

export interface TestResult {
  testId: string;
  value?: number;
  boolValue?: boolean;
  status: ResultStatus;
  cleanForm?: boolean;
  painDuringTest: boolean;
  recordedAt: string;
}

export interface Reason {
  code: string;
  text: string;
  evidence: { testId: string; value?: number | boolean | string }[];
}

export interface StageAssignment {
  status: 'assigned' | 'provisional' | 'blocked';
  stageId?: string;
  completedPath: boolean;
  reasons: Reason[];
  missingTestIds: string[];
  safetyFlags: string[];
}

export interface PlannedSession {
  templateId: string;
  name: string;
  estimatedMinutes: number;
  blocks: (ExerciseBlock & { why: string; swappedFrom?: string })[];
}

export interface WeeklyPlan {
  planVersionId: string;
  stageId: string;
  provisional: boolean;
  missingTestIds: string[];
  days: {
    dayOfWeek: number;
    session?: PlannedSession;
    light: boolean;
  }[];
  reasons: Reason[];
  generatedFrom: string;
}

export interface ProgressionPolicy {
  exposuresRequired: number;
  rpeHigh: number;
  missedTargetsToRegress: number;
  windowSize: number;
  daysSkippedToRestart: number;
  maxVariablesChangedPerStep: number;
  coachReviewed: boolean;
}

export interface ExposureLog {
  sessionId: string;
  stageId: string;
  date: string;
  targetsCompleted: boolean;
  missedTargetCount: number;
  rpe: number; // 1-10
  discomfortFlag: boolean;
}

export interface ProgressionDecision {
  action:
    | 'hold'
    | 'progressDose'
    | 'regressDose'
    | 'regressStage'
    | 'offerReassessment'
    | 'restartSession'
    | 'stopExercise';
  variable: 'reps' | 'hold' | 'leverage' | 'rest' | 'none';
  text: string;
  evidence: string[];
}
