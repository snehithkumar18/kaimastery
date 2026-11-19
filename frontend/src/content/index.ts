import skillsData from './skills.json';
import stagesData from './stages.json';
import exercisesData from './exercises.json';
import assessmentsData from './assessments.json';
import templatesData from './templates.json';
import policyData from './progression_policy.json';
import kaiLinesData from './kai_lines.json';
import skillCombosData from './skill_combos.json';
import type { SkillComboTrack } from '../types';

import type {
  Skill,
  Stage,
  Exercise,
  AssessmentTest,
  SessionTemplate,
  ProgressionPolicy
} from '../domain/models/types';

export const getSkills = (): Skill[] => skillsData as Skill[];
export const getSkill = (id: string): Skill | undefined =>
  getSkills().find((s) => s.id === id);

export const getStages = (skillId?: string): Stage[] => {
  const stages = stagesData as Stage[];
  return skillId ? stages.filter((s) => s.skillId === skillId) : stages;
};
export const getStage = (id: string): Stage | undefined =>
  (stagesData as Stage[]).find((s) => s.id === id);

export const getExercises = (): Exercise[] => exercisesData as Exercise[];
export const getExercise = (id: string): Exercise | undefined =>
  getExercises().find((e) => e.id === id);

export const getAssessmentTests = (skillId?: string): AssessmentTest[] => {
  const tests = assessmentsData as AssessmentTest[];
  return skillId ? tests.filter((t) => t.skillId === skillId) : tests;
};

export const getTemplates = (): SessionTemplate[] => templatesData as SessionTemplate[];
export const getTemplate = (id: string): SessionTemplate | undefined =>
  getTemplates().find((t) => t.id === id);

export const getPolicy = (): ProgressionPolicy => policyData as ProgressionPolicy;

export const getKaiLine = (context: keyof typeof kaiLinesData, index: number = 0): string => {
  const lines = kaiLinesData[context] || [];
  if (lines.length === 0) return 'Form before ego.';
  return lines[index % lines.length];
};

export const getSkillCombos = (tier?: string): SkillComboTrack[] => {
  const combos = skillCombosData as SkillComboTrack[];
  return tier ? combos.filter((c) => c.tier.toLowerCase() === tier.toLowerCase()) : combos;
};

export const getSkillCombo = (id: string): SkillComboTrack | undefined =>
  (skillCombosData as SkillComboTrack[]).find((c) => c.id === id);
