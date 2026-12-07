import { describe, it, expect } from 'vitest';
import {
  ALL_17_LEVEL_WORKOUTS,
  mapSkillToRecommendedLevel,
  buildPersonalizedLevelWorkout,
  loadAthleteProfile,
} from './personalizedWorkoutEngine';

describe('personalizedWorkoutEngine', () => {
  it('defines all 17 progressive calisthenics levels', () => {
    expect(ALL_17_LEVEL_WORKOUTS.length).toBe(17);
    expect(ALL_17_LEVEL_WORKOUTS[0].level).toBe(1);
    expect(ALL_17_LEVEL_WORKOUTS[16].level).toBe(17);
  });

  it('maps beginner vs advanced skills to appropriate starting levels', () => {
    const beginner = mapSkillToRecommendedLevel('Beginner', 'First Push-Up');
    const advanced = mapSkillToRecommendedLevel('Advanced', 'Full Planche');
    expect(beginner).toBeGreaterThanOrEqual(1);
    expect(beginner).toBeLessThan(advanced);
  });

  it('builds a personalized workout with scaled volume and safety notes', () => {
    const profile = loadAthleteProfile(
      { name: 'Tester', fitness_level: 'Beginner', fitness_goal: 'First Pull-Up' },
      ['Wrist Pain']
    );

    const plan = buildPersonalizedLevelWorkout(1, profile);
    expect(plan.level).toBe(1);
    expect(plan.exercises.length).toBeGreaterThan(0);
    expect(plan.stretches.length).toBeGreaterThan(0);
    expect(plan.personalization.adaptationNotes.some((n) => n.includes('Wrist Pain'))).toBe(true);
  });
});
