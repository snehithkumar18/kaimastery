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
