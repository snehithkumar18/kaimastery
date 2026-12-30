// AUTO-GENERATED from frontend/src/content/skill_ladder.json
// Must be regenerated whenever skill_ladder.json changes.
export const SKILL_LEVELS = {
  "push_up": 1,
  "scapular_conditioning": 2,
  "pull_up_and_dips": 3,
  "crow_and_leverage": 4,
  "elbow_lever_and_hang": 5,
  "l_sit_compression": 6,
  "back_lever_and_pistol": 7,
  "handstand_and_dragon_flag": 8,
  "muscle_up_and_straddle_fl": 9,
  "freestanding_hspu_and_vsit": 10,
  "front_lever_and_human_flag": 11,
  "straddle_planche_and_fl_rows": 12,
  "one_arm_pullup_and_manna": 13,
  "full_planche_and_hefesto": 14,
  "iron_cross_and_planche_pushups": 15,
  "maltese_and_two_finger_pushup": 16,
  "shadow_monarch_apex": 17
};

export function getSkillLevel(skillId) {
  return SKILL_LEVELS[skillId] ?? 1;
}
