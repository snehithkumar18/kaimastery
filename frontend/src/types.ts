export interface User {
  id: number;
  name: string;
  email: string;
  fitness_goal: string;
  fitness_level: string;
  streak_days: number;
  avatar_url?: string;
  active_skill_id?: string;
  mastered_skills?: string | string[];
  diagnostic_completed?: number;
  is_pro?: number | boolean;
  pro_tier?: string;
  prefs?: {
    hideNumbers?: boolean;
    disclaimerAccepted?: boolean;
  };
  created_at: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface ApiError {
  error: string;
}

export interface FoundationExercise {
  name: string;
  sets: number;
  dose: string;
  rest: string;
  cue: string;
}

export interface SkillFoundation {
  title: string;
  whyFoundationFirst: string;
  prerequisites: string[];
  session: {
    title: string;
    estimatedMinutes: number;
    exercises: FoundationExercise[];
  };
}

export interface SkillLadderItem {
  id: string;
  level: number;
  stage?: number;
  stageTitle?: string;
  shortTitle?: string;
  lowerBodyFocus?: string;
  name: string;
  category: string;
  question: string;
  formCriteria: string[];
  masteryThreshold: string;
  youtubeTutorialUrl?: string;
  youtubeTutorialTitle?: string;
  testBenchmark: {
    type: 'reps' | 'seconds';
    target: number;
    instructions: string;
  };
  workoutGuide: {
    tagline: string;
    focusMuscles: string[];
    progressionSteps: { step: number; name: string }[];
    foundation: SkillFoundation;
    session: {
      title: string;
      estimatedMinutes: number;
      exercises: FoundationExercise[];
    };
  };
}

export interface SkillComboExercise {
  name: string;
  sets: number;
  dose: string;
  tempo: string;
  rest: string;
  cue: string;
  targetMuscles: string[];
  animation?: {
    id: string;
    loopGif?: string | null;
    youtubeUrl?: string | null;
  };
}

export interface SkillComboTrack {
  id: string;
  tier: string;
  tierTitle: string;
  title: string;
  pairingType: string;
  skills: string[];
  biomechanicalRationale: string;
  masteryBenchmark: {
    target: string;
    criteria: string;
  };
  workout: {
    phase1_jointPrep: SkillComboExercise[];
    phase2_skillAndStrength: SkillComboExercise[];
    phase3_coreArmor: SkillComboExercise[];
  };
}
