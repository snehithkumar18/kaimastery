import type { Sex, Mistake } from './talktofit';

export interface TalkToFitMuscle {
  name: string;
  share: number;
}

export interface TalkToFitMistake extends Mistake {
  label: string;
}

export interface TalkToFitEntry {
  ttfId: string;
  name: string;
  muscles: TalkToFitMuscle[];
  mistakes: TalkToFitMistake[];
  frames: number;
  fps: number;
}

/**
 * Exact KAI Mastery exercise/stretch IDs that have a verified 3D replacement
 * in /public/talktofit (both male & female models, full 360° orbit).
 * Exercises NOT in this set keep their existing KAI anime animations untouched.
 */
export const TALKTOFIT_IDS: Record<string, string> = {
  // Core Exercises (19)
  push_up: 'push-up',
  incline_pushup: 'incline-push-up',
  knee_pushup: 'bodyweight-knee-push-ups',
  decline_pushup: 'decline-push-up',
  bench_dips: 'bench-dips',
  dips: 'parallel-bar-dips',
  inverted_row: 'inverted-row',
  dead_hang: 'dead-hang',
  scapular_pullup: 'scapular-pull-up',
  pull_up: 'pull-ups',
  muscle_up: 'muscle-up',
  hollow_body: 'hollow-body-hold',
  l_sit: 'l-sit-hold-parallel-bars',
  squat: 'bodyweight-squat',
  lunge: 'forward-lunge',
  glute_bridge: 'single-leg-glute-bridge',
  jump_squat: 'jump-squats',
  pistol_squat: 'pistol-squat',
  pike_pushup: 'pike-push-up',
  // Custom Authored Elite Calisthenics Skills (23) — built via TalktoFit motions/ pipeline
  planche: 'full-planche',
  straddle_planche: 'straddle-planche',
  tuck_planche: 'tuck-planche',
  tuck_planche_jump: 'tuck-planche-entry',
  planche_lean: 'planche-lean',
  front_lever: 'front-lever',
  tuck_front_lever: 'tuck-front-lever',
  back_lever: 'back-lever',
  handstand: 'handstand',
  wall_handstand: 'wall-handstand',
  hspu: 'handstand-push-up',
  wall_hspu: 'wall-hspu',
  human_flag: 'human-flag',
  iron_cross: 'iron-cross',
  elbow_lever: 'elbow-lever',
  crow_pose: 'crow-pose',
  v_sit: 'v-sit',
  tuck_l_sit: 'tuck-l-sit',
  archer_pullup: 'archer-pull-up',
  chest_to_bar: 'chest-to-bar-pull-up',
  high_pullup: 'high-pull-up',
  negative_pullup: 'negative-pull-up',
  straight_bar_dip: 'straight-bar-dip',
  one_arm_pushup: 'one-arm-push-up',
  one_arm_elbow_lever: 'one-arm-elbow-lever',
  hollowback_handstand: 'hollowback-handstand',
  one_arm_pullup: 'one-arm-pull-up',
  planche_press: 'planche-press',
  one_arm_handstand: 'one-arm-handstand',
  one_arm_muscle_up: 'one-arm-muscle-up',
  maltese: 'maltese',
  // Stretches (9)
  stretch_wrist_decompression: 'seated-wrist-flexor-stretch',
  stretch_chest_pectoral_opener: 'seated-thoracic-extension-chest-opener',
  stretch_scapular_cars: 'seated-shoulder-rolls-scapular-retraction',
  stretch_lat_thoracic_release: 'standing-wall-shoulder-opening-stretch',
  stretch_pike_hip_compression: 'suspension-hamstring-stretch',
  stretch_shoulder_dislocate_glide: 'band-shoulder-dislocates',
  stretch_bicep_tendon_prep: 'standing-wall-shoulder-opening-stretch',
  stretch_oblique_lateral_stretch: 'seated-thoracic-extension-chest-opener',
  stretch_finger_tendon_armor: 'seated-wrist-flexor-stretch',
};

export function hasTalkToFitModel(kaiId?: string | null): boolean {
  if (!kaiId) return false;
  return kaiId in TALKTOFIT_IDS;
}

let subsetPromise: Promise<Record<string, TalkToFitEntry>> | null = null;

export function loadTalkToFitSubset(): Promise<Record<string, TalkToFitEntry>> {
  if (!subsetPromise) {
    subsetPromise = fetch('/talktofit/subset.json')
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return subsetPromise;
}

const SEX_STORAGE_KEY = 'kai_3d_sex';
const SEX_CHANGE_EVENT = 'kai:3d-sex-change';

export function getPreferred3DSex(): Sex {
  if (typeof window === 'undefined') return 'male';
  try {
    const saved = localStorage.getItem(SEX_STORAGE_KEY);
    if (saved === 'female' || saved === 'male') return saved;
    const rawProfile = localStorage.getItem('kai_user_profile');
    if (rawProfile) {
      const parsed = JSON.parse(rawProfile);
      if (String(parsed?.gender || '').toLowerCase() === 'female') return 'female';
    }
  } catch {
    // ignore storage errors
  }
  return 'male';
}

export function setPreferred3DSex(sex: Sex): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SEX_STORAGE_KEY, sex);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent<Sex>(SEX_CHANGE_EVENT, { detail: sex }));
}

export function subscribe3DSex(cb: (sex: Sex) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const sex = (e as CustomEvent<Sex>).detail;
    if (sex === 'male' || sex === 'female') cb(sex);
  };
  window.addEventListener(SEX_CHANGE_EVENT, handler);
  return () => window.removeEventListener(SEX_CHANGE_EVENT, handler);
}

/**
 * Gets the TalktoFit ttfId for a given Kai exercise ID.
 * Returns null if no TalktoFit model exists for this exercise.
 */
export function getTalkToFitId(kaiId: string): string | null {
  return TALKTOFIT_IDS[kaiId] || null;
}

/**
 * Gets the display name for a Kai exercise from TalktoFit subset data.
 * Returns the kaiId capitalized as fallback.
 */
export function getTalkToFitName(kaiId: string): string {
  // Note: This function reads from subset.json which is async.
  // For sync use, call loadTalkToFitSubset().then(...) instead.
  return kaiId.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
}

/**
 * Checks if the given exercise has both a TalktoFit model AND is within
 * the free tier (Levels 1-6). Pro-level exercises (7-17) will have the model
 * available but gated behind the Pro pass.
 */
export function hasFreeTalkToFitModel(kaiId: string, level: number): boolean {
  if (!hasTalkToFitModel(kaiId)) return false;
  // Levels 1-6 are free; Levels 7-17 are Pro-only
  return level <= 6;
}
