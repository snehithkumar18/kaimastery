import type { User, SkillLadderItem } from '../types';
import skillLadderData from '../content/skill_ladder.json';

export type StretchAnimationType =
  | 'wrist_circles'
  | 'chest_opener'
  | 'lat_hang_stretch'
  | 'pike_hamstring'
  | 'scapular_cars'
  | 'shoulder_dislocate'
  | 'bicep_wall_stretch'
  | 'side_bend_reach'
  | 'finger_tendon_prep';

export interface MuscleStretchStep {
  id: string;
  name: string;
  targetMuscles: string;
  musclePart: 'Wrists & Forearms' | 'Chest & Shoulders' | 'Lats & Spine' | 'Core & Hips' | 'Biceps & Elbows' | 'Obliques & Ribcage' | 'Fingers & Tendons';
  animationType: StretchAnimationType;
  durationSec: number;
  sets: number;
  breathCue: string;
  formCue: string;
  whyForLevel: string;
}

export interface LevelExerciseTemplate {
  id: string;
  name: string;
  role: 'Primary Skill' | 'Progression Builder' | 'Tendon & Core Armor' | 'Antagonist Balance';
  requiresBarOrRings?: boolean;
  wristIntensive?: boolean;
  defaultSets: number;
  defaultReps: number;
  isIsometric: boolean;
  defaultRestSec: number;
  muscles: string;
  img: string;
  videoUrl: string;
  instruction: string;
}

export interface LevelWorkoutBlueprint {
  level: number;
  stage?: number;
  stageTitle?: string;
  title: string;
  shortTitle: string;
  lowerBodyFocus?: string;
  primaryPoseId?: string;
  tier: 'Foundation' | 'Intermediate' | 'Advanced' | 'Elite' | 'God Tier';
  badgeBg: string;
  heroImg: string;
  heroVideoUrl: string;
  targetMusclesSummary: string;
  stretches: MuscleStretchStep[];
  exercises: LevelExerciseTemplate[];
}

export interface AthleteProfile {
  name: string;
  gender: 'Male' | 'Female' | 'Prefer not to say' | string;
  skillLevel: string;
  age: number;
  weight: number;
  height: number;
  targetWeight: number;
  primarySkill: string;
  trainLocation: 'Home' | 'Park' | string;
  equipment: string[];
  warmUpEnabled: boolean;
  injuries: string[];
}

export interface PersonalizationSummary {
  bmi: number;
  bodyBuildLabel: string;
  goalMode: 'Fat Loss & Conditioning' | 'Lean Strength Build' | 'Pure Skill Mastery';
  ageBracketLabel: string;
  volumeMultiplier: number;
  holdMultiplier: number;
  stretchBonusSec: number;
  restDeltaSec: number;
  recommendedLevel: number;
  estimatedCalories: number;
  estimatedMinutes: number;
  adaptationNotes: string[];
  sessionNumber?: number;
  dayFocus?: 'A' | 'B';
  overloadRepBonus?: number;
  overloadHoldBonusSec?: number;
}

export interface PersonalizedStretch extends MuscleStretchStep {
  personalizedSeconds: number;
  tailoredReason: string;
}

export interface PersonalizedLevelExercise {
  id: string;
  name: string;
  tag: string;
  role: LevelExerciseTemplate['role'];
  muscles: string;
  img: string;
  videoUrl: string;
  isIsometric: boolean;
  restSec: number;
  sets: { set: number; reps: number; weight: number; completed: boolean }[];
  instruction: string;
  whyTailored: string;
  adaptedFromOriginal?: string;
}

export interface PersonalizedLevelSession {
  level: number;
  blueprint: LevelWorkoutBlueprint;
  profile: AthleteProfile;
  personalization: PersonalizationSummary;
  stretches: PersonalizedStretch[];
  exercises: PersonalizedLevelExercise[];
}

const STRETCH_LIBRARY: Record<string, MuscleStretchStep> = {
  wrist_decompression: {
    id: 'stretch_wrist_decompression',
    name: '360° Wrist Flexor & Extensor Mobilization',
    targetMuscles: 'Wrist Flexors, Extensors, Carpal Ligaments',
    musclePart: 'Wrists & Forearms',
    animationType: 'wrist_circles',
    durationSec: 35,
    sets: 2,
    breathCue: 'Slow 4s nasal inhales while leaning softly forward',
    formCue: 'Plant palms flat on the floor with fingers splayed wide; pulse gentle circles clockwise and counterclockwise without pain.',
    whyForLevel: 'Prepares wrist tendons before bodyweight pressing or hand-balancing load.'
  },
  chest_pectoral_opener: {
    id: 'stretch_chest_pectoral_opener',
    name: 'Dynamic Pec & Anterior Deltoid Opener',
    targetMuscles: 'Pectoralis Major, Anterior Deltoid, Clavicular Head',
    musclePart: 'Chest & Shoulders',
    animationType: 'chest_opener',
    durationSec: 30,
    sets: 2,
    breathCue: 'Deep chest expansion on inhale, squeeze shoulder blades on exhale',
    formCue: 'Open arms wide behind chest level, rotate thumbs outward to externally rotate shoulders and lengthen tight chest fibers.',
    whyForLevel: 'Prevents rounded-shoulder impingement during push-ups, dips, and planche leans.'
  },
  scapular_cars: {
    id: 'stretch_scapular_cars',
    name: 'Scapular Protraction & Depression CARs',
    targetMuscles: 'Serratus Anterior, Rhomboids, Lower Traps',
    musclePart: 'Chest & Shoulders',
    animationType: 'scapular_cars',
    durationSec: 35,
    sets: 2,
    breathCue: 'Steady controlled exhale during full upward/downward glide',
    formCue: 'Keep elbows 100% locked straight and draw giant slow circles exclusively with your shoulder blades.',
    whyForLevel: 'Activates scapular stabilizers required for clean rows, pull-ups, handstands, and levers.'
  },
  lat_thoracic_release: {
    id: 'stretch_lat_thoracic_release',
    name: 'Overhead Lat & Thoracic Spine Reach',
    targetMuscles: 'Latissimus Dorsi, Teres Major, Thoracic Spine',
    musclePart: 'Lats & Spine',
    animationType: 'lat_hang_stretch',
    durationSec: 35,
    sets: 2,
    breathCue: 'Long 5s exhales letting ribs sink softly toward the floor',
    formCue: 'Extend arms overhead on a bar, bench, or wall and gently press armpits downward to open full overhead shoulder flexion.',
    whyForLevel: 'Unlocks clean vertical line in pull-ups, handstands, muscle-ups, and one-arm hangs.'
  },
  pike_hip_compression: {
    id: 'stretch_pike_hip_compression',
    name: 'Active Pike Hamstring & Hip Flexor Flow',
    targetMuscles: 'Hamstrings, Calves, Hip Flexors, Lower Spine',
    musclePart: 'Core & Hips',
    animationType: 'pike_hamstring',
    durationSec: 40,
    sets: 2,
    breathCue: 'Inhale tall spine, exhale hinge belly toward thighs',
    formCue: 'Keep knees softly straight without hyperextending, hinge from the hips with a flat back to lengthen the posterior chain.',
    whyForLevel: 'Reduces hamstring resistance so legs lift effortlessly in L-sit, V-sit, and compression work.'
  },
  bicep_tendon_prep: {
    id: 'stretch_bicep_tendon_prep',
    name: 'Supinated Bicep & Elbow Tendon Conditioning',
    targetMuscles: 'Distal Bicep Tendon, Brachialis, Anterior Capsule',
    musclePart: 'Biceps & Elbows',
    animationType: 'bicep_wall_stretch',
    durationSec: 35,
    sets: 2,
    breathCue: 'Calm steady nasal breathing; zero sharp pinching',
    formCue: 'Turn hands backward (fingers facing knees) on the floor or place palm supinated against a pole, straightening elbows gradually.',
    whyForLevel: 'Essential tendon armor before straight-arm planche leans, back levers, and iron cross.'
  },
  shoulder_dislocate_glide: {
    id: 'stretch_shoulder_dislocate_glide',
    name: 'Full-Arc Rotator Cuff & Posterior Capsule Glide',
    targetMuscles: 'Rotator Cuff, Rear Delts, Shoulder Capsule',
    musclePart: 'Chest & Shoulders',
    animationType: 'shoulder_dislocate',
    durationSec: 35,
    sets: 2,
    breathCue: 'Inhale rising overhead, exhale lowering behind back',
    formCue: 'Trace wide smooth arcs overhead with a towel, band, or airy arm sweep while keeping ribs tucked and neck relaxed.',
    whyForLevel: 'Builds bullet-proof overhead and hyperextended shoulder mobility for skin-the-cat, back lever, and HSPU.'
  },
  oblique_lateral_stretch: {
    id: 'stretch_oblique_lateral_stretch',
    name: 'Lateral Oblique & Ribcage Side Reach',
    targetMuscles: 'External Obliques, Quadratus Lumborum, Serratus',
    musclePart: 'Obliques & Ribcage',
    animationType: 'side_bend_reach',
    durationSec: 30,
    sets: 2,
    breathCue: 'Expand the top ribcage on every inhale',
    formCue: 'Reach one arm overhead across your midline while anchoring opposite hip to lengthen lateral trunk musculature.',
    whyForLevel: 'Preps lateral chain elasticity for human flag, one-arm hangs, and asymmetric balance.'
  },
  finger_tendon_armor: {
    id: 'stretch_finger_tendon_armor',
    name: 'Phalangeal Finger & Forearm Tendon Pulses',
    targetMuscles: 'Finger Flexor Pulleys, Thumb Adductor, Forearms',
    musclePart: 'Fingers & Tendons',
    animationType: 'finger_tendon_prep',
    durationSec: 40,
    sets: 2,
    breathCue: 'Controlled rhythmic breathing with each finger pulse',
    formCue: 'Open hands wide into full extension, then perform slow isometric finger-tip presses and individual thumb-index squeezes.',
    whyForLevel: 'Conditions finger flexor pulleys and connective tissue for martial finger push-ups & two-finger stands.'
  }
};

export const ALL_17_LEVEL_WORKOUTS: LevelWorkoutBlueprint[] = [
  {
    level: 1,
    title: 'Push-up Foundation',
    shortTitle: 'Push-Up Base',
    tier: 'Foundation',
    badgeBg: 'bg-emerald-600',
    heroImg: '/poses/push_up.jpg',
    heroVideoUrl: '/videos/kai_pushup_loop.mp4',
    targetMusclesSummary: 'Chest, Triceps, Anterior Delts, Deep Core',
    stretches: [
      STRETCH_LIBRARY.wrist_decompression,
      STRETCH_LIBRARY.chest_pectoral_opener,
      STRETCH_LIBRARY.scapular_cars
    ],
    exercises: [
      {
        id: 'push_up',
        name: 'Strict Calisthenics Push-Up',
        role: 'Primary Skill',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 12,
        isIsometric: false,
        defaultRestSec: 75,
        muscles: 'Pectorals, Triceps, Core Plank',
        img: '/poses/push_up.jpg',
        videoUrl: '/videos/kai_pushup_loop.mp4',
        instruction: '3s controlled descent with elbows tucked 45°, chest grazes floor, drive explosively through palms.'
      },
      {
        id: 'hollow_body',
        name: 'Hollow Body Compression Hold',
        role: 'Tendon & Core Armor',
        defaultSets: 3,
        defaultReps: 30,
        isIsometric: true,
        defaultRestSec: 60,
        muscles: 'Lower Abs, Hip Flexors, Lumbar Lock',
        img: '/poses/hollow_body.jpg',
        videoUrl: '/videos/kai_hollow_body_loop.mp4',
        instruction: 'Press lower back flush into floor, elevate shoulder blades and heels cleanly.'
      },
      {
        id: 'knuckle_pushup',
        name: 'Martial Knuckle Push-Up',
        role: 'Antagonist Balance',
        defaultSets: 2,
        defaultReps: 10,
        isIsometric: false,
        defaultRestSec: 75,
        muscles: 'Wrists, Forearms, Chest, Triceps',
        img: '/poses/knuckle_pushup.jpg',
        videoUrl: '/videos/kai_knuckle_pushup_loop.mp4',
        instruction: 'Align weight cleanly across index and middle knuckles with neutral straight wrists.'
      }
    ]
  },
  {
    level: 2,
    title: 'Inverted Australian Row',
    shortTitle: 'Australian Row',
    tier: 'Foundation',
    badgeBg: 'bg-emerald-600',
    heroImg: '/poses/inverted_row.jpg',
    heroVideoUrl: '/videos/kai_inverted_row_loop.mp4',
    targetMusclesSummary: 'Rhomboids, Mid Traps, Rear Delts, Biceps',
    stretches: [
      STRETCH_LIBRARY.scapular_cars,
      STRETCH_LIBRARY.lat_thoracic_release,
      STRETCH_LIBRARY.chest_pectoral_opener
    ],
    exercises: [
      {
        id: 'inverted_row',
        name: 'Inverted Australian Row',
        role: 'Primary Skill',
        requiresBarOrRings: true,
        defaultSets: 4,
        defaultReps: 12,
        isIsometric: false,
        defaultRestSec: 75,
        muscles: 'Rhomboids, Mid Traps, Lats, Biceps',
        img: '/poses/inverted_row.jpg',
        videoUrl: '/videos/kai_inverted_row_loop.mp4',
        instruction: 'Hold straight rigid body at 45°, pull chest to bar and pause 1s squeezing shoulder blades.'
      },
      {
        id: 'push_up',
        name: 'Strict Calisthenics Push-Up',
        role: 'Antagonist Balance',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 12,
        isIsometric: false,
        defaultRestSec: 60,
        muscles: 'Pectorals, Anterior Delts, Core',
        img: '/poses/push_up.jpg',
        videoUrl: '/videos/kai_pushup_loop.mp4',
        instruction: 'Balance horizontal pulling with clean protraction push-ups.'
      },
      {
        id: 'hollow_body',
        name: 'Hollow Body Compression Hold',
        role: 'Tendon & Core Armor',
        defaultSets: 3,
        defaultReps: 35,
        isIsometric: true,
        defaultRestSec: 60,
        muscles: 'Deep Core, Anti-Arch Stabilization',
        img: '/poses/hollow_body.jpg',
        videoUrl: '/videos/kai_hollow_body_loop.mp4',
        instruction: 'Locks pelvic tilt so hips never sag during rows.'
      }
    ]
  },
  {
    level: 3,
    title: 'Strict Pull-up & Dips',
    shortTitle: 'Pull-Up & Dips',
    tier: 'Foundation',
    badgeBg: 'bg-blue-600',
    heroImg: '/poses/pull_up.jpg',
    heroVideoUrl: '/videos/kai_pullup_loop.mp4',
    targetMusclesSummary: 'Lats, Lower Chest, Triceps, Biceps, Forearms',
    stretches: [
      STRETCH_LIBRARY.lat_thoracic_release,
      STRETCH_LIBRARY.chest_pectoral_opener,
      STRETCH_LIBRARY.shoulder_dislocate_glide,
      STRETCH_LIBRARY.wrist_decompression
    ],
    exercises: [
      {
        id: 'pull_up',
        name: 'Strict Bar Pull-Up',
        role: 'Primary Skill',
        requiresBarOrRings: true,
        defaultSets: 4,
        defaultReps: 8,
        isIsometric: false,
        defaultRestSec: 90,
        muscles: 'Latissimus Dorsi, Biceps, Forearms',
        img: '/poses/pull_up.jpg',
        videoUrl: '/videos/kai_pullup_loop.mp4',
        instruction: 'Start from dead hang, depress scapulae, pull elbows to ribs until chin clears cleanly.'
      },
      {
        id: 'dips',
        name: 'Parallel Bar Dips (Strict 90°)',
        role: 'Primary Skill',
        requiresBarOrRings: true,
        defaultSets: 4,
        defaultReps: 10,
        isIsometric: false,
        defaultRestSec: 90,
        muscles: 'Lower Chest, Triceps, Front Delts',
        img: '/poses/dips.jpg',
        videoUrl: '/videos/kai_dips_loop.mp4',
        instruction: 'Slight forward torso lean, lower cleanly to 90° elbow bend, drive to locked support.'
      },
      {
        id: 'inverted_row',
        name: 'Inverted Australian Row',
        role: 'Progression Builder',
        requiresBarOrRings: true,
        defaultSets: 3,
        defaultReps: 12,
        isIsometric: false,
        defaultRestSec: 75,
        muscles: 'Rhomboids, Rear Delts, Grip',
        img: '/poses/inverted_row.jpg',
        videoUrl: '/videos/kai_inverted_row_loop.mp4',
        instruction: 'Builds horizontal pulling density to support vertical pull-ups.'
      }
    ]
  },
  {
    level: 4,
    title: 'Crow Pose & Leverage',
    shortTitle: 'Crow Pose',
    tier: 'Foundation',
    badgeBg: 'bg-blue-600',
    heroImg: '/poses/crow_pose.jpg',
    heroVideoUrl: '/videos/kai_crow_pose_loop.mp4',
    targetMusclesSummary: 'Wrist Flexors, Anterior Delts, Core Compression',
    stretches: [
      STRETCH_LIBRARY.wrist_decompression,
      STRETCH_LIBRARY.scapular_cars,
      STRETCH_LIBRARY.pike_hip_compression
    ],
    exercises: [
      {
        id: 'crow_pose',
        name: 'Crow Pose Arm Balance',
        role: 'Primary Skill',
        wristIntensive: true,
        defaultSets: 4,
        defaultReps: 20,
        isIsometric: true,
        defaultRestSec: 75,
        muscles: 'Wrists, Anterior Delts, Hip Compression',
        img: '/poses/crow_pose.jpg',
        videoUrl: '/videos/kai_crow_pose_loop.mp4',
        instruction: 'Grip the ground with bent fingertips, shelf knees high on triceps, shift slowly forward until toes lift.'
      },
      {
        id: 'pike_pushup',
        name: 'Elevated Pike Push-Up',
        role: 'Progression Builder',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 8,
        isIsometric: false,
        defaultRestSec: 90,
        muscles: 'Anterior Delts, Triceps, Traps',
        img: '/poses/handstand.jpg',
        videoUrl: '/videos/kai_pike_pushup_loop.mp4',
        instruction: 'Conditions bent-arm shoulder pressing strength for crow-to-handstand control.'
      },
      {
        id: 'hollow_body',
        name: 'Hollow Body Compression Hold',
        role: 'Tendon & Core Armor',
        defaultSets: 3,
        defaultReps: 35,
        isIsometric: true,
        defaultRestSec: 60,
        muscles: 'Core, Pelvic Posterior Tilt',
        img: '/poses/hollow_body.jpg',
        videoUrl: '/videos/kai_hollow_body_loop.mp4',
        instruction: 'Develops midline tension required for calm balancing.'
      }
    ]
  },
  {
    level: 5,
    title: 'The Elbow Lever',
    shortTitle: 'Elbow Lever',
    tier: 'Intermediate',
    badgeBg: 'bg-purple-600',
    heroImg: '/poses/elbow_lever.jpg',
    heroVideoUrl: '/videos/kai_elbow_lever_loop.mp4',
    targetMusclesSummary: 'Core, Lower Back, Obliques, Forearm Balance',
    stretches: [
      STRETCH_LIBRARY.wrist_decompression,
      STRETCH_LIBRARY.oblique_lateral_stretch,
      STRETCH_LIBRARY.pike_hip_compression
    ],
    exercises: [
      {
        id: 'elbow_lever',
        name: 'The Elbow Lever Hold',
        role: 'Primary Skill',
        wristIntensive: true,
        defaultSets: 4,
        defaultReps: 20,
        isIsometric: true,
        defaultRestSec: 90,
        muscles: 'Core, Lower Back, Posterior Chain, Forearms',
        img: '/poses/elbow_lever.jpg',
        videoUrl: '/videos/kai_elbow_lever_loop.mp4',
        instruction: 'Anchor elbows cleanly into upper abdominals/hip crest, brace glutes, float straight legs horizontally.'
      },
      {
        id: 'crow_pose',
        name: 'Crow Pose Arm Balance',
        role: 'Progression Builder',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 20,
        isIsometric: true,
        defaultRestSec: 75,
        muscles: 'Finger-Tip Counterbalance, Delts',
        img: '/poses/crow_pose.jpg',
        videoUrl: '/videos/kai_crow_pose_loop.mp4',
        instruction: 'Refines palm pressure feedback so you never nose-dive in elbow lever.'
      },
      {
        id: 'hollow_body',
        name: 'Hollow Body Compression Hold',
        role: 'Tendon & Core Armor',
        defaultSets: 3,
        defaultReps: 35,
        isIsometric: true,
        defaultRestSec: 60,
        muscles: 'Abdominals, Glutes',
        img: '/poses/hollow_body.jpg',
        videoUrl: '/videos/kai_hollow_body_loop.mp4',
        instruction: 'Strengthens full-body horizontal tension.'
      }
    ]
  },
  {
    level: 6,
    title: 'Strict Floor L-Sit Hold',
    shortTitle: 'Floor L-Sit',
    tier: 'Intermediate',
    badgeBg: 'bg-purple-600',
    heroImg: '/poses/l_sit.jpg',
    heroVideoUrl: '/videos/kai_l_sit_loop.mp4',
    targetMusclesSummary: 'Abdominals, Hip Flexors, Quads, Triceps, Serratus',
    stretches: [
      STRETCH_LIBRARY.pike_hip_compression,
      STRETCH_LIBRARY.wrist_decompression,
      STRETCH_LIBRARY.scapular_cars
    ],
    exercises: [
      {
        id: 'l_sit',
        name: 'Strict Floor L-Sit Hold',
        role: 'Primary Skill',
        wristIntensive: true,
        defaultSets: 4,
        defaultReps: 18,
        isIsometric: true,
        defaultRestSec: 90,
        muscles: 'Rectus Abdominis, Hip Flexors, Triceps, Quads',
        img: '/poses/l_sit.jpg',
        videoUrl: '/videos/kai_l_sit_loop.mp4',
        instruction: 'Depress shoulders maximally, lock knees rigid, lift legs parallel to floor at 90°.'
      },
      {
        id: 'dips',
        name: 'Parallel Bar Dips (Strict 90°)',
        role: 'Progression Builder',
        requiresBarOrRings: true,
        defaultSets: 3,
        defaultReps: 10,
        isIsometric: false,
        defaultRestSec: 90,
        muscles: 'Scapular Depressors, Triceps',
        img: '/poses/dips.jpg',
        videoUrl: '/videos/kai_dips_loop.mp4',
        instruction: 'Builds top-of-support downward push power for floor clearance.'
      },
      {
        id: 'hollow_body',
        name: 'Hollow Body Compression Hold',
        role: 'Tendon & Core Armor',
        defaultSets: 3,
        defaultReps: 40,
        isIsometric: true,
        defaultRestSec: 60,
        muscles: 'Deep Abdominals, Hip Flexors',
        img: '/poses/hollow_body.jpg',
        videoUrl: '/videos/kai_hollow_body_loop.mp4',
        instruction: 'Zero lumbar gap, clean core compression.'
      }
    ]
  },
  {
    level: 7,
    title: 'Full Back Lever',
    shortTitle: 'Back Lever',
    tier: 'Intermediate',
    badgeBg: 'bg-indigo-600',
    heroImg: '/poses/back_lever.jpg',
    heroVideoUrl: '/videos/kai_back_lever_loop.mp4',
    targetMusclesSummary: 'Bicep Tendons, Lower Back, Posterior Chain, Lats',
    stretches: [
      STRETCH_LIBRARY.bicep_tendon_prep,
      STRETCH_LIBRARY.shoulder_dislocate_glide,
      STRETCH_LIBRARY.chest_pectoral_opener,
      STRETCH_LIBRARY.lat_thoracic_release
    ],
    exercises: [
      {
        id: 'back_lever',
        name: 'Full Back Lever Hold',
        role: 'Primary Skill',
        requiresBarOrRings: true,
        defaultSets: 4,
        defaultReps: 15,
        isIsometric: true,
        defaultRestSec: 120,
        muscles: 'Distal Bicep Tendons, Lower Back, Glutes, Lats',
        img: '/poses/back_lever.jpg',
        videoUrl: '/videos/kai_back_lever_loop.mp4',
        instruction: 'Inverted skin-the-cat descent into pure horizontal suspension. Squeeze glutes and keep elbows locked.'
      },
      {
        id: 'pull_up',
        name: 'Strict Bar Pull-Up',
        role: 'Progression Builder',
        requiresBarOrRings: true,
        defaultSets: 3,
        defaultReps: 10,
        isIsometric: false,
        defaultRestSec: 90,
        muscles: 'Lats, Teres Major, Elbow Flexors',
        img: '/poses/pull_up.jpg',
        videoUrl: '/videos/kai_pullup_loop.mp4',
        instruction: 'Strengthens shoulder extension torque.'
      },
      {
        id: 'elbow_lever',
        name: 'The Elbow Lever Hold',
        role: 'Antagonist Balance',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 20,
        isIsometric: true,
        defaultRestSec: 75,
        muscles: 'Posterior Line Control, Lower Back',
        img: '/poses/elbow_lever.jpg',
        videoUrl: '/videos/kai_elbow_lever_loop.mp4',
        instruction: 'Reinforces 180° straight horizontal awareness.'
      },
      {
        id: 'pistol_squat',
        name: 'Single-Leg Pistol Squat',
        role: 'Tendon & Core Armor',
        defaultSets: 3,
        defaultReps: 6,
        isIsometric: false,
        defaultRestSec: 75,
        muscles: 'Quadriceps, Glutes, Ankle Mobility, Core Stability',
        img: '/poses/pistol_squat.jpg',
        videoUrl: '/videos/kai_pistol_squat_loop.mp4',
        instruction: 'Extend free leg straight forward, descend under control keeping heel rooted, drive straight back up.'
      }
    ]
  },
  {
    level: 8,
    title: 'Freestanding Handstand',
    shortTitle: 'Handstand',
    tier: 'Advanced',
    badgeBg: 'bg-indigo-600',
    heroImg: '/poses/handstand.jpg',
    heroVideoUrl: '/videos/kai_handstand_loop.mp4',
    targetMusclesSummary: 'Deltoids, Upper Traps, Wrists, Rib-to-Pelvis Core',
    stretches: [
      STRETCH_LIBRARY.wrist_decompression,
      STRETCH_LIBRARY.lat_thoracic_release,
      STRETCH_LIBRARY.shoulder_dislocate_glide,
      STRETCH_LIBRARY.pike_hip_compression
    ],
    exercises: [
      {
        id: 'handstand',
        name: 'Freestanding Handstand Hold',
        role: 'Primary Skill',
        wristIntensive: true,
        defaultSets: 5,
        defaultReps: 25,
        isIsometric: true,
        defaultRestSec: 90,
        muscles: 'Deltoids, Traps, Wrists, Core',
        img: '/poses/handstand.jpg',
        videoUrl: '/videos/kai_handstand_loop.mp4',
        instruction: 'Push floor actively upward through elevated traps, ribs stacked over pelvis, balance cleanly via fingertip pressure.'
      },
      {
        id: 'pike_pushup',
        name: 'Elevated Pike Push-Up',
        role: 'Progression Builder',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 10,
        isIsometric: false,
        defaultRestSec: 90,
        muscles: 'Anterior Deltoids, Triceps, Overhead Stability',
        img: '/poses/handstand.jpg',
        videoUrl: '/videos/kai_pike_pushup_loop.mp4',
        instruction: 'Overhead strength reserve keeps you safe saving crooked handstands.'
      },
      {
        id: 'crow_pose',
        name: 'Crow Pose Arm Balance',
        role: 'Tendon & Core Armor',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 25,
        isIsometric: true,
        defaultRestSec: 60,
        muscles: 'Fingertip Micro-Balance',
        img: '/poses/crow_pose.jpg',
        videoUrl: '/videos/kai_crow_pose_loop.mp4',
        instruction: 'Sharpen palm-heel-to-fingertip balance reflexes.'
      }
    ]
  },
  {
    level: 9,
    title: 'Strict Bar Muscle-Up',
    shortTitle: 'Muscle-Up',
    tier: 'Advanced',
    badgeBg: 'bg-indigo-600',
    heroImg: '/poses/muscle_up.jpg',
    heroVideoUrl: '/videos/kai_muscleup_loop.mp4',
    targetMusclesSummary: 'Fast-Twitch Lats, Chest, Triceps, False Grip',
    stretches: [
      STRETCH_LIBRARY.lat_thoracic_release,
      STRETCH_LIBRARY.shoulder_dislocate_glide,
      STRETCH_LIBRARY.wrist_decompression,
      STRETCH_LIBRARY.chest_pectoral_opener
    ],
    exercises: [
      {
        id: 'muscle_up',
        name: 'Strict Bar Muscle-Up (Apex)',
        role: 'Primary Skill',
        requiresBarOrRings: true,
        defaultSets: 4,
        defaultReps: 5,
        isIsometric: false,
        defaultRestSec: 120,
        muscles: 'Explosive Lats, Lower Chest, Triceps',
        img: '/poses/muscle_up.jpg',
        videoUrl: '/videos/kai_muscleup_loop.mp4',
        instruction: 'Arc smoothly around the bar pulling toward waist, flip wrists explosively over the bar, press out dip.'
      },
      {
        id: 'high_pullup',
        name: 'Explosive High Pull-Up',
        role: 'Progression Builder',
        requiresBarOrRings: true,
        defaultSets: 4,
        defaultReps: 6,
        isIsometric: false,
        defaultRestSec: 105,
        muscles: 'Fast-Twitch Lats, Rear Delts',
        img: '/poses/pull_up.jpg',
        videoUrl: '/videos/kai_high_pullup_loop.mp4',
        instruction: 'Pull with maximum upward speed until lower sternum/navel height.'
      },
      {
        id: 'dips',
        name: 'Parallel Bar Dips (Strict 90°)',
        role: 'Antagonist Balance',
        requiresBarOrRings: true,
        defaultSets: 3,
        defaultReps: 12,
        isIsometric: false,
        defaultRestSec: 75,
        muscles: 'Lockout Triceps, Lower Chest',
        img: '/poses/dips.jpg',
        videoUrl: '/videos/kai_dips_loop.mp4',
        instruction: 'Ensures effortless transition press-out over the bar.'
      }
    ]
  },
  {
    level: 10,
    title: 'Freestanding HSPU & V-Sit',
    shortTitle: 'HSPU & V-Sit',
    tier: 'Advanced',
    badgeBg: 'bg-purple-700',
    heroImg: '/poses/hspu.jpg',
    heroVideoUrl: '/videos/kai_hspu_loop.mp4',
    targetMusclesSummary: 'Deltoids, Triceps, High Compression V-Sit',
    stretches: [
      STRETCH_LIBRARY.wrist_decompression,
      STRETCH_LIBRARY.pike_hip_compression,
      STRETCH_LIBRARY.shoulder_dislocate_glide,
      STRETCH_LIBRARY.lat_thoracic_release
    ],
    exercises: [
      {
        id: 'hspu',
        name: 'Freestanding Handstand Push-Up',
        role: 'Primary Skill',
        wristIntensive: true,
        defaultSets: 4,
        defaultReps: 5,
        isIsometric: false,
        defaultRestSec: 120,
        muscles: 'Deltoids, Upper Chest, Triceps, Balance',
        img: '/poses/hspu.jpg',
        videoUrl: '/videos/kai_hspu_loop.mp4',
        instruction: 'Lower smoothly forward into tripod balance head graze, press back to vertical hollow lockout.'
      },
      {
        id: 'v_sit',
        name: 'V-Sit Compression Hold',
        role: 'Primary Skill',
        wristIntensive: true,
        defaultSets: 4,
        defaultReps: 15,
        isIsometric: true,
        defaultRestSec: 90,
        muscles: 'Max Compression Core, Quads, Triceps',
        img: '/poses/v_sit.jpg',
        videoUrl: '/videos/kai_v_sit_loop.mp4',
        instruction: 'Drive legs past 90° high toward chest with straight knees and locked scapular depression.'
      },
      {
        id: 'pike_pushup',
        name: 'Elevated Pike Push-Up',
        role: 'Progression Builder',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 10,
        isIsometric: false,
        defaultRestSec: 90,
        muscles: 'Shoulder Strength Base',
        img: '/poses/handstand.jpg',
        videoUrl: '/videos/kai_pike_pushup_loop.mp4',
        instruction: 'Accumulate clean strict vertical pressing volume.'
      }
    ]
  },
  {
    level: 11,
    title: 'The Human Flag & Front Horizon',
    shortTitle: 'Human Flag',
    tier: 'Elite',
    badgeBg: 'bg-amber-600',
    heroImg: '/poses/human_flag.jpg',
    heroVideoUrl: '/videos/kai_human_flag_loop.mp4',
    targetMusclesSummary: 'Lateral Obliques, Lats, Serratus, Pushing Deltoid',
    stretches: [
      STRETCH_LIBRARY.oblique_lateral_stretch,
      STRETCH_LIBRARY.lat_thoracic_release,
      STRETCH_LIBRARY.shoulder_dislocate_glide
    ],
    exercises: [
      {
        id: 'human_flag',
        name: 'The Human Flag Hold',
        role: 'Primary Skill',
        requiresBarOrRings: true,
        defaultSets: 4,
        defaultReps: 15,
        isIsometric: true,
        defaultRestSec: 120,
        muscles: 'Obliques, Lats, Serratus, Shoulders',
        img: '/poses/human_flag.jpg',
        videoUrl: '/videos/kai_human_flag_loop.mp4',
        instruction: 'Bottom arm pushes aggressively through locked shoulder while top arm pulls downward. Stack hips square.'
      },
      {
        id: 'front_lever',
        name: 'Full Front Lever Hold',
        role: 'Primary Skill',
        requiresBarOrRings: true,
        defaultSets: 4,
        defaultReps: 15,
        isIsometric: true,
        defaultRestSec: 120,
        muscles: 'Latissimus Dorsi, Core, Teres Major, Rear Delts',
        img: '/poses/front_lever.jpg',
        videoUrl: '/videos/kai_front_lever_loop.mp4',
        instruction: 'Pull straight locked arms downward depressing bar into hips until entire body holds crisp 180° horizontal parallel to the floor.'
      },
      {
        id: 'handstand',
        name: 'Freestanding Handstand Hold',
        role: 'Progression Builder',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 30,
        isIsometric: true,
        defaultRestSec: 90,
        muscles: 'Bottom-Arm Overhead Pushing Stability',
        img: '/poses/handstand.jpg',
        videoUrl: '/videos/kai_handstand_loop.mp4',
        instruction: 'Builds rigid straight-arm pressing endurance in the bottom shoulder.'
      },
      {
        id: 'pull_up',
        name: 'Strict Bar Pull-Up',
        role: 'Tendon & Core Armor',
        requiresBarOrRings: true,
        defaultSets: 3,
        defaultReps: 10,
        isIsometric: false,
        defaultRestSec: 90,
        muscles: 'Top-Arm Lat Pulling Tension',
        img: '/poses/pull_up.jpg',
        videoUrl: '/videos/kai_pullup_loop.mp4',
        instruction: 'Reinforces lat depression and core anti-rotation.'
      }
    ]
  },
  {
    level: 12,
    title: 'Straddle Planche & FL Rows',
    shortTitle: 'Straddle Planche',
    tier: 'Elite',
    badgeBg: 'bg-purple-700',
    heroImg: '/poses/straddle_planche.jpg',
    heroVideoUrl: '/videos/kai_straddle_planche_loop.mp4',
    targetMusclesSummary: 'Anterior Delts, Distal Biceps, Serratus, Glutes',
    stretches: [
      STRETCH_LIBRARY.wrist_decompression,
      STRETCH_LIBRARY.bicep_tendon_prep,
      STRETCH_LIBRARY.scapular_cars,
      STRETCH_LIBRARY.pike_hip_compression
    ],
    exercises: [
      {
        id: 'straddle_planche',
        name: 'Straddle Planche Hold',
        role: 'Primary Skill',
        wristIntensive: true,
        defaultSets: 5,
        defaultReps: 12,
        isIsometric: true,
        defaultRestSec: 120,
        muscles: 'Anterior Delts, Bicep Tendons, Scapular Protraction',
        img: '/poses/straddle_planche.jpg',
        videoUrl: '/videos/kai_straddle_planche_loop.mp4',
        instruction: 'Elbows locked 100% straight, protract scapulae maximally, lean shoulders ahead of hands with wide straddle float.'
      },
      {
        id: 'front_lever',
        name: 'Full Front Lever Hold',
        role: 'Antagonist Balance',
        requiresBarOrRings: true,
        defaultSets: 4,
        defaultReps: 15,
        isIsometric: true,
        defaultRestSec: 120,
        muscles: 'Latissimus Dorsi, Core Compression, Rear Delts',
        img: '/poses/front_lever.jpg',
        videoUrl: '/videos/kai_front_lever_loop.mp4',
        instruction: 'Balance horizontal pushing torque with locked straight-arm Front Lever suspension.'
      },
      {
        id: 'hspu',
        name: 'Freestanding Handstand Push-Up',
        role: 'Progression Builder',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 6,
        isIsometric: false,
        defaultRestSec: 105,
        muscles: 'Deltoid Hypertrophy, Lockout',
        img: '/poses/hspu.jpg',
        videoUrl: '/videos/kai_hspu_loop.mp4',
        instruction: 'Bent-arm overhead strength builds shoulder size & bone support.'
      },
      {
        id: 'l_sit',
        name: 'Strict Floor L-Sit Hold',
        role: 'Antagonist Balance',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 20,
        isIsometric: true,
        defaultRestSec: 75,
        muscles: 'Scapular Depression & Core',
        img: '/poses/l_sit.jpg',
        videoUrl: '/videos/kai_l_sit_loop.mp4',
        instruction: 'Keeps posterior pelvic tilt sharp during horizontal holds.'
      }
    ]
  },
  {
    level: 13,
    title: 'The One-Arm Pull-Up',
    shortTitle: 'One-Arm Pull',
    tier: 'Elite',
    badgeBg: 'bg-rose-600',
    heroImg: '/poses/one_arm_pullup.jpg',
    heroVideoUrl: '/videos/kai_one_arm_pullup_loop.mp4',
    targetMusclesSummary: 'Unilateral Lats, Biceps, Brachialis, Tendon Grip',
    stretches: [
      STRETCH_LIBRARY.lat_thoracic_release,
      STRETCH_LIBRARY.bicep_tendon_prep,
      STRETCH_LIBRARY.oblique_lateral_stretch
    ],
    exercises: [
      {
        id: 'one_arm_pullup',
        name: 'The One-Arm Pull-Up (Apex)',
        role: 'Primary Skill',
        requiresBarOrRings: true,
        defaultSets: 4,
        defaultReps: 3,
        isIsometric: false,
        defaultRestSec: 150,
        muscles: 'Unilateral Lats, Brachialis, Forearms',
        img: '/poses/one_arm_pullup.jpg',
        videoUrl: '/videos/kai_one_arm_pullup_loop.mp4',
        instruction: 'Engage unilateral scapula from dead hang, drive elbow hard into ribs with zero kip until chin clears cleanly.'
      },
      {
        id: 'high_pullup',
        name: 'Explosive High Pull-Up',
        role: 'Progression Builder',
        requiresBarOrRings: true,
        defaultSets: 3,
        defaultReps: 6,
        isIsometric: false,
        defaultRestSec: 105,
        muscles: 'Explosive Neurological Pull Drive',
        img: '/poses/pull_up.jpg',
        videoUrl: '/videos/kai_high_pullup_loop.mp4',
        instruction: 'Maintains high rate of force production in the pulling chain.'
      },
      {
        id: 'v_sit',
        name: 'V-Sit Compression Hold',
        role: 'Tendon & Core Armor',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 15,
        isIsometric: true,
        defaultRestSec: 75,
        muscles: 'Anti-Rotation Core',
        img: '/poses/v_sit.jpg',
        videoUrl: '/videos/kai_v_sit_loop.mp4',
        instruction: 'Tight core prevents spinning during single-arm pulls.'
      }
    ]
  },
  {
    level: 14,
    title: 'Full Planche & Hefesto',
    shortTitle: 'Full Planche',
    tier: 'Elite',
    badgeBg: 'bg-rose-700',
    heroImg: '/poses/planche.jpg',
    heroVideoUrl: '/videos/kai_planche_loop.mp4',
    targetMusclesSummary: 'Anterior Delts, Distal Bicep Tendons, Full Core',
    stretches: [
      STRETCH_LIBRARY.wrist_decompression,
      STRETCH_LIBRARY.bicep_tendon_prep,
      STRETCH_LIBRARY.scapular_cars,
      STRETCH_LIBRARY.chest_pectoral_opener
    ],
    exercises: [
      {
        id: 'planche',
        name: 'Full Planche Levitation',
        role: 'Primary Skill',
        wristIntensive: true,
        defaultSets: 5,
        defaultReps: 10,
        isIsometric: true,
        defaultRestSec: 150,
        muscles: 'Anterior Delts, Distal Biceps, Pectorals, Core',
        img: '/poses/planche.jpg',
        videoUrl: '/videos/kai_planche_loop.mp4',
        instruction: 'Zip legs tightly together with pointed toes, protract hard, hold full closed horizontal suspension.'
      },
      {
        id: 'straddle_planche',
        name: 'Straddle Planche Hold',
        role: 'Progression Builder',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 15,
        isIsometric: true,
        defaultRestSec: 120,
        muscles: 'Straight-Arm Deltoid Conditioning',
        img: '/poses/straddle_planche.jpg',
        videoUrl: '/videos/kai_straddle_planche_loop.mp4',
        instruction: 'High-quality time under tension without breaking elbow lockout.'
      },
      {
        id: 'back_lever',
        name: 'Full Back Lever Hold',
        role: 'Antagonist Balance',
        requiresBarOrRings: true,
        defaultSets: 3,
        defaultReps: 15,
        isIsometric: true,
        defaultRestSec: 105,
        muscles: 'Bicep Tendon & Straight-Arm Rear Chain',
        img: '/poses/back_lever.jpg',
        videoUrl: '/videos/kai_back_lever_loop.mp4',
        instruction: 'Balances straight-arm anterior torque with posterior lever strength.'
      }
    ]
  },
  {
    level: 15,
    title: 'Ring Iron Cross',
    shortTitle: 'Iron Cross',
    tier: 'God Tier',
    badgeBg: 'bg-slate-900',
    heroImg: '/poses/iron_cross.jpg',
    heroVideoUrl: '/videos/kai_iron_cross_loop.mp4',
    targetMusclesSummary: 'Sternal Pectorals, Lats, Bicep Tendons, Medial Elbow',
    stretches: [
      STRETCH_LIBRARY.bicep_tendon_prep,
      STRETCH_LIBRARY.chest_pectoral_opener,
      STRETCH_LIBRARY.shoulder_dislocate_glide,
      STRETCH_LIBRARY.wrist_decompression
    ],
    exercises: [
      {
        id: 'iron_cross',
        name: 'Ring Iron Cross Hold',
        role: 'Primary Skill',
        requiresBarOrRings: true,
        defaultSets: 4,
        defaultReps: 8,
        isIsometric: true,
        defaultRestSec: 150,
        muscles: 'Pectorals, Lats, Bicep Tendons, Elbow Ligaments',
        img: '/poses/iron_cross.jpg',
        videoUrl: '/videos/kai_iron_cross_loop.mp4',
        instruction: 'Press straight arms down rigidly to 90° T-crucifix on rings. Keep chest proud and elbows locked.'
      },
      {
        id: 'straddle_planche',
        name: 'Straddle Planche Hold',
        role: 'Progression Builder',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 12,
        isIsometric: true,
        defaultRestSec: 120,
        muscles: 'Distal Bicep Tendon Armor',
        img: '/poses/straddle_planche.jpg',
        videoUrl: '/videos/kai_straddle_planche_loop.mp4',
        instruction: 'Fortifies straight-arm connective tissue.'
      },
      {
        id: 'muscle_up',
        name: 'Strict Bar Muscle-Up (Apex)',
        role: 'Antagonist Balance',
        requiresBarOrRings: true,
        defaultSets: 3,
        defaultReps: 5,
        isIsometric: false,
        defaultRestSec: 105,
        muscles: 'Explosive Shoulder Adduction & Dip',
        img: '/poses/muscle_up.jpg',
        videoUrl: '/videos/kai_muscleup_loop.mp4',
        instruction: 'Dynamic blood flow flushes stiff ring tendons.'
      }
    ]
  },
  {
    level: 16,
    title: 'Two-Finger Push-Up & Maltese',
    shortTitle: 'Two-Finger Push',
    tier: 'God Tier',
    badgeBg: 'bg-red-800',
    heroImg: '/poses/two_finger_pushup.jpg',
    heroVideoUrl: '/videos/kai_two_finger_pushup_loop.mp4',
    targetMusclesSummary: 'Finger Flexor Pulleys, Forearms, Pectorals, Delts',
    stretches: [
      STRETCH_LIBRARY.finger_tendon_armor,
      STRETCH_LIBRARY.wrist_decompression,
      STRETCH_LIBRARY.chest_pectoral_opener
    ],
    exercises: [
      {
        id: 'two_finger_pushup',
        name: 'Two-Finger Push-Up (Martial Apex)',
        role: 'Primary Skill',
        wristIntensive: true,
        defaultSets: 4,
        defaultReps: 8,
        isIsometric: false,
        defaultRestSec: 120,
        muscles: 'Finger Pulleys, Forearm Flexors, Chest',
        img: '/poses/two_finger_pushup.jpg',
        videoUrl: '/videos/kai_two_finger_pushup_loop.mp4',
        instruction: 'Anchor thumb and index fingertips firmly on floor, brace forearms like steel, execute strict push-up.'
      },
      {
        id: 'knuckle_pushup',
        name: 'Martial Knuckle Push-Up',
        role: 'Progression Builder',
        defaultSets: 3,
        defaultReps: 15,
        isIsometric: false,
        defaultRestSec: 75,
        muscles: 'Wrist Alignment & Forearm Density',
        img: '/poses/knuckle_pushup.jpg',
        videoUrl: '/videos/kai_knuckle_pushup_loop.mp4',
        instruction: 'High-volume wrist stiffness builder.'
      },
      {
        id: 'hollow_body',
        name: 'Hollow Body Compression Hold',
        role: 'Tendon & Core Armor',
        defaultSets: 3,
        defaultReps: 40,
        isIsometric: true,
        defaultRestSec: 60,
        muscles: 'Full Trunk Irradiation',
        img: '/poses/hollow_body.jpg',
        videoUrl: '/videos/kai_hollow_body_loop.mp4',
        instruction: 'Total-body tension makes fingertips feel lighter.'
      }
    ]
  },
  {
    level: 17,
    title: 'Shadow Monarch (Two-Finger Stand)',
    shortTitle: 'Two-Finger Stand',
    tier: 'God Tier',
    badgeBg: 'bg-purple-800',
    heroImg: '/poses/two_finger_handstand.jpg',
    heroVideoUrl: '/videos/kai_two_finger_handstand_loop.mp4',
    targetMusclesSummary: 'Total Kinetic Chain, Finger Tendons, Trap Lockout',
    stretches: [
      STRETCH_LIBRARY.finger_tendon_armor,
      STRETCH_LIBRARY.wrist_decompression,
      STRETCH_LIBRARY.lat_thoracic_release,
      STRETCH_LIBRARY.shoulder_dislocate_glide
    ],
    exercises: [
      {
        id: 'two_finger_handstand',
        name: 'Two-Finger Handstand (God Tier)',
        role: 'Primary Skill',
        wristIntensive: true,
        defaultSets: 4,
        defaultReps: 12,
        isIsometric: true,
        defaultRestSec: 150,
        muscles: 'Finger Flexor Tendons, Delts, Traps, Full Core',
        img: '/poses/two_finger_handstand.jpg',
        videoUrl: '/videos/kai_two_finger_handstand_loop.mp4',
        instruction: 'Vertical inverted stack balanced purely on two thumb-and-index pillars with zero wobble.'
      },
      {
        id: 'handstand',
        name: 'Freestanding Handstand Hold',
        role: 'Progression Builder',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 35,
        isIsometric: true,
        defaultRestSec: 90,
        muscles: 'Overhead Balance Line',
        img: '/poses/handstand.jpg',
        videoUrl: '/videos/kai_handstand_loop.mp4',
        instruction: 'Calibrates exact center-of-gravity alignment before lifting extra fingers.'
      },
      {
        id: 'two_finger_pushup',
        name: 'Two-Finger Push-Up (Martial Apex)',
        role: 'Tendon & Core Armor',
        wristIntensive: true,
        defaultSets: 3,
        defaultReps: 8,
        isIsometric: false,
        defaultRestSec: 90,
        muscles: 'Digital Tendon Tensile Conditioning',
        img: '/poses/two_finger_pushup.jpg',
        videoUrl: '/videos/kai_two_finger_pushup_loop.mp4',
        instruction: 'Prepares thumb-index load tolerance cleanly.'
      }
    ]
  }
];

export interface StageDefinition {
  id: number;
  title: string;
  subtitle: string;
}

export const STAGES: StageDefinition[] = [
  { id: 1, title: 'The Foundation', subtitle: 'Free • L1–L6' },
  { id: 2, title: 'Gravity Breakers', subtitle: 'Pro • L7–L12' },
  { id: 3, title: 'One-Arm & Elite Levers', subtitle: 'Pro • L13–L18' },
  { id: 4, title: 'Olympic & Apex', subtitle: 'Pro • L19–L24' },
];

const LEVEL_TO_BASE_BLUEPRINT: Record<number, number> = {
  1: 1, 2: 2, 3: 3, 4: 4, 5: 6, 6: 5,
  7: 9, 8: 8, 9: 12, 10: 10, 11: 7, 12: 8,
  13: 7, 14: 7, 15: 11, 16: 11, 17: 12, 18: 13,
  19: 14, 20: 14, 21: 15, 22: 15, 23: 16, 24: 17,
};

const LEVEL_PRIMARY_POSE_ID: Record<number, string> = {
  1: 'push_up',
  2: 'inverted_row',
  3: 'pull_up',
  4: 'crow_pose',
  5: 'wall_handstand',
  6: 'l_sit',
  7: 'muscle_up',
  8: 'handstand',
  9: 'tuck_planche',
  10: 'hspu',
  11: 'front_lever',
  12: 'hollowback_handstand',
  13: 'one_arm_pushup',
  14: 'one_arm_elbow_lever',
  15: 'front_lever',
  16: 'human_flag',
  17: 'straddle_planche',
  18: 'one_arm_pullup',
  19: 'planche',
  20: 'planche_press',
  21: 'iron_cross',
  22: 'one_arm_handstand',
  23: 'one_arm_muscle_up',
  24: 'maltese',
};

export const ALL_24_LEVEL_WORKOUTS: LevelWorkoutBlueprint[] = (skillLadderData as SkillLadderItem[]).map((item) => {
  const baseLevel = LEVEL_TO_BASE_BLUEPRINT[item.level] ?? Math.min(17, item.level);
  const base = ALL_17_LEVEL_WORKOUTS.find((b) => b.level === baseLevel) || ALL_17_LEVEL_WORKOUTS[0];
  return {
    ...base,
    level: item.level,
    stage: item.stage ?? 1,
    stageTitle: item.stageTitle ?? 'The Foundation',
    title: item.name,
    shortTitle: item.shortTitle ?? base.shortTitle,
    lowerBodyFocus: item.lowerBodyFocus ?? '',
    primaryPoseId: LEVEL_PRIMARY_POSE_ID[item.level] ?? base.exercises[0]?.id ?? 'push_up',
  };
});

export function mapSkillToRecommendedLevel(skillLevel?: string, primarySkill?: string): number {
  const skillLower = (primarySkill || '').toLowerCase();
  if (skillLower.includes('planche')) return 9;
  if (skillLower.includes('human flag')) return 16;
  if (skillLower.includes('muscle')) return 7;
  if (skillLower.includes('handstand')) return 8;
  if (skillLower.includes('front lever') || skillLower.includes('back lever')) return 11;
  if (skillLower.includes('l-sit') || skillLower.includes('l sit')) return 6;
  if (skillLower.includes('pull')) return 3;

  const levelLower = (skillLevel || '').toLowerCase();
  if (levelLower.includes('master') || levelLower.includes('god')) return 12;
  if (levelLower.includes('adv')) return 8;
  if (levelLower.includes('inter')) return 4;
  return 1;
}

export function loadAthleteProfile(user?: Partial<User> | null, extraInjuries: string[] = []): AthleteProfile {
  let saved: Record<string, any> = {};
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem('kai_user_profile');
      if (raw) saved = JSON.parse(raw);
    } catch {
      saved = {};
    }
  }

  const savedInjuries = Array.isArray(saved.injuries) ? saved.injuries : [];
  const combinedInjuries = Array.from(new Set([...savedInjuries, ...extraInjuries]));

  return {
    name: saved.name || user?.name || 'Warrior',
    gender: saved.gender || 'Male',
    skillLevel: saved.skillLevel || user?.fitness_level || 'Complete Beginner',
    age: Number(saved.age) > 0 ? Number(saved.age) : 25,
    weight: Number(saved.weight) > 0 ? Number(saved.weight) : 72,
    height: Number(saved.height) > 0 ? Number(saved.height) : 175,
    targetWeight: Number(saved.targetWeight) > 0 ? Number(saved.targetWeight) : (Number(saved.weight) > 0 ? Number(saved.weight) - 3 : 68),
    primarySkill: saved.primarySkill || saved.primaryGoal || user?.fitness_goal || 'First Pull-Up',
    trainLocation: saved.trainLocation || 'Home',
    equipment: Array.isArray(saved.equipment) && saved.equipment.length > 0 ? saved.equipment : ['Pull-Up Bar'],
    warmUpEnabled: saved.warmUpEnabled !== false,
    injuries: combinedInjuries
  };
}

export function computePersonalizationSummary(profile: AthleteProfile): PersonalizationSummary {
  const heightMeters = Math.max(profile.height, 120) / 100;
  const bmi = Number((profile.weight / (heightMeters * heightMeters)).toFixed(1));

  let volumeMultiplier = 1.0;
  let holdMultiplier = 1.0;
  let stretchBonusSec = 0;
  let restDeltaSec = 0;
  let bodyBuildLabel = 'Balanced Athletic Frame';
  const adaptationNotes: string[] = [];

  // Body leverage scaling (BMI / Weight-to-Height ratio)
  if (bmi >= 27 || profile.weight >= 90) {
    bodyBuildLabel = `Heavy Leverage (${profile.weight}kg)`;
    volumeMultiplier *= 0.8;
    holdMultiplier *= 0.75;
    restDeltaSec += 20;
    stretchBonusSec += 5;
    adaptationNotes.push(`Leverage scaled for ${profile.weight}kg (protected tendon holds + extra rest).`);
  } else if (bmi < 20.5 || profile.weight <= 60) {
    bodyBuildLabel = `Lean High-Ratio (${profile.weight}kg)`;
    volumeMultiplier *= 1.15;
    holdMultiplier *= 1.15;
    adaptationNotes.push(`Strength-to-weight leverage boosted (+15% rep & hold density).`);
  }

  // Experience scaling
  const lvl = profile.skillLevel.toLowerCase();
  if (lvl.includes('beginner')) {
    volumeMultiplier *= 0.8;
    holdMultiplier *= 0.8;
    adaptationNotes.push('Foundation tempo applied for safe neuromuscular adaptation.');
  } else if (lvl.includes('adv') || lvl.includes('master')) {
    volumeMultiplier *= 1.15;
    holdMultiplier *= 1.2;
    adaptationNotes.push('High-output sets tuned for Advanced/Master CNS recruitment.');
  }

  // Age mobility & tendon scaling
  let ageBracketLabel = `Prime Athletic (${profile.age} yrs)`;
  if (profile.age >= 40) {
    ageBracketLabel = `Joint-Smart Mastery (${profile.age} yrs)`;
    stretchBonusSec += 10;
    restDeltaSec += 15;
    adaptationNotes.push(`Extended stretching (+10s/stretch) & tendon recovery for age ${profile.age}.`);
  } else if (profile.age < 19) {
    ageBracketLabel = `Youth Rapid Recovery (${profile.age} yrs)`;
    adaptationNotes.push('Controlled technique cues prioritized over maximal tendon strain.');
  }

  // Gender mobility & upper/lower tuning
  if (profile.gender === 'Female') {
    holdMultiplier *= 0.95;
    adaptationNotes.push('Upper-body volume calibrated cleanly with extra scapular press stability.');
  } else if (profile.gender === 'Male') {
    stretchBonusSec += 5;
  }

  // Goal mode scaling
  let goalMode: PersonalizationSummary['goalMode'] = 'Pure Skill Mastery';
  const weightDiff = profile.targetWeight - profile.weight;
  if (weightDiff <= -2.5) {
    goalMode = 'Fat Loss & Conditioning';
    volumeMultiplier *= 1.15;
    restDeltaSec -= 15;
    adaptationNotes.push(`Metabolic density raised (-15s rest) toward ${profile.targetWeight}kg goal.`);
  } else if (weightDiff >= 2.5) {
    goalMode = 'Lean Strength Build';
    volumeMultiplier *= 1.1;
    adaptationNotes.push(`Hypertrophy time-under-tension tuned toward ${profile.targetWeight}kg target.`);
  }

  // Equipment & Location note
  const hasBar =
    (profile.trainLocation || '').toLowerCase().includes('park') ||
    (profile.equipment || []).some((eq) =>
      eq.toLowerCase().includes('bar') || eq.toLowerCase().includes('ring')
    );
  if (!hasBar) {
    adaptationNotes.push('Adapted bar moves into home floor & bodyweight equivalents.');
  }

  if (profile.injuries.length > 0) {
    adaptationNotes.push(`Injury guard active for: ${profile.injuries.join(', ')}.`);
  }

  const recommendedLevel = mapSkillToRecommendedLevel(profile.skillLevel, profile.primarySkill);
  const weightFactor = Math.max(0.75, Math.min(1.4, profile.weight / 70));
  const estimatedMinutes = 26 + (stretchBonusSec > 5 ? 6 : 0) + (goalMode === 'Pure Skill Mastery' ? 4 : 0);
  const estimatedCalories = Math.round((goalMode === 'Fat Loss & Conditioning' ? 245 : 195) * weightFactor);

  return {
    bmi,
    bodyBuildLabel,
    goalMode,
    ageBracketLabel,
    volumeMultiplier,
    holdMultiplier,
    stretchBonusSec,
    restDeltaSec,
    recommendedLevel,
    estimatedCalories,
    estimatedMinutes,
    adaptationNotes
  };
}

export function getCompletedSessionsCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem('kai_mastery_workout_history');
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export function buildPersonalizedLevelWorkout(
  level: number,
  profile: AthleteProfile,
  options?: { completedSessionsCount?: number; dayFocus?: 'A' | 'B' }
): PersonalizedLevelSession {
  const clampedLevel = Math.max(1, Math.min(24, Math.round(level || 1)));
  const blueprint =
    ALL_24_LEVEL_WORKOUTS.find((l) => l.level === clampedLevel) || ALL_24_LEVEL_WORKOUTS[0];
  const completedCount = options?.completedSessionsCount ?? getCompletedSessionsCount();
  const dayFocus: 'A' | 'B' = options?.dayFocus ?? (completedCount % 2 === 0 ? 'A' : 'B');
  const overloadRepBonus = Math.min(6, Math.floor(completedCount / 2));
  const overloadHoldBonusSec = Math.min(20, Math.floor(completedCount / 2) * 5);

  const personalization = computePersonalizationSummary(profile);
  personalization.sessionNumber = completedCount + 1;
  personalization.dayFocus = dayFocus;
  personalization.overloadRepBonus = overloadRepBonus;
  personalization.overloadHoldBonusSec = overloadHoldBonusSec;

  const eqLower = profile.equipment.map((eq) => eq.toLowerCase());
  const isZeroEquipment = eqLower.some((eq) => eq.includes('zero equipment') || eq === 'none');
  const isPark = !isZeroEquipment && profile.trainLocation.toLowerCase().includes('park');
  const hasBar =
    !isZeroEquipment &&
    (isPark ||
      eqLower.some((eq) => eq.includes('pull-up') || eq.includes('bar') || eq.includes('ring')));
  const hasRings = !isZeroEquipment && eqLower.some((eq) => eq.includes('ring'));
  const hasParallettes = !isZeroEquipment && eqLower.some((eq) => eq.includes('parallette'));
  const hasDipStation =
    !isZeroEquipment &&
    (isPark || eqLower.some((eq) => eq.includes('dip')) || hasRings || hasParallettes);
  const hasBands = !isZeroEquipment && eqLower.some((eq) => eq.includes('band'));

  const hasWristInjury = profile.injuries.some((i) => i.toLowerCase().includes('wrist'));
  const hasShoulderInjury = profile.injuries.some((i) => i.toLowerCase().includes('shoulder'));

  // Phase 1: Targeted Muscle Stretching First
  const stretches: PersonalizedStretch[] = blueprint.stretches.map((st) => {
    const extraInjurySec =
      (hasWristInjury && st.musclePart === 'Wrists & Forearms') ||
      (hasShoulderInjury && st.musclePart === 'Chest & Shoulders')
        ? 10
        : 0;

    const personalizedSeconds = Math.max(
      20,
      Math.round((st.durationSec + personalization.stretchBonusSec + extraInjurySec) / 5) * 5
    );

    let tailoredReason = st.whyForLevel;
    if (extraInjurySec > 0) {
      tailoredReason = `Injury Shield (+10s): extra care for ${st.musclePart.toLowerCase()} before loading.`;
    } else if (profile.age >= 40) {
      tailoredReason = `Age-smart tendon warm-up (+${personalization.stretchBonusSec}s) for safe range of motion.`;
    }

    return {
      ...st,
      durationSec: personalizedSeconds,
      personalizedSeconds,
      tailoredReason
    };
  });

  // Phase 2 & 3: Level Exercises tailored to user biometrics, home/park equipment & injuries
  const usedExerciseIds = new Set<string>();
  const exercises: PersonalizedLevelExercise[] = blueprint.exercises.map((tpl) => {
    let finalId = tpl.id;
    let finalName = tpl.name;
    let finalImg = tpl.img;
    let finalVideo = tpl.videoUrl;
    let finalMuscles = tpl.muscles;
    let finalInstruction = tpl.instruction;
    let adaptedFromOriginal: string | undefined;

    // Home / No-Bar Adaptation (deduplicated so multiple bar moves don't collapse into identical rows)
    if (tpl.requiresBarOrRings && !hasBar) {
      adaptedFromOriginal = tpl.name;
      if ((tpl.id === 'pull_up' || tpl.id === 'high_pullup' || tpl.id === 'one_arm_pullup') && !usedExerciseIds.has('inverted_row')) {
        finalId = 'inverted_row';
        finalName = 'Doorframe / Table Bodyweight Row';
        finalImg = '/poses/inverted_row.jpg';
        finalVideo = '/videos/kai_inverted_row_loop.mp4';
        finalMuscles = 'Mid Back, Lats, Rear Delts (No-Bar Home Swap)';
        finalInstruction = 'Use a sturdy table edge or bedsheet doorframe anchor until bar access is available.';
      } else if (tpl.id === 'dips' && !usedExerciseIds.has('bench_dips')) {
        finalId = 'bench_dips';
        finalName = 'Bent-Knee Support Dips (Home Alt)';
        finalImg = '/poses/bench_dips.jpg';
        finalVideo = '/videos/kai_bench_dips_loop.mp4';
        finalMuscles = 'Triceps Brachii, Anterior Delts, Lower Chest (Home Swap)';
        finalInstruction = 'Use a sturdy chair or bed edge beside your hips with knees bent ~90°, lower smoothly, and press to lockout.';
      } else if ((tpl.id === 'dips' || tpl.id === 'muscle_up') && !usedExerciseIds.has('push_up')) {
        finalId = 'push_up';
        finalName = 'Deep Protraction Push-Up (Home Dip Alt)';
        finalImg = '/poses/push_up.jpg';
        finalVideo = '/videos/kai_pushup_loop.mp4';
        finalMuscles = 'Chest, Triceps, Front Delts (Home Swap)';
      } else if (!usedExerciseIds.has('pike_pushup') && (tpl.id === 'high_pullup' || tpl.id === 'one_arm_pullup')) {
        finalId = 'pike_pushup';
        finalName = 'Explosive Floor Pike Shoulder Drive (Home Alt)';
        finalImg = '/poses/handstand.jpg';
        finalVideo = '/videos/kai_pike_pushup_loop.mp4';
        finalMuscles = 'Scapular Stability, Delts, Upper Back (Home Swap)';
        finalInstruction = 'Explosive floor drive builds pulling/overhead scapular power when no bar is mounted.';
      } else if (!usedExerciseIds.has('hollow_body')) {
        finalId = 'hollow_body';
        finalName = 'Hollow Body Straight-Arm Conditioning';
        finalImg = '/poses/hollow_body.jpg';
        finalVideo = '/videos/kai_hollow_body_loop.mp4';
        finalMuscles = 'Full Core, Straight-Arm Tension (Home Floor Alt)';
        finalInstruction = 'Floor core lever tension builder prepping your spine until bar/rings are mounted.';
      } else {
        finalId = 'knuckle_pushup';
        finalName = 'Neutral-Wrist Knuckle Armor Conditioning';
        finalImg = '/poses/knuckle_pushup.jpg';
        finalVideo = '/videos/kai_knuckle_pushup_loop.mp4';
        finalMuscles = 'Forearms, Wrists, Anterior Core (Home Swap)';
        finalInstruction = 'Conditions forearm & wrist tensile armor for advanced pulling grip transfer.';
      }
    }

    // Specific Equipment Personalization (Rings, Parallettes, Dip Station, Resistance Bands)
    if (finalId === 'dips' && !hasDipStation && !usedExerciseIds.has('bench_dips')) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'bench_dips';
      finalName = 'Bent-Knee Support Dips (No Dip Station)';
      finalImg = '/poses/bench_dips.jpg';
      finalVideo = '/videos/kai_bench_dips_loop.mp4';
      finalInstruction = 'Use a sturdy chair or bed edge beside your hips until a dip station is available.';
    } else if (hasRings) {
      if (finalId === 'dips') {
        finalName = 'Gymnastic Ring Dips (Turnout)';
        finalInstruction = 'Keep rings close to ribs and turn rings out slightly at lockout for shoulder stability.';
      } else if (finalId === 'push_up') {
        finalName = 'Gymnastic Ring Push-Up';
        finalInstruction = 'Lower chest between the rings with full scapular control and zero core sag.';
      } else if (finalId === 'inverted_row') {
        finalName = 'Gymnastic Ring Row';
        finalInstruction = 'Pull rings to lower chest with palms rotating to neutral at the top.';
      } else if (finalId === 'muscle_up') {
        finalName = 'Gymnastic Ring Muscle-Up (False Grip)';
        finalInstruction = 'Use a deep false grip, pull rings to sternum, and rotate cleanly into ring support.';
      } else if (finalId === 'front_lever' || finalId === 'tuck_front_lever' || finalId === 'back_lever') {
        finalName = `Gymnastic Ring ${finalName}`;
        finalInstruction = 'Lock straight arms on the rings, depress shoulders, and hold the lever parallel to the floor.';
      }
    } else if (hasParallettes) {
      if (finalId === 'l_sit' || finalId === 'tuck_l_sit' || finalId === 'v_sit') {
        finalName = `${finalName} (Parallettes)`;
        finalInstruction = 'Grip parallettes with neutral wrists, lock elbows 100%, and depress shoulders away from ears.';
      } else if (finalId === 'push_up' || finalId === 'decline_pushup') {
        finalName = `${finalName} (Deep Parallette ROM)`;
        finalInstruction = 'Use parallettes for extra chest depth while keeping neutral wrists and 45° elbow tuck.';
      } else if (finalId === 'hspu' || finalId === 'wall_hspu') {
        finalName = `Deep Parallette ${finalName}`;
        finalInstruction = 'Descend below hand level between the parallettes for full shoulder-press ROM.';
      } else if (finalId.includes('planche') || finalId === 'elbow_lever') {
        finalName = `${finalName} (Parallettes)`;
        finalInstruction = 'Grip parallettes neutrally to protect wrists while leaning forward over the handles.';
      }
    }

    if (
      hasBands &&
      (finalId === 'pull_up' ||
        finalId === 'dips' ||
        finalId === 'muscle_up' ||
        finalId.includes('lever') ||
        finalId.includes('planche') ||
        finalId === 'human_flag')
    ) {
      finalName = `Band-Assisted ${finalName}`;
      finalInstruction = `Loop a resistance band for clean full-range tension. ${finalInstruction}`;
    }

    // Wrist Injury Guard
    if (hasWristInjury && tpl.wristIntensive && finalId === 'push_up' && !usedExerciseIds.has('knuckle_pushup')) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'knuckle_pushup';
      finalName = 'Neutral-Wrist Knuckle Push-Up';
      finalImg = '/poses/knuckle_pushup.jpg';
      finalVideo = '/videos/kai_knuckle_pushup_loop.mp4';
      finalInstruction = 'Neutral wrist alignment removes hyperextension stress from injured wrists.';
    } else if (
      finalId === 'push_up' &&
      !usedExerciseIds.has('incline_pushup') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      // Beginner / Heavy-Leverage / 45+ Regression Guard
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'incline_pushup';
      finalName = 'Elevated Incline Push-Up';
      finalImg = '/poses/incline_pushup.jpg';
      finalVideo = '/videos/kai_incline_pushup_loop.mp4';
      finalMuscles = 'Chest, Triceps, Front Delts (Joint-Friendly Incline)';
      finalInstruction = 'Hands elevated on a box/bench reduces upper-body load while building crisp 45° elbow tuck.';
    } else if (
      finalId === 'knuckle_pushup' &&
      !usedExerciseIds.has('knee_pushup') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'knee_pushup';
      finalName = 'Strict Knee Push-Up';
      finalImg = '/poses/knee_pushup.jpg';
      finalVideo = '/videos/kai_knee_pushup_loop.mp4';
      finalMuscles = 'Pectorals, Triceps, Core Plank Control (Beginner)';
      finalInstruction = 'Kneel with straight hip-to-shoulder plank alignment, lower chest smoothly, and press to locked arms.';
    } else if (
      hasBar &&
      finalId === 'pull_up' &&
      !usedExerciseIds.has('dead_hang') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'dead_hang';
      finalName = 'Active-to-Passive Dead Hang';
      finalImg = '/poses/dead_hang.jpg';
      finalVideo = '/videos/kai_dead_hang_loop.mp4';
      finalMuscles = 'Forearms & Grip, Scapular Stabilizers, Lats (Beginner Bar Foundation)';
      finalInstruction = 'Grip the bar cleanly at shoulder width, depress shoulders slightly, and hold steady without swinging.';
    } else if (
      hasBar &&
      finalId === 'high_pullup' &&
      !usedExerciseIds.has('scapular_pullup') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'scapular_pullup';
      finalName = 'Scapular Pull-Up Shrugs';
      finalImg = '/poses/scapular_pullup.jpg';
      finalVideo = '/videos/kai_scapular_pullup_loop.mp4';
      finalMuscles = 'Lower Trapezius, Rhomboids, Lats (Beginner Pull Prep)';
      finalInstruction = 'Depress and retract shoulder blades downward from a hang, pause cleanly, and lower under control.';
    } else if (
      finalId === 'dips' &&
      !usedExerciseIds.has('bench_dips') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'bench_dips';
      finalName = 'Bent-Knee Support Dips';
      finalImg = '/poses/bench_dips.jpg';
      finalVideo = '/videos/kai_bench_dips_loop.mp4';
      finalMuscles = 'Triceps Brachii, Anterior Delts, Lower Pectorals (Beginner Support)';
      finalInstruction = 'Support body on a bench edge with knees bent ~90°, lower straight down, and press to locked arms.';
    } else if (
      finalId === 'l_sit' &&
      !usedExerciseIds.has('tuck_l_sit') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'tuck_l_sit';
      finalName = 'Tuck Floor L-Sit Hold';
      finalImg = '/poses/tuck_l_sit.jpg';
      finalVideo = '/videos/kai_tuck_l_sit_loop.mp4';
      finalMuscles = 'Abdominals, Hip Flexors, Triceps, Scapula Depressors (Beginner Compression)';
      finalInstruction = 'Plant palms flat beside hips, depress shoulders forcefully, and pull bent knees tightly toward your chest.';
    } else if (
      finalId === 'handstand' &&
      !usedExerciseIds.has('wall_handstand') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'wall_handstand';
      finalName = 'Chest-to-Wall Handstand Alignment';
      finalImg = '/poses/wall_handstand.jpg';
      finalVideo = '/videos/kai_wall_handstand_loop.mp4';
      finalMuscles = 'Anterior Deltoids, Upper Trapezius, Hollow Core (Wall Support)';
      finalInstruction = 'Plant palms ~6 inches from the wall, push tall through locked shoulders, and hold a strict hollow line.';
    } else if (
      finalId === 'straddle_planche' &&
      !hasWristInjury &&
      !usedExerciseIds.has('planche_lean') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'planche_lean';
      finalName = 'Straight-Arm Planche Lean';
      finalImg = '/poses/planche_lean.jpg';
      finalVideo = '/videos/kai_planche_lean_loop.mp4';
      finalMuscles = 'Anterior Deltoids, Distal Bicep Tendons, Serratus (Planche Prep)';
      finalInstruction = 'Lock elbows straight, protract scapulae hard, and lean shoulders forward past your wrists in a hollow plank.';
    } else if (
      finalId === 'pistol_squat' &&
      !usedExerciseIds.has('squat') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'squat';
      finalName = 'Deep Bodyweight Squat';
      finalImg = '/poses/squat.jpg';
      finalVideo = '/videos/kai_squat_loop.mp4';
      finalMuscles = 'Quadriceps, Glutes, Hamstrings (Joint-Friendly Lower Base)';
      finalInstruction = 'Sink hips below parallel with heels flat and chest upright, then drive smoothly back to standing.';
    } else if (
      hasBar &&
      finalId === 'front_lever' &&
      !usedExerciseIds.has('tuck_front_lever') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'tuck_front_lever';
      finalName = 'Tuck Front Lever Hold';
      finalImg = '/poses/tuck_front_lever.jpg';
      finalVideo = '/videos/kai_tuck_front_lever_loop.mp4';
      finalMuscles = 'Latissimus Dorsi, Core Compression, Rear Delts (Lever Prep)';
      finalInstruction = 'Depress straight arms into hips while tucking knees tightly to chest with active lat tension.';
    } else if (
      hasBar &&
      finalId === 'back_lever' &&
      !usedExerciseIds.has('skin_the_cat') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'skin_the_cat';
      finalName = 'Skin-the-Cat (Shoulder & Lever Mobility)';
      finalImg = '/poses/skin_the_cat.jpg';
      finalVideo = '/videos/kai_skin_the_cat_loop.mp4';
      finalMuscles = 'Shoulders, Distal Bicep Tendons, Lats (Lever Mobility Prep)';
      finalInstruction = 'Tuck knees to chest and rotate smoothly into a controlled German hang stretch with straight arms.';
    } else if (
      finalId === 'hspu' &&
      !usedExerciseIds.has('wall_hspu') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'wall_hspu';
      finalName = 'Chest-to-Wall Handstand Push-Up';
      finalImg = '/poses/wall_hspu.jpg';
      finalVideo = '/videos/kai_wall_hspu_loop.mp4';
      finalMuscles = 'Anterior Deltoids, Triceps, Upper Trapezius (Wall-Supported Press)';
      finalInstruction = 'Facing the wall in a hollow stack, lower into a tripod path with vertical forearms and press to lockout.';
    } else if (
      hasBar &&
      finalId === 'one_arm_pullup' &&
      !usedExerciseIds.has('archer_pullup') &&
      (profile.skillLevel.toLowerCase().includes('beginner') || personalization.bmi >= 27 || profile.age >= 45)
    ) {
      adaptedFromOriginal = adaptedFromOriginal || tpl.name;
      finalId = 'archer_pullup';
      finalName = 'Archer Pull-Up';
      finalImg = '/poses/archer_pullup.jpg';
      finalVideo = '/videos/kai_archer_pullup_loop.mp4';
      finalMuscles = 'Unilateral Lats, Biceps, Rear Delts (One-Arm Bridge)';
      finalInstruction = 'Pull diagonally toward one hand while keeping the opposite arm locked straight along the bar, then alternate.';
    }

    usedExerciseIds.add(finalId);

    const mult = tpl.isIsometric
      ? personalization.holdMultiplier
      : personalization.volumeMultiplier;

    const scaledTarget = tpl.isIsometric
      ? Math.max(8, Math.round((tpl.defaultReps * mult) / 5) * 5 + overloadHoldBonusSec)
      : Math.max(2, Math.round(tpl.defaultReps * mult) + overloadRepBonus);

    const numSets =
      personalization.goalMode === 'Fat Loss & Conditioning'
        ? Math.min(5, tpl.defaultSets + 1)
        : tpl.defaultSets;

    const restSec = Math.max(35, tpl.defaultRestSec + personalization.restDeltaSec);

    const sets = Array.from({ length: numSets }, (_, i) => ({
      set: i + 1,
      reps: scaledTarget,
      weight: 0,
      completed: false
    }));

    const whyParts: string[] = [];
    whyParts.push(
      tpl.isIsometric
        ? `${scaledTarget}s hold × ${numSets} sets`
        : `${scaledTarget} reps × ${numSets} sets`
    );
    whyParts.push(`${profile.weight}kg profile`);
    if (adaptedFromOriginal) whyParts.push('Home-adapted');
    if (hasWristInjury && tpl.wristIntensive) whyParts.push('Wrist-safe');

    return {
      id: finalId,
      name: finalName,
      tag: adaptedFromOriginal ? `${tpl.role} · Tailored` : tpl.role,
      role: tpl.role,
      muscles: finalMuscles,
      img: finalImg,
      videoUrl: finalVideo,
      isIsometric: tpl.isIsometric,
      restSec,
      sets,
      instruction: finalInstruction,
      whyTailored: whyParts.join(' • '),
      adaptedFromOriginal
    };
  });

  // Add dedicated equipment exercises whenever user selects gear not yet utilized in this level
  const addBonusGearExercise = (
    id: string,
    name: string,
    muscles: string,
    img: string,
    videoUrl: string,
    instruction: string,
    isIsometric: boolean,
    targetVal: number,
    gearTag: string
  ) => {
    if (usedExerciseIds.has(id)) return;
    usedExerciseIds.add(id);
    const numSets = 3;
    const restSec = Math.max(30, 45 + personalization.restDeltaSec);
    exercises.push({
      id,
      name,
      tag: `${gearTag} • Added for your gear`,
      role: 'Tendon & Core Armor',
      muscles,
      img,
      videoUrl,
      isIsometric,
      restSec,
      sets: Array.from({ length: numSets }, (_, sIdx) => ({
        set: sIdx + 1,
        reps: targetVal,
        weight: 0,
        completed: false
      })),
      instruction,
      whyTailored: `${isIsometric ? `${targetVal}s hold` : `${targetVal} reps`} × ${numSets} sets • ${gearTag}`
    });
  };

  const stage = blueprint.stage ?? (clampedLevel <= 6 ? 1 : clampedLevel <= 12 ? 2 : clampedLevel <= 18 ? 3 : 4);
  const hasExplicitPullBar = !isZeroEquipment && eqLower.some((eq) => eq.includes('pull-up') || eq.includes('bar'));
  const hasExplicitDipStation = !isZeroEquipment && eqLower.some((eq) => eq === 'dip station' || (eq.includes('dip') && !eq.includes('parallette')));

  type GearRule = {
    enabled: boolean;
    id: string;
    name: string;
    muscles: string;
    instruction: string;
    isIsometric: boolean;
    baseTarget: number;
    gearTag: string;
  };

  const stageRules: GearRule[] = [
    // Pull-Up Bar rules by Stage (1-4)
    ...(hasExplicitPullBar
      ? [
          stage === 1
            ? {
                enabled: true,
                id: 'scapular_pullup',
                name: 'Scapular Pull-Ups (Pull-Up Bar)',
                muscles: 'Lower Traps, Lats, Grip Strength',
                instruction: 'Hang with straight arms from your pull-up bar, pull shoulders down away from ears, pause 1s, and lower smoothly.',
                isIsometric: false,
                baseTarget: 10,
                gearTag: 'Pull-Up Bar',
              }
            : stage === 2
            ? {
                enabled: true,
                id: 'high_pullup',
                name: 'Explosive High Bar Pull-Ups (Pull-Up Bar)',
                muscles: 'Lats, Upper Back, Explosive Pull Power',
                instruction: 'Pull explosively from dead hang so lower chest clears the bar for Muscle-Up & Lever carryover.',
                isIsometric: false,
                baseTarget: 6,
                gearTag: 'Pull-Up Bar',
              }
            : stage === 3
            ? {
                enabled: true,
                id: 'tuck_front_lever',
                name: 'Front Lever Bar Raises & Holds (Pull-Up Bar)',
                muscles: 'Lats, Rear Delts, Core Anti-Extension',
                instruction: 'Keep elbows locked straight on the bar and pull hips up to horizontal.',
                isIsometric: true,
                baseTarget: 12,
                gearTag: 'Pull-Up Bar',
              }
            : {
                enabled: true,
                id: 'archer_pullup',
                name: 'Unilateral Archer / OAPU Bar Negatives (Pull-Up Bar)',
                muscles: 'Unilateral Lats, Biceps, Forearms',
                instruction: 'Pull to one hand on the bar and lower slowly for 4 seconds on the working arm.',
                isIsometric: false,
                baseTarget: 4,
                gearTag: 'Pull-Up Bar',
              },
        ]
      : []),

    // Gymnastic Rings rules by Stage (1-4)
    ...(hasRings
      ? [
          stage === 1
            ? {
                enabled: true,
                id: 'inverted_row',
                name: 'Gymnastic Ring Inverted Row',
                muscles: 'Mid Back, Lats, Rear Delts, Biceps',
                instruction: 'Lean back holding your gymnastic rings with a rigid hollow body, pull chest to hands, and control the descent.',
                isIsometric: false,
                baseTarget: 10,
                gearTag: 'Gymnastic Rings',
              }
            : stage === 2
            ? {
                enabled: true,
                id: 'muscle_up',
                name: 'False-Grip Ring Muscle-Up Transition',
                muscles: 'Lats, Forearms, Triceps, Ring Transition',
                instruction: 'Pull rings with a deep false grip to sternum and roll smoothly into ring support.',
                isIsometric: false,
                baseTarget: 4,
                gearTag: 'Gymnastic Rings',
              }
            : stage === 3
            ? {
                enabled: true,
                id: 'back_lever',
                name: 'Gymnastic Ring Lever Control',
                muscles: 'Lats, Anterior Delts, Bicep Tendons',
                instruction: 'Hold straight-arm ring levers with rings turned neutral and body horizontal.',
                isIsometric: true,
                baseTarget: 10,
                gearTag: 'Gymnastic Rings',
              }
            : {
                enabled: true,
                id: 'iron_cross',
                name: 'Gymnastic Ring Iron Cross / Maltese Prep',
                muscles: 'Chest, Biceps Tendon, Shoulder Depressors',
                instruction: 'Press down hard into the rings with locked elbows and steady shoulder depression.',
                isIsometric: true,
                baseTarget: 6,
                gearTag: 'Gymnastic Rings',
              },
        ]
      : []),

    // Parallettes / Dip Handles rules by Stage (1-4)
    ...(hasParallettes
      ? [
          stage === 1
            ? {
                enabled: true,
                id: 'tuck_l_sit',
                name: 'Parallette Tuck L-Sit Hold',
                muscles: 'Core, Hip Flexors, Triceps, Scapular Depression',
                instruction: 'Grip your parallettes with neutral wrists, lock elbows 100%, and tuck knees tightly to chest.',
                isIsometric: true,
                baseTarget: 20,
                gearTag: 'Parallettes',
              }
            : stage === 2
            ? {
                enabled: true,
                id: 'planche_lean',
                name: 'Parallette Deep Planche Lean',
                muscles: 'Anterior Delts, Serratus, Wrist-Safe Support',
                instruction: 'Grip parallettes neutrally, lock elbows, and lean shoulders past hands.',
                isIsometric: true,
                baseTarget: 20,
                gearTag: 'Parallettes',
              }
            : stage === 3
            ? {
                enabled: true,
                id: 'tuck_planche',
                name: 'Parallette Planche Tuck-to-Straddle Hold',
                muscles: 'Anterior Delts, Core, Straight-Arm Push',
                instruction: 'Protract scapulae hard on parallettes and hold hips level with shoulders.',
                isIsometric: true,
                baseTarget: 12,
                gearTag: 'Parallettes',
              }
            : {
                enabled: true,
                id: 'planche_press',
                name: 'Parallette Planche Press Prep',
                muscles: 'Anterior Delts, Traps, Handbalance Control',
                instruction: 'Press from parallette planche lean upward into vertical handstand alignment.',
                isIsometric: false,
                baseTarget: 3,
                gearTag: 'Parallettes',
              },
        ]
      : []),

    // Dip Station rules by Stage (1-4)
    ...(hasExplicitDipStation
      ? [
          stage === 1
            ? {
                enabled: true,
                id: 'dips',
                name: 'Parallel Bar Dips (Dip Station)',
                muscles: 'Lower Chest, Triceps, Anterior Delts',
                instruction: 'Support tall on your dip bars, lower smoothly until shoulders reach elbow height, and press to full lockout.',
                isIsometric: false,
                baseTarget: 8,
                gearTag: 'Dip Station',
              }
            : stage === 2
            ? {
                enabled: true,
                id: 'straight_bar_dip',
                name: 'Deep Straight-Bar / Korean Dip (Dip Station)',
                muscles: 'Chest, Triceps, Posterior Shoulder Extension',
                instruction: 'Control the deep dip range on your dip station for Muscle-Up lockout power.',
                isIsometric: false,
                baseTarget: 8,
                gearTag: 'Dip Station',
              }
            : {
                enabled: true,
                id: 'v_sit',
                name: 'Dip-Bar V-Sit / Manna Compression',
                muscles: 'Hip Flexors, Core Compression, Triceps',
                instruction: 'Press hips forward on the dip bars and lift straight legs toward vertical.',
                isIsometric: true,
                baseTarget: 12,
                gearTag: 'Dip Station',
              },
        ]
      : []),

    // Resistance Bands rules by Stage (1-4)
    ...(hasBands
      ? [
          hasBar
            ? stage === 1
              ? {
                  enabled: true,
                  id: 'negative_pullup',
                  name: 'Band-Assisted Controlled Pull-Up',
                  muscles: 'Lats, Biceps, Upper Back',
                  instruction: 'Loop your resistance band under one knee or foot for clean full-range pull-up reps.',
                  isIsometric: false,
                  baseTarget: 8,
                  gearTag: 'Resistance Bands',
                }
              : stage === 2
              ? {
                  enabled: true,
                  id: 'tuck_front_lever',
                  name: 'Band-Assisted Front / Back Lever Hold',
                  muscles: 'Lats, Scapular Depressors, Core',
                  instruction: 'Loop band around waist from bar for clean horizontal lever alignment.',
                  isIsometric: true,
                  baseTarget: 15,
                  gearTag: 'Resistance Bands',
                }
              : {
                  enabled: true,
                  id: 'straddle_planche',
                  name: 'Band-Assisted Straddle Planche / Cross Hold',
                  muscles: 'Anterior Delts, Chest, Straight-Arm Torque',
                  instruction: 'Use light band assistance at the hips to build clean full-body horizontal tension.',
                  isIsometric: true,
                  baseTarget: 10,
                  gearTag: 'Resistance Bands',
                }
            : {
                enabled: true,
                id: 'decline_pushup',
                name: 'Band-Resisted Explosive Push-Up',
                muscles: 'Pectorals, Triceps, Anterior Delts',
                instruction: 'Wrap your resistance band across your upper back under both palms and press explosively.',
                isIsometric: false,
                baseTarget: 10,
                gearTag: 'Resistance Bands',
              },
        ]
      : []),
  ];

  for (const rule of stageRules) {
    if (!rule.enabled) continue;
    if (!exercises.some((e) => e.id === rule.id)) {
      addBonusGearExercise(
        rule.id,
        rule.name,
        rule.muscles,
        `/poses/${rule.id}.jpg`,
        `/videos/kai_${rule.id}_loop.mp4`,
        rule.instruction,
        rule.isIsometric,
        rule.baseTarget,
        rule.gearTag
      );
    }
  }

  // Coach-Grade Structural Balance (Every Level 1-17 gets Antagonist + Day A Core / Day B Legs)
  const hasPullingExercise = exercises.some((e) =>
    ['pull_up', 'inverted_row', 'scapular_pullup', 'negative_pullup', 'high_pullup', 'chest_to_bar', 'archer_pullup', 'one_arm_pullup', 'muscle_up', 'front_lever', 'tuck_front_lever', 'back_lever', 'skin_the_cat', 'dead_hang'].includes(e.id)
  );
  if (!hasPullingExercise && hasBar && !usedExerciseIds.has('inverted_row')) {
    addBonusGearExercise(
      'inverted_row',
      'Antagonist Inverted Row',
      'Rhomboids, Rear Delts, Lats, Biceps',
      '/poses/inverted_row.jpg',
      '/videos/kai_inverted_row_loop.mp4',
      'Balance pressing volume with strict chest-to-bar rows, pausing 1s at the top with shoulders depressed.',
      false,
      Math.max(6, 10 + overloadRepBonus),
      'Coach Balance'
    );
  }

  if (dayFocus === 'A') {
    const hasCore = exercises.some((e) =>
      ['hollow_body', 'l_sit', 'tuck_l_sit', 'v_sit'].includes(e.id)
    );
    if (!hasCore && !usedExerciseIds.has('hollow_body')) {
      addBonusGearExercise(
        'hollow_body',
        'Hollow Body Line Compression',
        'Transverse Abdominis, Hip Flexors, Lumbar Lock',
        '/poses/hollow_body.jpg',
        '/videos/kai_hollow_body_loop.mp4',
        'Press lower back flat into the floor with zero gap, ribs tucked down, and toes pointed.',
        true,
        Math.max(20, 30 + overloadHoldBonusSec),
        'Day A • Core'
      );
    }
  } else {
    const hasLegs = exercises.some((e) =>
      ['squat', 'lunge', 'jump_squat', 'pistol_squat', 'glute_bridge'].includes(e.id)
    );
    if (!hasLegs) {
      const isAdv = profile.skillLevel.toLowerCase().includes('adv') || clampedLevel >= 7;
      if (isAdv && !usedExerciseIds.has('pistol_squat')) {
        addBonusGearExercise(
          'pistol_squat',
          'Single-Leg Pistol Squat',
          'Quadriceps, Glutes, Ankle Mobility',
          '/poses/pistol_squat.jpg',
          '/videos/kai_pistol_squat_loop.mp4',
          'Control a full single-leg descent with heel planted and opposite leg locked straight forward.',
          false,
          Math.max(4, 6 + overloadRepBonus),
          'Day B • Lower Power'
        );
      } else if (!usedExerciseIds.has('squat')) {
        addBonusGearExercise(
          'squat',
          'Deep Tempo Bodyweight Squat',
          'Quadriceps, Glutes, Hip & Ankle Mobility',
          '/poses/squat.jpg',
          '/videos/kai_squat_loop.mp4',
          'Lower for 3 seconds below parallel with heels flat and chest upright, then drive smoothly up.',
          false,
          Math.max(10, 15 + overloadRepBonus),
          'Day B • Lower Base'
        );
      }
    }
  }

  return {
    level: clampedLevel,
    blueprint,
    profile,
    personalization,
    stretches,
    exercises
  };
}
