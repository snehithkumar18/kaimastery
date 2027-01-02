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

  it('adds dedicated exercises when user adds equipment like Rings, Parallettes, Dip Station, or Bands', () => {
    const base = loadAthleteProfile({ name: 'GearTester', fitness_level: 'Beginner', fitness_goal: 'First Push-Up' });
    const withGear = {
      ...base,
      equipment: ['Pull-Up Bar', 'Parallettes / Dip Handles', 'Gymnastic Rings', 'Dip Station', 'Resistance Bands']
    };
    const plan = buildPersonalizedLevelWorkout(1, withGear);
    const ids = plan.exercises.map((e) => e.id);
    expect(ids).toContain('scapular_pullup');
    expect(ids).toContain('tuck_l_sit');
    expect(ids).toContain('inverted_row');
    expect(ids).toContain('dips');
    expect(ids).toContain('negative_pullup');
  });

  it('applies progressive overload and Day A / Day B strength-and-skill balance', () => {
    const profile = loadAthleteProfile({ name: 'CoachTest', fitness_level: 'Intermediate', fitness_goal: 'Handstand' });
    const dayA = buildPersonalizedLevelWorkout(8, profile, { completedSessionsCount: 0, dayFocus: 'A' });
    const dayBOverload = buildPersonalizedLevelWorkout(8, profile, { completedSessionsCount: 4, dayFocus: 'B' });

    expect(dayA.personalization.dayFocus).toBe('A');
    expect(dayBOverload.personalization.dayFocus).toBe('B');
    expect(dayBOverload.personalization.overloadRepBonus).toBe(2);
    expect(dayBOverload.personalization.overloadHoldBonusSec).toBe(10);
    // Day B adds lower-body athleticism when none is present
    expect(dayBOverload.exercises.some((e) => ['pistol_squat', 'squat'].includes(e.id))).toBe(true);
    // Overload increases reps/holds on the same level
    expect(dayBOverload.exercises[0].sets[0].reps).toBeGreaterThan(dayA.exercises[0].sets[0].reps);
  });

  it('adapts Pro-level workouts dynamically when equipment is added or removed', () => {
    const baseProfile = loadAthleteProfile();

    const zeroGear = buildPersonalizedLevelWorkout(9, {
      ...baseProfile,
      equipment: ['Floor / Zero Equipment'],
    });
    const withRingsAndBands = buildPersonalizedLevelWorkout(7, {
      ...baseProfile,
      equipment: ['Pull-Up Bar', 'Gymnastic Rings', 'Resistance Bands'],
    });
    const withParallettes = buildPersonalizedLevelWorkout(10, {
      ...baseProfile,
      equipment: ['Parallettes / Dip Handles'],
    });

    expect(zeroGear.exercises.some((e) => e.name.includes('Ring'))).toBe(false);
    expect(withRingsAndBands.exercises.some((e) => e.name.includes('Gymnastic Ring Muscle-Up'))).toBe(true);
    expect(withParallettes.exercises.some((e) => e.name.includes('Parallette'))).toBe(true);

    // Stage 4 Rings adds Iron Cross / Maltese Prep; Stage 4 Parallettes adds Planche Press Prep
    const stage4Rings = buildPersonalizedLevelWorkout(20, {
      ...baseProfile,
      equipment: ['Gymnastic Rings'],
    });
    const stage4Parallettes = buildPersonalizedLevelWorkout(20, {
      ...baseProfile,
      equipment: ['Parallettes / Dip Handles'],
    });
    expect(stage4Rings.exercises.some((e) => e.id === 'iron_cross')).toBe(true);
    expect(stage4Parallettes.exercises.some((e) => e.id === 'planche_press')).toBe(true);
  });
});
