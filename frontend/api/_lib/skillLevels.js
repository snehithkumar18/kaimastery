// AUTO-GENERATED from frontend/src/content/skill_ladder.json
// Must be regenerated whenever skill_ladder.json changes.
export const SKILL_LEVELS = {
  "push_up": 1,
  "scapular_conditioning": 2,
  "pull_up_and_dips": 3,
  "crow_and_leverage": 4,
  "l_sit_compression": 5,
  "elbow_lever_and_hang": 6,
  "muscle_up_and_straddle_fl": 7,
  "handstand_and_dragon_flag": 8,
  "tuck_planche_dragon_pistol": 9,
  "freestanding_hspu_and_vsit": 10,
  "back_lever_and_pistol": 11,
  "hollowback_handstand_press": 12,
  "one_arm_pushup_tuck_fl": 13,
  "one_arm_elbow_lever_back_lever": 14,
  "front_lever_and_human_flag": 15,
  "straddle_planche_and_fl_rows": 16,
  "one_arm_pullup_and_manna": 17,
  "one_arm_pullup_elite": 18,
  "full_planche_and_hefesto": 19,
  "planche_press_handstand": 20,
  "iron_cross_and_planche_pushups": 21,
  "one_arm_handstand_manna": 22,
  "one_arm_muscle_up_oaf": 23,
  "shadow_monarch_apex": 24
};

export function getSkillLevel(skillId) {
  return SKILL_LEVELS[skillId] ?? 1;
}
