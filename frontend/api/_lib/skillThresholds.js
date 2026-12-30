// AUTO-GENERATED from frontend/src/content/progression_policy.json
// Must be regenerated whenever progression_policy.json changes.
export const SKILL_THRESHOLDS = {
  "push_up": {
    "minRepsOrSeconds": 20,
    "minSets": 1,
    "requireCleanForm": true
  },
  "scapular_conditioning": {
    "minRepsOrSeconds": 15,
    "minSets": 1,
    "requireCleanForm": true
  },
  "pull_up_and_dips": {
    "minRepsOrSeconds": 8,
    "minSets": 1,
    "requireCleanForm": true
  },
  "crow_and_leverage": {
    "minRepsOrSeconds": 30,
    "minSets": 1,
    "requireCleanForm": true
  },
  "elbow_lever_and_hang": {
    "minRepsOrSeconds": 15,
    "minSets": 1,
    "requireCleanForm": true
  },
  "l_sit_compression": {
    "minRepsOrSeconds": 15,
    "minSets": 1,
    "requireCleanForm": true
  },
  "back_lever_and_pistol": {
    "minRepsOrSeconds": 10,
    "minSets": 1,
    "requireCleanForm": true
  },
  "handstand_and_dragon_flag": {
    "minRepsOrSeconds": 20,
    "minSets": 1,
    "requireCleanForm": true
  },
  "muscle_up_and_straddle_fl": {
    "minRepsOrSeconds": 3,
    "minSets": 1,
    "requireCleanForm": true
  },
  "freestanding_hspu_and_vsit": {
    "minRepsOrSeconds": 2,
    "minSets": 1,
    "requireCleanForm": true
  },
  "front_lever_and_human_flag": {
    "minRepsOrSeconds": 5,
    "minSets": 1,
    "requireCleanForm": true
  },
  "straddle_planche_and_fl_rows": {
    "minRepsOrSeconds": 5,
    "minSets": 1,
    "requireCleanForm": true
  },
  "one_arm_pullup_and_manna": {
    "minRepsOrSeconds": 1,
    "minSets": 1,
    "requireCleanForm": true
  },
  "full_planche_and_hefesto": {
    "minRepsOrSeconds": 3,
    "minSets": 1,
    "requireCleanForm": true
  },
  "iron_cross_and_planche_pushups": {
    "minRepsOrSeconds": 5,
    "minSets": 1,
    "requireCleanForm": true
  },
  "maltese_and_two_finger_pushup": {
    "minRepsOrSeconds": 3,
    "minSets": 1,
    "requireCleanForm": true
  },
  "shadow_monarch_apex": {
    "minRepsOrSeconds": 2,
    "minSets": 1,
    "requireCleanForm": true
  }
};

export function getSkillThreshold(skillId) {
  return SKILL_THRESHOLDS[skillId] || { minRepsOrSeconds: 1, minSets: 1, requireCleanForm: true };
}
