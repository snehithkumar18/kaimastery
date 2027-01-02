import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  MoreVertical,
  Calendar,
  Settings,
  Target,
  History,
  BookOpen,
  Globe,
  Play,
  Pause,
  Plus,
  ChevronRight,
  ChevronLeft,
  Check,
  X,
  Dumbbell,
  Flame,
  RotateCcw,
  Clock,
  Video,
  Activity,
  Info,
  ChevronDown,
  ChevronUp,
  Minus,
  Lock
} from 'lucide-react';
import { RestTimeModal, InjuryCheckModal } from './FactionModals';
import { StretchAnimationVisual } from './StretchAnimationVisual';
import { TalkToFitPlayer3D } from './kai/TalkToFitPlayer3D';
import { TalkToFitPoseThumb } from './kai/TalkToFitPoseThumb';
import {
  hasTalkToFitModel,
  getPreferred3DSex,
  setPreferred3DSex,
  subscribe3DSex
} from '../lib/talktofitMap';
import type { Sex } from '../lib/talktofit';
import { audioEngine } from '../lib/audioEngine';
import { isLevelUnlocked } from '../lib/paymentConfig';
import {
  buildPersonalizedLevelWorkout,
  loadAthleteProfile,
  mapSkillToRecommendedLevel
} from '../lib/personalizedWorkoutEngine';
import type { User } from '../types';

interface FactionWorkoutViewProps {
  user: User;
  selectedLevel?: number;
  profileVersion?: number;
  autoStartMode?: 'warmup' | null;
  onSelectLevel?: (level: number) => void;
  onOpenUpgradeModal?: () => void;
  onOpenOnboarding?: () => void;
  onBack: () => void;
  onWorkoutComplete?: () => void;
}

interface ExerciseSet {
  set: number;
  reps: number;
  weight: number;
  completed: boolean;
}

interface ExerciseAlternative {
  id: string;
  name: string;
  tag: 'Easier' | 'Harder' | 'Equipment-Free' | 'Progression';
  muscles: string;
}

interface Exercise {
  id: string;
  name: string;
  tag: string;
  muscles: string;
  img: string;
  animClass?: string;
  loopGif?: string;
  videoUrl?: string;
  isIsometric?: boolean;
  sets: ExerciseSet[];
  instruction: string;
  alternatives: ExerciseAlternative[];
  muscleTargets: { name: string; pct: number; icon: string }[];
}

const INITIAL_EXERCISES: Exercise[] = [
  {
    id: 'push_up',
    name: 'Strict Calisthenics Push-Up',
    tag: 'Home Workout',
    muscles: 'Pectorals, Triceps, Anterior Deltoids',
    img: '/poses/push_up.jpg',
    videoUrl: '/videos/kai_pushup_loop.mp4',
    animClass: 'animate-exercise-pushup',
    loopGif: '/poses/kai_pushup_loop.gif',
    sets: [
      { set: 1, reps: 20, weight: 0, completed: false },
      { set: 2, reps: 20, weight: 0, completed: false },
      { set: 3, reps: 20, weight: 0, completed: false },
    ],
    instruction: 'Lower under control for 3 seconds. Elbows tucked at 45 degrees, body aligned like an iron arrow.',
    alternatives: [
      { id: 'incline_pushup', name: 'Elevated Incline Push-Up', tag: 'Easier', muscles: 'Chest, Arms, Core' },
      { id: 'knee_pushup', name: 'Knee Push-Up Base', tag: 'Easier', muscles: 'Chest, Arms' },
      { id: 'diamond_pushup', name: 'Diamond Push-Up Tricep Focus', tag: 'Harder', muscles: 'Triceps, Inner Chest' },
      { id: 'decline_pushup', name: 'Feet-Elevated Decline Push-Up', tag: 'Progression', muscles: 'Upper Chest, Deltoids' },
    ],
    muscleTargets: [
      { name: 'Pectorals (Chest)', pct: 85, icon: '🛡️' },
      { name: 'Triceps Brachii', pct: 75, icon: '💪' },
      { name: 'Anterior Deltoids', pct: 60, icon: '⚡' },
      { name: 'Core Plank Wall', pct: 50, icon: '🔥' },
    ],
  },
  {
    id: 'incline_pushup',
    name: 'Elevated Incline Push-Up',
    tag: 'Beginner Foundation',
    muscles: 'Pectorals, Triceps, Anterior Deltoids, Core',
    img: '/poses/incline_pushup.jpg',
    videoUrl: '/videos/kai_incline_pushup_loop.mp4',
    animClass: 'animate-exercise-pushup',
    sets: [
      { set: 1, reps: 12, weight: 0, completed: false },
      { set: 2, reps: 12, weight: 0, completed: false },
      { set: 3, reps: 12, weight: 0, completed: false },
    ],
    instruction: 'Plant hands firmly on a waist-high box or bench. Hold a rigid 45° body line, lower chest smoothly to the edge with elbows tucked, and press to locked arms.',
    alternatives: [
      { id: 'knee_pushup', name: 'Strict Knee Push-Up', tag: 'Easier', muscles: 'Chest, Triceps, Core' },
      { id: 'push_up', name: 'Strict Calisthenics Push-Up', tag: 'Harder', muscles: 'Chest, Triceps, Core' },
      { id: 'knuckle_pushup', name: 'Martial Knuckle Push-Up', tag: 'Progression', muscles: 'Wrists, Chest' },
    ],
    muscleTargets: [
      { name: 'Lower & Mid Pectorals', pct: 82, icon: '🛡️' },
      { name: 'Triceps Brachii', pct: 72, icon: '💪' },
      { name: 'Core Plank Stability', pct: 60, icon: '🔥' },
    ],
  },
  {
    id: 'knee_pushup',
    name: 'Strict Knee Push-Up',
    tag: 'Beginner Foundation',
    muscles: 'Pectorals, Triceps, Anterior Deltoids, Core',
    img: '/poses/knee_pushup.jpg',
    videoUrl: '/videos/kai_knee_pushup_loop.mp4',
    animClass: 'animate-exercise-pushup',
    sets: [
      { set: 1, reps: 12, weight: 0, completed: false },
      { set: 2, reps: 12, weight: 0, completed: false },
      { set: 3, reps: 12, weight: 0, completed: false },
    ],
    instruction: 'Kneel with straight hip-to-shoulder plank alignment, lower chest smoothly to floor height with 45° elbow tuck, and drive back up to locked arms.',
    alternatives: [
      { id: 'incline_pushup', name: 'Elevated Incline Push-Up', tag: 'Easier', muscles: 'Chest, Triceps' },
      { id: 'push_up', name: 'Strict Calisthenics Push-Up', tag: 'Harder', muscles: 'Full-Body Push' },
    ],
    muscleTargets: [
      { name: 'Pectorals (Chest)', pct: 84, icon: '🛡️' },
      { name: 'Triceps Brachii', pct: 74, icon: '💪' },
      { name: 'Core Plank Control', pct: 58, icon: '🔥' },
    ],
  },
  {
    id: 'decline_pushup',
    name: 'Feet-Elevated Decline Push-Up',
    tag: 'Upper Chest Progression',
    muscles: 'Upper Pectorals, Anterior Deltoids, Triceps, Core',
    img: '/poses/decline_pushup.jpg',
    videoUrl: '/videos/kai_decline_pushup_loop.mp4',
    loopGif: '/poses/kai_decline_pushup_loop.gif',
    animClass: 'animate-exercise-pushup',
    sets: [
      { set: 1, reps: 12, weight: 0, completed: false },
      { set: 2, reps: 12, weight: 0, completed: false },
      { set: 3, reps: 12, weight: 0, completed: false },
    ],
    instruction: 'Elevate both feet onto a sturdy box or bench, lock ribs and glutes into a straight line, lower chest toward the floor at 45° elbow tuck, and press to full lockout.',
    alternatives: [
      { id: 'push_up', name: 'Strict Calisthenics Push-Up', tag: 'Easier', muscles: 'Chest, Triceps, Core' },
      { id: 'pike_pushup', name: 'Strict Pike Push-Up', tag: 'Harder', muscles: 'Shoulders, Overhead Strength' },
    ],
    muscleTargets: [
      { name: 'Upper Pectorals', pct: 90, icon: '🛡️' },
      { name: 'Anterior Deltoids', pct: 84, icon: '⚡' },
      { name: 'Triceps Brachii', pct: 76, icon: '💪' },
    ],
  },
  {
    id: 'bench_dips',
    name: 'Bent-Knee Support Dips',
    tag: 'Beginner Push Foundation',
    muscles: 'Triceps Brachii, Anterior Deltoids, Lower Pectorals',
    img: '/poses/bench_dips.jpg',
    videoUrl: '/videos/kai_bench_dips_loop.mp4',
    animClass: 'animate-exercise-dips',
    sets: [
      { set: 1, reps: 12, weight: 0, completed: false },
      { set: 2, reps: 12, weight: 0, completed: false },
      { set: 3, reps: 12, weight: 0, completed: false },
    ],
    instruction: 'Grip the bench edge beside your hips with knees bent ~90° and feet flat. Lower straight down keeping back close to the bench, then press to locked arms.',
    alternatives: [
      { id: 'incline_pushup', name: 'Elevated Incline Push-Up', tag: 'Easier', muscles: 'Chest, Triceps' },
      { id: 'dips', name: 'Parallel Bar Dips (Strict 90°)', tag: 'Harder', muscles: 'Triceps, Lower Chest' },
    ],
    muscleTargets: [
      { name: 'Triceps Brachii', pct: 92, icon: '💪' },
      { name: 'Anterior Delts & Scapula', pct: 80, icon: '⚡' },
      { name: 'Lower Pectorals', pct: 72, icon: '🛡️' },
    ],
  },
  {
    id: 'dips',
    name: 'Parallel Bar Dips (Strict 90°)',
    tag: 'Home Workout',
    muscles: 'Triceps, Lower Chest, Scapula Depressors',
    img: '/poses/dips.jpg',
    videoUrl: '/videos/kai_dips_loop.mp4',
    loopGif: '/poses/kai_dips_loop.gif',
    animClass: 'animate-exercise-dips',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Keep torso upright or slightly leaned forward. Dip until shoulders break elbow plane, press out to lockout.',
    alternatives: [
      { id: 'bench_dips', name: 'Chair / Bench Dips', tag: 'Equipment-Free', muscles: 'Triceps, Front Delts' },
      { id: 'band_dips', name: 'Band-Assisted Bar Dips', tag: 'Easier', muscles: 'Full Upper Push' },
      { id: 'straight_bar_dip', name: 'Straight Bar Muscle-Up Dip', tag: 'Harder', muscles: 'Chest, Core Stability' },
    ],
    muscleTargets: [
      { name: 'Triceps Brachii', pct: 90, icon: '💪' },
      { name: 'Lower Pectorals', pct: 80, icon: '🛡️' },
      { name: 'Anterior Delts', pct: 70, icon: '⚡' },
    ],
  },
  {
    id: 'straight_bar_dip',
    name: 'Straight Bar Muscle-Up Dip',
    tag: 'Bar Transition Strength',
    muscles: 'Lower Pectorals, Triceps Brachii, Anterior Deltoids, Core',
    img: '/poses/straight_bar_dip.jpg',
    videoUrl: '/videos/kai_straight_bar_dip_loop.mp4',
    loopGif: '/poses/kai_straight_bar_dip_loop.gif',
    animClass: 'animate-exercise-dips',
    sets: [
      { set: 1, reps: 10, weight: 0, completed: false },
      { set: 2, reps: 10, weight: 0, completed: false },
      { set: 3, reps: 10, weight: 0, completed: false },
    ],
    instruction: 'Press straight down on a single horizontal bar with legs slightly piked forward for balance, lower chest to the bar with controlled elbows, and drive to full overhead lockout.',
    alternatives: [
      { id: 'dips', name: 'Parallel Bar Dips (Strict 90°)', tag: 'Easier', muscles: 'Triceps, Lower Chest' },
      { id: 'muscle_up', name: 'Strict Bar Muscle-Up', tag: 'Harder', muscles: 'Explosive Pull & Dip' },
    ],
    muscleTargets: [
      { name: 'Lower Pectorals', pct: 92, icon: '🛡️' },
      { name: 'Triceps Brachii', pct: 88, icon: '💪' },
      { name: 'Core & Anti-Swing Stability', pct: 76, icon: '🔥' },
    ],
  },
  {
    id: 'crow_pose',
    name: 'Crow Pose Arm Balance',
    tag: 'Skill Milestone',
    muscles: 'Wrist Flexors, Anterior Deltoids, Core',
    img: '/poses/crow_pose.jpg',
    videoUrl: '/videos/kai_crow_pose_loop.mp4',
    animClass: 'animate-exercise-elbowlever',
    sets: [
      { set: 1, reps: 30, weight: 0, completed: false },
      { set: 2, reps: 30, weight: 0, completed: false },
      { set: 3, reps: 30, weight: 0, completed: false },
    ],
    instruction: 'Spread fingers wide like tiger claws. Plant knees into triceps and shift forward until toes hover.',
    alternatives: [
      { id: 'frog_stand', name: 'Frog Stand Base Hold', tag: 'Easier', muscles: 'Wrists, Balance' },
      { id: 'crane_pose', name: 'Crane Pose (Straight Arms)', tag: 'Harder', muscles: 'Deltoids, High Compression' },
      { id: 'tuck_planche_jump', name: 'Tuck Planche Entry Drills', tag: 'Progression', muscles: 'Protraction, Tendons' },
    ],
    muscleTargets: [
      { name: 'Wrist Flexors & Tendons', pct: 95, icon: '🤲' },
      { name: 'Anterior Deltoids', pct: 85, icon: '⚡' },
      { name: 'Core Compression', pct: 75, icon: '🔥' },
    ],
  },
  {
    id: 'elbow_lever',
    name: 'The Elbow Lever Hold',
    tag: 'Skill Milestone',
    muscles: 'Core & Abdominals, Anterior Deltoids, Forearms',
    img: '/poses/elbow_lever.jpg',
    videoUrl: '/videos/kai_elbow_lever_loop.mp4',
    animClass: 'animate-exercise-elbowlever',
    sets: [
      { set: 1, reps: 25, weight: 0, completed: false },
      { set: 2, reps: 25, weight: 0, completed: false },
      { set: 3, reps: 25, weight: 0, completed: false },
    ],
    instruction: 'Anchor bent elbows firmly into your lower abdomen/hip crest. Lean chest forward slowly until straight legs levitate 180 degrees parallel to the floor.',
    alternatives: [
      { id: 'crow_pose', name: 'Crow Pose Arm Balance', tag: 'Easier', muscles: 'Wrists, Balance' },
      { id: 'tuck_planche', name: 'Tuck Planche Hold', tag: 'Harder', muscles: 'Straight-Arm Delts' },
    ],
    muscleTargets: [
      { name: 'Core & Abdominals', pct: 95, icon: '🔥' },
      { name: 'Lower Back & Glutes', pct: 85, icon: '🛡️' },
      { name: 'Anterior Delts & Forearms', pct: 80, icon: '⚡' },
    ],
  },
  {
    id: 'tuck_l_sit',
    name: 'Tuck Floor L-Sit Hold',
    tag: 'Beginner Compression Skill',
    muscles: 'Abdominals, Hip Flexors, Triceps, Scapula Depressors',
    img: '/poses/tuck_l_sit.jpg',
    videoUrl: '/videos/kai_tuck_l_sit_loop.mp4',
    animClass: 'animate-exercise-lsit',
    sets: [
      { set: 1, reps: 20, weight: 0, completed: false },
      { set: 2, reps: 20, weight: 0, completed: false },
      { set: 3, reps: 20, weight: 0, completed: false },
    ],
    instruction: 'Plant palms flat beside your hips, lock elbows straight, depress shoulders forcefully, and pull both bent knees tightly toward your chest off the floor.',
    alternatives: [
      { id: 'hollow_body', name: 'Hollow Body Compression Hold', tag: 'Easier', muscles: 'Core, Hip Flexors' },
      { id: 'l_sit', name: 'Strict Floor L-Sit Hold', tag: 'Harder', muscles: 'Straight-Leg Compression' },
    ],
    muscleTargets: [
      { name: 'Abdominals & Core Compression', pct: 92, icon: '🔥' },
      { name: 'Hip Flexors', pct: 88, icon: '⚡' },
      { name: 'Scapular Depressors & Triceps', pct: 84, icon: '💪' },
    ],
  },
  {
    id: 'l_sit',
    name: 'Strict Floor L-Sit Hold',
    tag: 'Skill Milestone',
    muscles: 'Abdominals, Hip Flexors, Triceps, Scapula Depressors',
    img: '/poses/l_sit.jpg',
    videoUrl: '/videos/kai_l_sit_loop.mp4',
    animClass: 'animate-exercise-lsit',
    sets: [
      { set: 1, reps: 30, weight: 0, completed: false },
      { set: 2, reps: 30, weight: 0, completed: false },
      { set: 3, reps: 30, weight: 0, completed: false },
    ],
    instruction: 'Plant palms flat beside hips. Lock elbows completely straight, violently depress shoulder blades downward, and lift straight legs 90 degrees parallel to the floor.',
    alternatives: [
      { id: 'tuck_l_sit', name: 'Tuck Floor L-Sit Hold', tag: 'Easier', muscles: 'Core, Hip Flexors' },
      { id: 'hollow_body', name: 'Hollow Body Compression Hold', tag: 'Easier', muscles: 'Core, Hip Flexors' },
      { id: 'v_sit', name: 'V-Sit Compression Hold', tag: 'Harder', muscles: 'Triceps, Deep Compression' },
    ],
    muscleTargets: [
      { name: 'Abdominals & Core Wall', pct: 95, icon: '🔥' },
      { name: 'Hip Flexors & Quads', pct: 90, icon: '⚡' },
      { name: 'Scapular Depressors & Triceps', pct: 85, icon: '💪' },
    ],
  },
  {
    id: 'v_sit',
    name: 'V-Sit Compression Hold',
    tag: 'Elite Progression',
    muscles: 'Deep Abdominals, Hip Flexors, Triceps, Rear Deltoids',
    img: '/poses/v_sit.jpg',
    videoUrl: '/videos/kai_v_sit_loop.mp4',
    animClass: 'animate-exercise-lsit',
    sets: [
      { set: 1, reps: 20, weight: 0, completed: false },
      { set: 2, reps: 20, weight: 0, completed: false },
      { set: 3, reps: 20, weight: 0, completed: false },
    ],
    instruction: 'From a strict floor L-sit, violently depress scapulae, shift hips forward slightly between your arms, and compress locked straight legs upward into a steep acute V-angle.',
    alternatives: [
      { id: 'l_sit', name: 'Strict Floor L-Sit Hold', tag: 'Easier', muscles: 'Core, Scapula Depressors' },
      { id: 'hollow_body', name: 'Hollow Body Compression Hold', tag: 'Progression', muscles: 'Transverse Abdominis' },
    ],
    muscleTargets: [
      { name: 'Extreme Core Compression', pct: 98, icon: '🔥' },
      { name: 'Hip Flexors & Quads', pct: 95, icon: '⚡' },
      { name: 'Triceps & Posterior Shoulders', pct: 90, icon: '💪' },
    ],
  },
  {
    id: 'skin_the_cat',
    name: 'Skin-the-Cat (Shoulder & Lever Mobility)',
    tag: 'Lever & Shoulder Prep',
    muscles: 'Shoulders, Distal Bicep Tendons, Latissimus Dorsi, Core',
    img: '/poses/skin_the_cat.jpg',
    videoUrl: '/videos/kai_skin_the_cat_loop.mp4',
    loopGif: '/poses/kai_skin_the_cat_loop.gif',
    animClass: '',
    sets: [
      { set: 1, reps: 5, weight: 0, completed: false },
      { set: 2, reps: 5, weight: 0, completed: false },
      { set: 3, reps: 5, weight: 0, completed: false },
    ],
    instruction: 'Hang with straight locked arms, tuck knees tightly to chest, rotate hips smoothly backward through your arms into a controlled German hang stretch, pause, and pull back cleanly.',
    alternatives: [
      { id: 'dead_hang', name: 'Active-to-Passive Dead Hang', tag: 'Easier', muscles: 'Grip, Scapular Health' },
      { id: 'back_lever', name: 'Full Back Lever Hold', tag: 'Harder', muscles: 'Bicep Tendons, Lower Back' },
    ],
    muscleTargets: [
      { name: 'Anterior Shoulders & Capsule', pct: 95, icon: '⚡' },
      { name: 'Distal Bicep Tendons', pct: 90, icon: '💪' },
      { name: 'Latissimus Dorsi & Core Tuck', pct: 85, icon: '🦅' },
    ],
  },
  {
    id: 'back_lever',
    name: 'Full Back Lever Hold',
    tag: 'Skill Milestone',
    muscles: 'Bicep Tendons, Lower Back, Glutes, Rear Deltoids',
    img: '/poses/back_lever.jpg',
    videoUrl: '/videos/kai_back_lever_loop.mp4',
    animClass: '',
    sets: [
      { set: 1, reps: 20, weight: 0, completed: false },
      { set: 2, reps: 20, weight: 0, completed: false },
      { set: 3, reps: 20, weight: 0, completed: false },
    ],
    instruction: 'Lock elbows completely straight behind your back. Protract shoulders, squeeze glutes tight, and hold your body face-down in a dead-flat 180-degree horizontal line.',
    alternatives: [
      { id: 'skin_the_cat', name: 'Skin-the-Cat (Shoulder & Lever Mobility)', tag: 'Easier', muscles: 'Shoulders, Tendons' },
      { id: 'l_sit', name: 'Strict Floor L-Sit Hold', tag: 'Easier', muscles: 'Core, Scapula' },
      { id: 'planche', name: 'Full Planche Levitation', tag: 'Harder', muscles: 'Anterior Delts, Tendons' },
    ],
    muscleTargets: [
      { name: 'Distal Bicep Tendons', pct: 95, icon: '💪' },
      { name: 'Lower Back & Glutes', pct: 90, icon: '🛡️' },
      { name: 'Lats & Rear Deltoids', pct: 85, icon: '🦅' },
    ],
  },
  {
    id: 'squat',
    name: 'Deep Bodyweight Squat',
    tag: 'Beginner Lower-Body Foundation',
    muscles: 'Quadriceps, Glutes, Hamstrings, Ankle Mobility',
    img: '/poses/squat.jpg',
    videoUrl: '/videos/kai_squat_loop.mp4',
    animClass: 'animate-exercise-squat',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Stand shoulder-width with arms extended forward for balance, sink hips below parallel keeping heels flat and chest tall, and drive smoothly upright.',
    alternatives: [
      { id: 'lunge', name: 'Alternating Forward Lunge', tag: 'Progression', muscles: 'Unilateral Quads, Glutes' },
      { id: 'pistol_squat', name: 'Single-Leg Pistol Squat', tag: 'Harder', muscles: 'Single-Leg Quads, Balance' },
    ],
    muscleTargets: [
      { name: 'Quadriceps & Vastus Medialis', pct: 92, icon: '🦵' },
      { name: 'Gluteus Maximus', pct: 86, icon: '🛡️' },
      { name: 'Ankle & Hip Mobility', pct: 78, icon: '🔥' },
    ],
  },
  {
    id: 'lunge',
    name: 'Alternating Forward Lunge',
    tag: 'Unilateral Lower Foundation',
    muscles: 'Quadriceps, Glutes, Hip Stability, Core',
    img: '/poses/lunge.jpg',
    videoUrl: '/videos/kai_lunge_loop.mp4',
    animClass: 'animate-exercise-squat',
    sets: [
      { set: 1, reps: 12, weight: 0, completed: false },
      { set: 2, reps: 12, weight: 0, completed: false },
      { set: 3, reps: 12, weight: 0, completed: false },
    ],
    instruction: 'Step forward into a crisp 90/90 lunge with torso tall and front shin vertical, hover back knee cleanly above the floor, and drive off the front heel back to standing.',
    alternatives: [
      { id: 'squat', name: 'Deep Bodyweight Squat', tag: 'Easier', muscles: 'Quads, Glutes' },
      { id: 'pistol_squat', name: 'Single-Leg Pistol Squat', tag: 'Harder', muscles: 'Single-Leg Quads, Balance' },
    ],
    muscleTargets: [
      { name: 'Quadriceps (Lead Leg)', pct: 94, icon: '🦵' },
      { name: 'Gluteus Maximus & Medius', pct: 88, icon: '🛡️' },
      { name: 'Single-Leg Stability', pct: 82, icon: '⚡' },
    ],
  },
  {
    id: 'glute_bridge',
    name: 'Single-Leg Glute Bridge',
    tag: 'Posterior Chain Foundation',
    muscles: 'Gluteus Maximus, Hamstrings, Lower Back, Core',
    img: '/poses/glute_bridge.jpg',
    videoUrl: '/videos/kai_glute_bridge_loop.mp4',
    animClass: 'animate-exercise-squat',
    sets: [
      { set: 1, reps: 12, weight: 0, completed: false },
      { set: 2, reps: 12, weight: 0, completed: false },
      { set: 3, reps: 12, weight: 0, completed: false },
    ],
    instruction: 'Plant one foot flat and extend the opposite leg straight. Drive through your planted heel to lift hips into a straight shoulder-to-knee bridge line, squeeze at the top, and lower with control.',
    alternatives: [
      { id: 'squat', name: 'Deep Bodyweight Squat', tag: 'Progression', muscles: 'Quads, Glutes' },
      { id: 'lunge', name: 'Alternating Forward Lunge', tag: 'Harder', muscles: 'Unilateral Quads, Glutes' },
    ],
    muscleTargets: [
      { name: 'Gluteus Maximus', pct: 95, icon: '🛡️' },
      { name: 'Hamstrings', pct: 86, icon: '🦵' },
      { name: 'Spinal & Hip Stability', pct: 78, icon: '🔥' },
    ],
  },
  {
    id: 'jump_squat',
    name: 'Explosive Squat Jump',
    tag: 'Lower-Body Power',
    muscles: 'Quadriceps, Glutes, Calves, Explosive Power',
    img: '/poses/jump_squat.jpg',
    videoUrl: '/videos/kai_jump_squat_loop.mp4',
    animClass: 'animate-exercise-squat',
    sets: [
      { set: 1, reps: 10, weight: 0, completed: false },
      { set: 2, reps: 10, weight: 0, completed: false },
      { set: 3, reps: 10, weight: 0, completed: false },
    ],
    instruction: 'Load smoothly into an athletic squat, drive explosively through mid-foot into a vertical jump with full body extension, and land softly back into a controlled squat.',
    alternatives: [
      { id: 'squat', name: 'Deep Bodyweight Squat', tag: 'Easier', muscles: 'Quads, Glutes' },
      { id: 'pistol_squat', name: 'Single-Leg Pistol Squat', tag: 'Harder', muscles: 'Single-Leg Quads, Balance' },
    ],
    muscleTargets: [
      { name: 'Quadriceps (Explosive Drive)', pct: 95, icon: '⚡' },
      { name: 'Gluteus Maximus', pct: 88, icon: '🛡️' },
      { name: 'Calves & Elastic Tendons', pct: 84, icon: '🦵' },
    ],
  },
  {
    id: 'pistol_squat',
    name: 'Single-Leg Pistol Squat',
    tag: 'Lower-Body Mastery',
    muscles: 'Quadriceps, Glutes, Ankle Mobility, Core Stability',
    img: '/poses/pistol_squat.jpg',
    videoUrl: '/videos/kai_pistol_squat_loop.mp4',
    animClass: 'animate-exercise-squat',
    sets: [
      { set: 1, reps: 6, weight: 0, completed: false },
      { set: 2, reps: 6, weight: 0, completed: false },
      { set: 3, reps: 6, weight: 0, completed: false },
    ],
    instruction: 'Extend free leg straight ahead parallel to the floor, arms counterbalancing forward. Lower steadily on one leg keeping heel rooted, pause cleanly at bottom, and drive upright.',
    alternatives: [
      { id: 'squat', name: 'Deep Bodyweight Squat', tag: 'Easier', muscles: 'Quads, Glutes, Mobility' },
      { id: 'hollow_body', name: 'Hollow Body Compression Hold', tag: 'Easier', muscles: 'Core Hip Flexion' },
      { id: 'l_sit', name: 'Strict Floor L-Sit Hold', tag: 'Progression', muscles: 'Hip Flexor Compression' },
    ],
    muscleTargets: [
      { name: 'Quadriceps & Vastus Medialis', pct: 95, icon: '🦵' },
      { name: 'Glutes & Single-Leg Balance', pct: 88, icon: '🛡️' },
      { name: 'Ankle Dorsiflexion & Hip Flexor', pct: 82, icon: '🔥' },
    ],
  },
  {
    id: 'wall_walk',
    name: 'Controlled Wall Walk Prep',
    tag: 'Beginner Inversion Prep',
    muscles: 'Anterior Deltoids, Core Plank, Triceps, Scapular Stability',
    img: '/poses/wall_walk.jpg',
    videoUrl: '/videos/kai_wall_walk_loop.mp4',
    animClass: 'animate-exercise-handstand',
    sets: [
      { set: 1, reps: 5, weight: 0, completed: false },
      { set: 2, reps: 5, weight: 0, completed: false },
      { set: 3, reps: 5, weight: 0, completed: false },
    ],
    instruction: 'Start in a high plank with feet against the wall base, step feet smoothly up while walking hands slightly back under control, pause, and walk down cleanly.',
    alternatives: [
      { id: 'pike_pushup', name: 'Elevated Pike Push-Up', tag: 'Easier', muscles: 'Shoulders, Triceps' },
      { id: 'wall_handstand', name: 'Chest-to-Wall Handstand Alignment', tag: 'Harder', muscles: 'Vertical Line, Shoulders' },
    ],
    muscleTargets: [
      { name: 'Anterior Deltoids & Traps', pct: 92, icon: '⚡' },
      { name: 'Core Anti-Extension', pct: 88, icon: '🔥' },
      { name: 'Triceps & Wrist Strength', pct: 82, icon: '💪' },
    ],
  },
  {
    id: 'wall_handstand',
    name: 'Chest-to-Wall Handstand Alignment',
    tag: 'Beginner Handstand Foundation',
    muscles: 'Anterior Deltoids, Upper Trapezius, Core Hollow Line, Wrists',
    img: '/poses/wall_handstand.jpg',
    videoUrl: '/videos/kai_wall_handstand_loop.mp4',
    animClass: 'animate-exercise-handstand',
    sets: [
      { set: 1, reps: 40, weight: 0, completed: false },
      { set: 2, reps: 40, weight: 0, completed: false },
      { set: 3, reps: 40, weight: 0, completed: false },
    ],
    instruction: 'Plant palms ~6 inches from the wall, push tall through locked shoulders, tuck ribs down into a hollow core line, and lightly kiss toes to the wall.',
    alternatives: [
      { id: 'wall_walk', name: 'Controlled Wall Walk Prep', tag: 'Easier', muscles: 'Shoulders, Core Control' },
      { id: 'pike_pushup', name: 'Elevated Pike Push-Up', tag: 'Easier', muscles: 'Shoulders, Triceps' },
      { id: 'handstand', name: 'Freestanding Handstand Hold', tag: 'Harder', muscles: 'Freestanding Balance' },
    ],
    muscleTargets: [
      { name: 'Shoulders (Deltoids)', pct: 95, icon: '⚡' },
      { name: 'Upper Trapezius & Elevation', pct: 90, icon: '🦅' },
      { name: 'Core Hollow Line', pct: 85, icon: '🔥' },
      { name: 'Wrists & Finger Control', pct: 80, icon: '🤲' },
    ],
  },
  {
    id: 'handstand',
    name: 'Freestanding Handstand Hold',
    tag: 'Skill Milestone',
    muscles: 'Anterior Deltoids, Upper Trapezius, Core, Wrists',
    img: '/poses/handstand.jpg',
    videoUrl: '/videos/kai_handstand_loop.mp4',
    animClass: 'animate-exercise-handstand',
    sets: [
      { set: 1, reps: 45, weight: 0, completed: false },
      { set: 2, reps: 45, weight: 0, completed: false },
      { set: 3, reps: 45, weight: 0, completed: false },
    ],
    instruction: 'Press cleanly into vertical alignment, push the floor away actively through locked shoulders, tuck ribs, and squeeze glutes into one solid stack.',
    alternatives: [
      { id: 'wall_handstand', name: 'Chest-to-Wall Handstand Alignment', tag: 'Easier', muscles: 'Vertical Line, Shoulders' },
      { id: 'pike_pushup', name: 'Elevated Pike Push-Up', tag: 'Easier', muscles: 'Shoulders, Triceps' },
      { id: 'hspu', name: 'Freestanding Handstand Push-Up', tag: 'Harder', muscles: 'Delts, Triceps, Balance' },
    ],
    muscleTargets: [
      { name: 'Shoulders (Deltoids)', pct: 95, icon: '⚡' },
      { name: 'Upper Trapezius', pct: 85, icon: '🦅' },
      { name: 'Core Hollow Line', pct: 80, icon: '🔥' },
      { name: 'Wrists & Finger Balance', pct: 85, icon: '🤲' },
    ],
  },
  {
    id: 'inverted_row',
    name: 'Inverted Australian Row',
    tag: 'Home Workout',
    muscles: 'Lats, Rhomboids, Scapula Retractors',
    img: '/poses/inverted_row.jpg',
    videoUrl: '/videos/kai_inverted_row_loop.mp4',
    animClass: 'animate-exercise-pullup',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Pull chest directly to bar. Pinch shoulder blades together at peak contraction.',
    alternatives: [
      { id: 'bent_knee_row', name: 'Bent-Knee Horizontal Row', tag: 'Easier', muscles: 'Upper Back' },
      { id: 'towel_door_row', name: 'Doorframe Towel Row', tag: 'Equipment-Free', muscles: 'Lats, Grip' },
      { id: 'one_arm_row', name: 'Single-Arm Archer Row', tag: 'Harder', muscles: 'Unilateral Pull' },
    ],
    muscleTargets: [
      { name: 'Latissimus Dorsi', pct: 85, icon: '🦅' },
      { name: 'Rhomboids & Traps', pct: 80, icon: '⚙️' },
      { name: 'Biceps & Grip', pct: 65, icon: '🥊' },
    ],
  },
  {
    id: 'dead_hang',
    name: 'Active-to-Passive Dead Hang',
    tag: 'Beginner Pull Foundation',
    muscles: 'Forearms & Grip, Scapular Stabilizers, Shoulder Capsule, Lats',
    img: '/poses/dead_hang.jpg',
    videoUrl: '/videos/kai_dead_hang_loop.mp4',
    loopGif: '/poses/kai_dead_hang_loop.gif',
    animClass: 'animate-exercise-pullup',
    sets: [
      { set: 1, reps: 30, weight: 0, completed: false },
      { set: 2, reps: 30, weight: 0, completed: false },
      { set: 3, reps: 30, weight: 0, completed: false },
    ],
    instruction: 'Grip the overhead bar cleanly at shoulder width, engage scapulae and core lightly, and hold steady without swinging.',
    alternatives: [
      { id: 'scapular_pullup', name: 'Scapular Pull-Up Shrugs', tag: 'Progression', muscles: 'Lower Traps, Scapular Depression' },
      { id: 'inverted_row', name: 'Horizontal Inverted Row', tag: 'Progression', muscles: 'Mid Back, Lats' },
      { id: 'pull_up', name: 'Strict Bar Pull-Up', tag: 'Harder', muscles: 'Lats, Biceps' },
    ],
    muscleTargets: [
      { name: 'Forearms & Crush Grip', pct: 95, icon: '🥊' },
      { name: 'Scapular Stabilizers & Shoulder Health', pct: 88, icon: '⚙️' },
      { name: 'Latissimus Dorsi & Core Tension', pct: 75, icon: '🦅' },
    ],
  },
  {
    id: 'scapular_pullup',
    name: 'Scapular Pull-Up Shrugs',
    tag: 'Beginner Pull Foundation',
    muscles: 'Lower Trapezius, Rhomboids, Latissimus Dorsi, Forearms',
    img: '/poses/scapular_pullup.jpg',
    videoUrl: '/videos/kai_scapular_pullup_loop.mp4',
    animClass: 'animate-exercise-pullup',
    sets: [
      { set: 1, reps: 10, weight: 0, completed: false },
      { set: 2, reps: 10, weight: 0, completed: false },
      { set: 3, reps: 10, weight: 0, completed: false },
    ],
    instruction: 'Hang with straight arms, depress and retract your shoulder blades downward to lift your chest cleanly, pause, and lower under control.',
    alternatives: [
      { id: 'dead_hang', name: 'Active-to-Passive Dead Hang', tag: 'Easier', muscles: 'Grip, Scapular Health' },
      { id: 'inverted_row', name: 'Horizontal Inverted Row', tag: 'Progression', muscles: 'Mid Back, Lats' },
      { id: 'pull_up', name: 'Strict Bar Pull-Up', tag: 'Harder', muscles: 'Lats, Biceps' },
    ],
    muscleTargets: [
      { name: 'Lower Trapezius & Rhomboids', pct: 95, icon: '⚙️' },
      { name: 'Latissimus Dorsi (Initial Pull)', pct: 85, icon: '🦅' },
      { name: 'Forearms & Grip', pct: 80, icon: '🥊' },
    ],
  },
  {
    id: 'negative_pullup',
    name: 'Slow Eccentric Negative Pull-Up',
    tag: 'Pull-Up Strength Bridge',
    muscles: 'Latissimus Dorsi, Biceps Brachii, Brachioradialis, Core',
    img: '/poses/negative_pullup.jpg',
    videoUrl: '/videos/kai_negative_pullup_loop.mp4',
    loopGif: '/poses/kai_negative_pullup_loop.gif',
    animClass: 'animate-exercise-pullup',
    sets: [
      { set: 1, reps: 5, weight: 0, completed: false },
      { set: 2, reps: 5, weight: 0, completed: false },
      { set: 3, reps: 5, weight: 0, completed: false },
    ],
    instruction: 'Start with chin above the bar, lock ribs down into a hollow body, and lower yourself as slowly and smoothly as possible without swinging.',
    alternatives: [
      { id: 'scapular_pullup', name: 'Scapular Pull-Up Shrugs', tag: 'Easier', muscles: 'Lower Traps, Rhomboids' },
      { id: 'dead_hang', name: 'Active-to-Passive Dead Hang', tag: 'Easier', muscles: 'Grip, Scapular Health' },
      { id: 'pull_up', name: 'Strict Bar Pull-Up', tag: 'Harder', muscles: 'Lats, Biceps' },
    ],
    muscleTargets: [
      { name: 'Latissimus Dorsi (Eccentric)', pct: 95, icon: '🦅' },
      { name: 'Biceps & Forearms', pct: 90, icon: '💪' },
      { name: 'Scapular Control & Tendons', pct: 85, icon: '⚙️' },
    ],
  },
  {
    id: 'pull_up',
    name: 'Strict Bar Pull-Up',
    tag: 'Park / Bar Workout',
    muscles: 'Latissimus Dorsi, Biceps, Rhomboids, Forearms',
    img: '/poses/pull_up.jpg',
    videoUrl: '/videos/kai_pullup_loop.mp4',
    animClass: 'animate-exercise-pullup',
    sets: [
      { set: 1, reps: 10, weight: 0, completed: false },
      { set: 2, reps: 10, weight: 0, completed: false },
      { set: 3, reps: 10, weight: 0, completed: false },
    ],
    instruction: 'Full dead hang lockout to chin clearing the bar. Drive elbows into pockets with zero kipping.',
    alternatives: [
      { id: 'dead_hang', name: 'Active-to-Passive Dead Hang', tag: 'Easier', muscles: 'Grip, Scapular Health' },
      { id: 'scapular_pullup', name: 'Scapular Pull-Up Shrugs', tag: 'Easier', muscles: 'Lower Traps, Rhomboids' },
      { id: 'band_pullup', name: 'Resistance Band Assisted Pull-Up', tag: 'Easier', muscles: 'Lats, Biceps' },
      { id: 'negative_pullup', name: 'Slow Eccentric Negative Pull-Up', tag: 'Progression', muscles: 'Tendon Strength' },
      { id: 'chest_to_bar', name: 'Explosive Chest-to-Bar Pull-Up', tag: 'Harder', muscles: 'Explosive Pull' },
    ],
    muscleTargets: [
      { name: 'Latissimus Dorsi (Lats)', pct: 95, icon: '🦅' },
      { name: 'Biceps Brachii', pct: 85, icon: '💪' },
      { name: 'Scapula Retractors', pct: 80, icon: '⚙️' },
      { name: 'Forearms & Grip', pct: 75, icon: '🥊' },
    ],
  },
  {
    id: 'chest_to_bar',
    name: 'Explosive Chest-to-Bar Pull-Up',
    tag: 'Muscle-Up Pull Bridge',
    muscles: 'Latissimus Dorsi, Lower Traps, Biceps, Explosive Power',
    img: '/poses/chest_to_bar.jpg',
    videoUrl: '/videos/kai_chest_to_bar_loop.mp4',
    loopGif: '/poses/kai_chest_to_bar_loop.gif',
    animClass: 'animate-exercise-pullup',
    sets: [
      { set: 1, reps: 6, weight: 0, completed: false },
      { set: 2, reps: 6, weight: 0, completed: false },
      { set: 3, reps: 6, weight: 0, completed: false },
    ],
    instruction: 'Start from a full straight-arm dead hang, pull explosively by driving elbows down and back until your sternum touches the bar, and lower under control.',
    alternatives: [
      { id: 'pull_up', name: 'Strict Bar Pull-Up', tag: 'Easier', muscles: 'Lats, Biceps' },
      { id: 'muscle_up', name: 'Strict Bar Muscle-Up', tag: 'Harder', muscles: 'Explosive Pull & Dip' },
    ],
    muscleTargets: [
      { name: 'Latissimus Dorsi (Explosive)', pct: 96, icon: '🦅' },
      { name: 'Mid/Lower Traps & Rhomboids', pct: 86, icon: '⚙️' },
      { name: 'Biceps & Forearms', pct: 84, icon: '💪' },
    ],
  },
  {
    id: 'high_pullup',
    name: 'Explosive High Pull-Up (Muscle-Up Progression)',
    tag: 'Explosive Pull',
    muscles: 'Latissimus Dorsi, Biceps, Upper Chest, Fast-Twitch',
    img: '/poses/muscle_up.jpg',
    videoUrl: '/videos/kai_high_pullup_loop.mp4',
    animClass: 'animate-exercise-pullup',
    sets: [
      { set: 1, reps: 6, weight: 0, completed: false },
      { set: 2, reps: 6, weight: 0, completed: false },
      { set: 3, reps: 6, weight: 0, completed: false },
    ],
    instruction: 'Pull with explosive acceleration to drive the bar straight down to your sternum/upper abs. Essential foundational velocity for the bar muscle-up transition.',
    alternatives: [
      { id: 'pull_up', name: 'Strict Bar Pull-Up', tag: 'Easier', muscles: 'Lats, Biceps' },
      { id: 'band_muscle_up', name: 'Band-Assisted Muscle-Up', tag: 'Progression', muscles: 'Full Transition' },
    ],
    muscleTargets: [
      { name: 'Latissimus Dorsi (Lats)', pct: 95, icon: '🦅' },
      { name: 'Biceps & Brachialis', pct: 90, icon: '💪' },
      { name: 'Upper Chest & Front Delts', pct: 80, icon: '⚡' },
      { name: 'Explosive Fast-Twitch', pct: 95, icon: '🔥' },
    ],
  },
  {
    id: 'false_grip',
    name: 'False Grip Hang',
    tag: 'Muscle-Up Grip Foundation',
    muscles: 'Forearm Flexors, Wrist Tendons, Biceps, Latissimus Dorsi',
    img: '/poses/false_grip.jpg',
    videoUrl: '/videos/kai_false_grip_loop.mp4',
    animClass: 'animate-exercise-pullup',
    sets: [
      { set: 1, reps: 25, weight: 0, completed: false },
      { set: 2, reps: 25, weight: 0, completed: false },
      { set: 3, reps: 25, weight: 0, completed: false },
    ],
    instruction: 'Flex wrists deeply over the top of the bar, lock elbows or hold steady with hollow core tension, and build crushing wrist-over-bar endurance for strict muscle-ups.',
    alternatives: [
      { id: 'dead_hang', name: 'Active-to-Passive Dead Hang', tag: 'Easier', muscles: 'Grip, Scapular Health' },
      { id: 'muscle_up', name: 'Strict Bar Muscle-Up', tag: 'Harder', muscles: 'Explosive Transition' },
    ],
    muscleTargets: [
      { name: 'Forearm Flexors & Wrist Tendons', pct: 96, icon: '🥊' },
      { name: 'Biceps & Brachialis', pct: 84, icon: '💪' },
      { name: 'Scapular Stability', pct: 80, icon: '⚙️' },
    ],
  },
  {
    id: 'muscle_up',
    name: 'Strict Bar Muscle-Up (Apex)',
    tag: 'Elite Milestone',
    muscles: 'Lats, Chest, Triceps, Core, Fast-Twitch',
    img: '/poses/muscle_up.jpg',
    videoUrl: '/videos/kai_muscleup_loop.mp4',
    animClass: 'animate-exercise-muscleup',
    sets: [
      { set: 1, reps: 5, weight: 0, completed: false },
      { set: 2, reps: 5, weight: 0, completed: false },
      { set: 3, reps: 5, weight: 0, completed: false },
    ],
    instruction: 'Explosive vertical pull to sternum, rapid wrist turnover to shift chest over the bar, and powerful straight-bar dip lockout.',
    alternatives: [
      { id: 'high_pullup', name: 'Explosive High Pull-Up', tag: 'Progression', muscles: 'Lats, Upper Chest' },
      { id: 'straight_bar_dip', name: 'Straight Bar Dip', tag: 'Easier', muscles: 'Triceps, Lower Chest' },
    ],
    muscleTargets: [
      { name: 'Latissimus Dorsi', pct: 95, icon: '🦅' },
      { name: 'Triceps Brachii', pct: 90, icon: '💪' },
      { name: 'Pectorals (Chest)', pct: 85, icon: '🛡️' },
      { name: 'Core Compression', pct: 80, icon: '🔥' },
    ],
  },
  {
    id: 'pike_pushup',
    name: 'Elevated Pike Push-Up',
    tag: 'Vertical Press',
    muscles: 'Deltoids, Upper Traps, Triceps',
    img: '/poses/handstand.jpg',
    videoUrl: '/videos/kai_pike_pushup_loop.mp4',
    animClass: 'animate-exercise-handstand',
    sets: [
      { set: 1, reps: 12, weight: 0, completed: false },
      { set: 2, reps: 12, weight: 0, completed: false },
      { set: 3, reps: 12, weight: 0, completed: false },
    ],
    instruction: 'Hips elevated in inverted V. Lower forehead in tripod trajectory forward, drive through palms.',
    alternatives: [
      { id: 'floor_pike', name: 'Flat Floor Pike Push-Up', tag: 'Easier', muscles: 'Front Shoulders' },
      { id: 'wall_hspu', name: 'Chest-to-Wall Handstand Push-Up', tag: 'Harder', muscles: 'Full Overhead Press' },
    ],
    muscleTargets: [
      { name: 'Overhead Deltoids', pct: 90, icon: '⚡' },
      { name: 'Upper Trapezius', pct: 75, icon: '🦅' },
      { name: 'Triceps Extension', pct: 70, icon: '💪' },
    ],
  },
  {
    id: 'wall_hspu',
    name: 'Chest-to-Wall Handstand Push-Up',
    tag: 'Vertical Press Progression',
    muscles: 'Anterior Deltoids, Triceps, Upper Trapezius, Hollow Core',
    img: '/poses/wall_hspu.jpg',
    videoUrl: '/videos/kai_wall_hspu_loop.mp4',
    loopGif: '/poses/kai_wall_hspu_loop.gif',
    animClass: 'animate-exercise-handstand',
    sets: [
      { set: 1, reps: 6, weight: 0, completed: false },
      { set: 2, reps: 6, weight: 0, completed: false },
      { set: 3, reps: 6, weight: 0, completed: false },
    ],
    instruction: 'Facing the wall in a strict hollow chest-to-wall handstand, lower your head forward into a tripod path with vertical forearms, touch lightly, and press to full shoulder lockout.',
    alternatives: [
      { id: 'wall_handstand', name: 'Chest-to-Wall Handstand Alignment', tag: 'Easier', muscles: 'Vertical Line, Shoulders' },
      { id: 'pike_pushup', name: 'Elevated Pike Push-Up', tag: 'Easier', muscles: 'Shoulders, Triceps' },
      { id: 'hspu', name: 'Freestanding Handstand Push-Up', tag: 'Harder', muscles: 'Delts, Triceps, Balance' },
    ],
    muscleTargets: [
      { name: 'Anterior Deltoids', pct: 95, icon: '⚡' },
      { name: 'Triceps Extension', pct: 92, icon: '💪' },
      { name: 'Upper Trapezius & Core', pct: 86, icon: '🦅' },
    ],
  },
  {
    id: 'hspu',
    name: 'Freestanding Handstand Push-Up',
    tag: 'Elite Milestone',
    muscles: 'Anterior Deltoids, Upper Traps, Triceps, Balance',
    img: '/poses/handstand.jpg',
    videoUrl: '/videos/kai_hspu_loop.mp4',
    animClass: 'animate-exercise-handstand',
    sets: [
      { set: 1, reps: 5, weight: 0, completed: false },
      { set: 2, reps: 5, weight: 0, completed: false },
      { set: 3, reps: 5, weight: 0, completed: false },
    ],
    instruction: 'Zero wall support. Lower under full control into tripod alignment until head lightly taps the floor, then press vertically through the palms to full lockout.',
    alternatives: [
      { id: 'wall_hspu', name: 'Chest-to-Wall Handstand Push-Up', tag: 'Easier', muscles: 'Delts, Triceps, Wall Line' },
      { id: 'pike_pushup', name: 'Elevated Pike Push-Up', tag: 'Progression', muscles: 'Front Shoulders, Triceps' },
      { id: 'floor_pike', name: 'Flat Floor Pike Push-Up', tag: 'Easier', muscles: 'Front Shoulders' },
    ],
    muscleTargets: [
      { name: 'Anterior Deltoids', pct: 95, icon: '⚡' },
      { name: 'Triceps Extension', pct: 90, icon: '💪' },
      { name: 'Upper Trapezius', pct: 85, icon: '🦅' },
      { name: 'Core Hollow Stack', pct: 80, icon: '🔥' },
    ],
  },
  {
    id: 'human_flag',
    name: 'The Human Flag Hold',
    tag: 'Elite Milestone',
    muscles: 'Latissimus Dorsi, Obliques, Serratus, Rear Delts',
    img: '/poses/human_flag.jpg',
    videoUrl: '/videos/kai_human_flag_loop.mp4',
    animClass: '',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Bottom arm pushes aggressively into the pole while the top arm pulls overhead. Stack shoulders square, squeeze obliques tight, and hold a straight horizontal line.',
    alternatives: [
      { id: 'back_lever', name: 'Full Back Lever Hold', tag: 'Easier', muscles: 'Bicep Tendons, Lower Back' },
      { id: 'one_arm_pullup', name: 'The One-Arm Pull-Up (Apex)', tag: 'Harder', muscles: 'Unilateral Lats' },
    ],
    muscleTargets: [
      { name: 'Latissimus Dorsi & Serratus', pct: 95, icon: '🦅' },
      { name: 'Lateral Obliques & Core', pct: 95, icon: '🔥' },
      { name: 'Shoulders & Pushing Tricep', pct: 85, icon: '⚡' },
    ],
  },
  {
    id: 'tuck_front_lever',
    name: 'Tuck Front Lever Hold',
    tag: 'Front Lever Progression',
    muscles: 'Latissimus Dorsi, Core Compression, Rear Delts, Scapular Depressors',
    img: '/poses/tuck_front_lever.jpg',
    videoUrl: '/videos/kai_tuck_front_lever_loop.mp4',
    loopGif: '/poses/kai_tuck_front_lever_loop.gif',
    animClass: 'animate-exercise-frontlever',
    sets: [
      { set: 1, reps: 20, weight: 0, completed: false },
      { set: 2, reps: 20, weight: 0, completed: false },
      { set: 3, reps: 20, weight: 0, completed: false },
    ],
    instruction: 'Depress straight arms forcefully downward into hips while tucking knees tightly toward your chest and locking shoulders and lats under full tension.',
    alternatives: [
      { id: 'scapular_pullup', name: 'Scapular Pull-Up Shrugs', tag: 'Easier', muscles: 'Lower Traps, Lats' },
      { id: 'front_lever', name: 'Full Front Lever Hold', tag: 'Harder', muscles: 'Full 180° Lever' },
    ],
    muscleTargets: [
      { name: 'Latissimus Dorsi & Teres Major', pct: 95, icon: '🦅' },
      { name: 'Core Compression & Hip Flexors', pct: 90, icon: '🔥' },
      { name: 'Rear Deltoids & Straight Arms', pct: 85, icon: '⚡' },
    ],
  },
  {
    id: 'front_lever',
    name: 'Full Front Lever Hold',
    tag: 'Elite Milestone',
    muscles: 'Latissimus Dorsi, Core Compression, Rear Delts, Teres Major',
    img: '/poses/front_lever.jpg',
    videoUrl: '/videos/kai_front_lever_loop.mp4',
    animClass: 'animate-exercise-frontlever',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Depress straight arms forcefully downward into hips while engaging posterior pelvic tilt and holding a straight 180° horizontal line parallel to the ground.',
    alternatives: [
      { id: 'tuck_front_lever', name: 'Tuck Front Lever Hold', tag: 'Easier', muscles: 'Lats, Core Compression' },
      { id: 'back_lever', name: 'Full Back Lever Hold', tag: 'Easier', muscles: 'Lower Back, Bicep Tendons' },
      { id: 'human_flag', name: 'The Human Flag Hold', tag: 'Progression', muscles: 'Obliques, Lats' },
    ],
    muscleTargets: [
      { name: 'Latissimus Dorsi & Teres Major', pct: 98, icon: '🦅' },
      { name: 'Abdominal Anti-Extension', pct: 92, icon: '🔥' },
      { name: 'Rear Deltoids & Scapula', pct: 88, icon: '⚡' },
    ],
  },
  {
    id: 'planche_lean',
    name: 'Straight-Arm Planche Lean',
    tag: 'Planche Strength Foundation',
    muscles: 'Anterior Deltoids, Distal Bicep Tendons, Serratus Anterior, Core',
    img: '/poses/planche_lean.jpg',
    videoUrl: '/videos/kai_planche_lean_loop.mp4',
    animClass: 'animate-exercise-planche',
    sets: [
      { set: 1, reps: 25, weight: 0, completed: false },
      { set: 2, reps: 25, weight: 0, completed: false },
      { set: 3, reps: 25, weight: 0, completed: false },
    ],
    instruction: 'Plant hands flat with fingers turned slightly outward, lock elbows 100% straight, protract scapulae hard, and lean shoulders well past your wrists with a hollow plank.',
    alternatives: [
      { id: 'push_up', name: 'Strict Protraction Push-Up', tag: 'Easier', muscles: 'Chest, Anterior Delts' },
      { id: 'tuck_planche', name: 'Tuck Planche Hold', tag: 'Progression', muscles: 'Straight-Arm Delts' },
      { id: 'straddle_planche', name: 'Straddle Planche Hold', tag: 'Harder', muscles: 'Full Straight-Arm Planche' },
    ],
    muscleTargets: [
      { name: 'Anterior Deltoids', pct: 95, icon: '⚡' },
      { name: 'Distal Bicep Tendons', pct: 90, icon: '💪' },
      { name: 'Serratus Anterior & Protraction', pct: 88, icon: '🔥' },
    ],
  },
  {
    id: 'tuck_planche',
    name: 'Tuck Planche Hold',
    tag: 'Planche Skill Bridge',
    muscles: 'Anterior Deltoids, Distal Bicep Tendons, Scapular Protractors, Core',
    img: '/poses/tuck_planche.jpg',
    videoUrl: '/videos/kai_tuck_planche_loop.mp4',
    animClass: 'animate-exercise-planche',
    sets: [
      { set: 1, reps: 20, weight: 0, completed: false },
      { set: 2, reps: 20, weight: 0, completed: false },
      { set: 3, reps: 20, weight: 0, completed: false },
    ],
    instruction: 'Plant palms flat with fingers turned outward, lock elbows 100% straight, protract scapulae, lean shoulders forward over your hands, and float tucked knees level with hips.',
    alternatives: [
      { id: 'planche_lean', name: 'Straight-Arm Planche Lean', tag: 'Easier', muscles: 'Anterior Delts, Protraction' },
      { id: 'straddle_planche', name: 'Straddle Planche Hold', tag: 'Harder', muscles: 'Straddle Straight-Arm Planche' },
    ],
    muscleTargets: [
      { name: 'Anterior Deltoids', pct: 96, icon: '⚡' },
      { name: 'Distal Bicep Tendons', pct: 92, icon: '💪' },
      { name: 'Serratus & Core Compression', pct: 88, icon: '🔥' },
    ],
  },
  {
    id: 'tuck_planche',
    name: 'Tuck Planche Hold',
    tag: 'Planche Skill Progression',
    muscles: 'Anterior Deltoids, Distal Bicep Tendons, Scapular Protractors, Core',
    img: '/poses/tuck_planche.jpg',
    videoUrl: '/videos/kai_tuck_planche_loop.mp4',
    animClass: 'animate-exercise-planche',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Plant palms flat with fingers turned slightly outward, lock elbows 100% straight, protract shoulders forward over hands, and float knees tucked tightly off the floor.',
    alternatives: [
      { id: 'planche_lean', name: 'Straight-Arm Planche Lean', tag: 'Easier', muscles: 'Anterior Delts, Protraction' },
      { id: 'straddle_planche', name: 'Straddle Planche Hold', tag: 'Harder', muscles: 'Straddle Straight-Arm Planche' },
    ],
    muscleTargets: [
      { name: 'Anterior Deltoids', pct: 97, icon: '⚡' },
      { name: 'Distal Bicep Tendons', pct: 93, icon: '💪' },
      { name: 'Serratus & Core Compression', pct: 90, icon: '🔥' },
    ],
  },
  {
    id: 'tuck_planche',
    name: 'Tuck Planche Hold',
    tag: 'Planche Skill Progression',
    muscles: 'Anterior Deltoids, Distal Bicep Tendons, Scapular Protractors, Core',
    img: '/poses/tuck_planche.jpg',
    videoUrl: '/videos/kai_tuck_planche_loop.mp4',
    animClass: 'animate-exercise-planche',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Plant palms flat with fingers turned slightly outward, lock elbows 100% straight, protract shoulders forward over hands, and float knees tucked tightly off the floor.',
    alternatives: [
      { id: 'planche_lean', name: 'Straight-Arm Planche Lean', tag: 'Easier', muscles: 'Anterior Delts, Protraction' },
      { id: 'straddle_planche', name: 'Straddle Planche Hold', tag: 'Harder', muscles: 'Straddle Straight-Arm Planche' },
    ],
    muscleTargets: [
      { name: 'Anterior Deltoids', pct: 97, icon: '⚡' },
      { name: 'Distal Bicep Tendons', pct: 93, icon: '💪' },
      { name: 'Serratus & Core Compression', pct: 90, icon: '🔥' },
    ],
  },
  {
    id: 'straddle_planche',
    name: 'Straddle Planche Hold',
    tag: 'Elite Milestone',
    muscles: 'Anterior Deltoids, Bicep Tendons, Scapular Protractors, Core',
    img: '/poses/straddle_planche.jpg',
    videoUrl: '/videos/kai_straddle_planche_loop.mp4',
    animClass: 'animate-exercise-planche',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Lock elbows completely straight, protract scapulae hard, lean shoulders deep past wrists, and float both straddled legs level with the hips parallel to the ground.',
    alternatives: [
      { id: 'planche_lean', name: 'Straight-Arm Planche Lean', tag: 'Easier', muscles: 'Anterior Delts, Protraction' },
      { id: 'elbow_lever', name: 'The Elbow Lever Hold', tag: 'Easier', muscles: 'Core, Horizontal Balance' },
      { id: 'planche', name: 'Full Planche Levitation', tag: 'Harder', muscles: 'Closed-Leg Apex' },
    ],
    muscleTargets: [
      { name: 'Anterior Deltoids', pct: 98, icon: '⚡' },
      { name: 'Distal Bicep Tendons', pct: 95, icon: '💪' },
      { name: 'Serratus & Core Protraction', pct: 90, icon: '🔥' },
      { name: 'Glutes & Hip Abductors', pct: 85, icon: '🛡️' },
    ],
  },
  {
    id: 'tuck_planche_jump',
    name: 'Tuck Planche Lean-to-Float',
    tag: 'Planche Entry Drill',
    muscles: 'Anterior Deltoids, Serratus Anterior, Wrist Flexors, Core',
    img: '/poses/tuck_planche_jump.jpg',
    videoUrl: '/videos/kai_tuck_planche_jump_loop.mp4',
    loopGif: '/poses/kai_tuck_planche_jump_loop.gif',
    animClass: 'animate-exercise-planche',
    sets: [
      { set: 1, reps: 8, weight: 0, completed: false },
      { set: 2, reps: 8, weight: 0, completed: false },
      { set: 3, reps: 8, weight: 0, completed: false },
    ],
    instruction: 'Lock elbows straight in a protracted planche lean, shift shoulders forward over wrists, and gently float knees tight to your chest off the floor for 1-2 seconds per rep.',
    alternatives: [
      { id: 'planche_lean', name: 'Straight-Arm Planche Lean', tag: 'Easier', muscles: 'Anterior Delts, Wrists' },
      { id: 'tuck_planche', name: 'Tuck Planche Hold', tag: 'Harder', muscles: 'Static Planche Balance' },
    ],
    muscleTargets: [
      { name: 'Anterior Deltoids', pct: 94, icon: '⚡' },
      { name: 'Serratus & Scapular Protraction', pct: 90, icon: '🔥' },
      { name: 'Distal Bicep Tendons & Wrists', pct: 88, icon: '💪' },
    ],
  },
  {
    id: 'planche',
    name: 'Full Planche Levitation',
    tag: 'Apex Skill Milestone',
    muscles: 'Anterior Deltoids, Distal Bicep Tendons, Scapular Protractors, Full Core',
    img: '/poses/planche.jpg',
    videoUrl: '/videos/kai_planche_loop.mp4',
    animClass: 'animate-exercise-planche',
    sets: [
      { set: 1, reps: 8, weight: 0, completed: false },
      { set: 2, reps: 8, weight: 0, completed: false },
      { set: 3, reps: 8, weight: 0, completed: false },
    ],
    instruction: 'Lock elbows completely straight, protract scapulae to maximum, lean shoulders deep past wrists, and float both legs pressed together level with your torso.',
    alternatives: [
      { id: 'straddle_planche', name: 'Straddle Planche Hold', tag: 'Easier', muscles: 'Anterior Delts, Hip Abductors' },
      { id: 'tuck_planche', name: 'Tuck Planche Hold', tag: 'Easier', muscles: 'Planche Foundation' },
    ],
    muscleTargets: [
      { name: 'Anterior Deltoids', pct: 99, icon: '⚡' },
      { name: 'Distal Bicep Tendons', pct: 96, icon: '💪' },
      { name: 'Serratus & Core Protraction', pct: 94, icon: '🔥' },
      { name: 'Glutes & Posterior Chain', pct: 88, icon: '🛡️' },
    ],
  },
  {
    id: 'archer_pullup',
    name: 'Archer Pull-Up',
    tag: 'One-Arm Pull-Up Bridge',
    muscles: 'Unilateral Latissimus Dorsi, Biceps, Rear Delts, Core',
    img: '/poses/archer_pullup.jpg',
    videoUrl: '/videos/kai_archer_pullup_loop.mp4',
    loopGif: '/poses/kai_archer_pullup_loop.gif',
    animClass: 'animate-exercise-pullup',
    sets: [
      { set: 1, reps: 6, weight: 0, completed: false },
      { set: 2, reps: 6, weight: 0, completed: false },
      { set: 3, reps: 6, weight: 0, completed: false },
    ],
    instruction: 'Take a wide pronated grip, pull your chest diagonally up toward one hand while keeping the opposite assist arm locked straight along the bar, lower to center, and alternate.',
    alternatives: [
      { id: 'pull_up', name: 'Strict Bar Pull-Up', tag: 'Easier', muscles: 'Lats, Biceps' },
      { id: 'one_arm_pullup', name: 'The One-Arm Pull-Up (Apex)', tag: 'Harder', muscles: 'Unilateral Lats' },
    ],
    muscleTargets: [
      { name: 'Unilateral Latissimus Dorsi', pct: 96, icon: '🦅' },
      { name: 'Biceps & Brachialis', pct: 90, icon: '💪' },
      { name: 'Rear Delts & Anti-Rotation', pct: 86, icon: '🔥' },
    ],
  },
  {
    id: 'one_arm_pullup',
    name: 'The One-Arm Pull-Up (Apex)',
    tag: 'Elite Milestone',
    muscles: 'Unilateral Lats, Biceps, Brachialis, Forearms',
    img: '/poses/one_arm_pullup.jpg',
    videoUrl: '/videos/kai_one_arm_pullup_loop.mp4',
    animClass: 'animate-exercise-pullup',
    sets: [
      { set: 1, reps: 3, weight: 0, completed: false },
      { set: 2, reps: 3, weight: 0, completed: false },
      { set: 3, reps: 3, weight: 0, completed: false },
    ],
    instruction: 'Strict single-arm dead hang. Engage unilateral scapula, drive elbow down into ribs with zero swing until chin clears the bar, then control the negative.',
    alternatives: [
      { id: 'archer_pullup', name: 'Archer Pull-Up', tag: 'Easier', muscles: 'Unilateral Lats, Biceps' },
      { id: 'pull_up', name: 'Strict Bar Pull-Up', tag: 'Easier', muscles: 'Lats, Biceps' },
      { id: 'high_pullup', name: 'Explosive High Pull-Up', tag: 'Progression', muscles: 'Fast-Twitch Lats' },
    ],
    muscleTargets: [
      { name: 'Unilateral Lats', pct: 98, icon: '🦅' },
      { name: 'Biceps & Brachialis', pct: 95, icon: '💪' },
      { name: 'Scapula & Core Anti-Rotation', pct: 90, icon: '🔥' },
      { name: 'Forearms & Tendon Grip', pct: 85, icon: '🥊' },
    ],
  },
  {
    id: 'iron_cross',
    name: 'Ring Iron Cross Hold',
    tag: 'Olympic Rings Apex',
    muscles: 'Sternal Pectorals, Lats, Bicep Tendons, Triceps',
    img: '/poses/iron_cross.jpg',
    videoUrl: '/videos/kai_iron_cross_loop.mp4',
    animClass: '',
    sets: [
      { set: 1, reps: 10, weight: 0, completed: false },
      { set: 2, reps: 10, weight: 0, completed: false },
      { set: 3, reps: 10, weight: 0, completed: false },
    ],
    instruction: 'Descend slowly from top ring support with locked straight arms spreading sideways to a strict 90-degree T-position. Depress shoulders and lock torso vertical.',
    alternatives: [
      { id: 'dips', name: 'Parallel Bar Dips (Strict 90°)', tag: 'Easier', muscles: 'Triceps, Lower Chest' },
      { id: 'straddle_planche', name: 'Straddle Planche Hold', tag: 'Progression', muscles: 'Straight-Arm Tendons' },
    ],
    muscleTargets: [
      { name: 'Sternal Pectorals', pct: 98, icon: '🛡️' },
      { name: 'Bicep Tendons & Elbow Armor', pct: 98, icon: '💪' },
      { name: 'Latissimus Dorsi', pct: 90, icon: '🦅' },
      { name: 'Triceps & Shoulder Stability', pct: 85, icon: '⚡' },
    ],
  },
  {
    id: 'knuckle_pushup',
    name: 'Martial Knuckle Push-Up',
    tag: 'Wrist & Tendon Armor',
    muscles: 'Pectorals, Triceps, Wrist Alignment, Forearms',
    img: '/poses/knuckle_pushup.jpg',
    videoUrl: '/videos/kai_knuckle_pushup_loop.mp4',
    animClass: 'animate-exercise-pushup',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Rest bodyweight cleanly on the first two knuckles with wrists stacked neutral and straight. Tuck elbows at 45 degrees, lower chest near floor under strict control, and drive up.',
    alternatives: [
      { id: 'push_up', name: 'Strict Calisthenics Push-Up', tag: 'Easier', muscles: 'Chest, Triceps' },
      { id: 'diamond_pushup', name: 'Diamond Push-Up Tricep Focus', tag: 'Harder', muscles: 'Inner Chest, Triceps' },
    ],
    muscleTargets: [
      { name: 'Wrist & Knuckle Conditioning', pct: 95, icon: '🥊' },
      { name: 'Pectorals (Chest)', pct: 85, icon: '🛡️' },
      { name: 'Anterior Deltoids', pct: 75, icon: '⚡' },
      { name: 'Triceps & Forearms', pct: 80, icon: '💪' },
    ],
  },
  {
    id: 'two_finger_pushup',
    name: 'Two-Finger Push-Up (Martial Apex)',
    tag: 'Elite Milestone',
    muscles: 'Inner Pectorals, Anterior Deltoids, Fingertip Tendons',
    img: '/poses/two_finger_pushup.jpg',
    videoUrl: '/videos/kai_two_finger_pushup_loop.mp4',
    animClass: 'animate-exercise-pushup',
    sets: [
      { set: 1, reps: 8, weight: 0, completed: false },
      { set: 2, reps: 8, weight: 0, completed: false },
      { set: 3, reps: 8, weight: 0, completed: false },
    ],
    instruction: 'Balance full plank bodyweight strictly on thumb and index fingertips. Keep elbows tucked at 45 degrees, lower chest near floor under strict control, and drive up cleanly.',
    alternatives: [
      { id: 'knuckle_pushup', name: 'Martial Knuckle Push-Up', tag: 'Easier', muscles: 'Wrist & Knuckle Armor' },
      { id: 'push_up', name: 'Strict Calisthenics Push-Up', tag: 'Progression', muscles: 'Chest, Triceps' },
    ],
    muscleTargets: [
      { name: 'Fingertip & Wrist Tendons', pct: 98, icon: '🤲' },
      { name: 'Pectorals (Chest)', pct: 90, icon: '🛡️' },
      { name: 'Anterior Deltoids', pct: 85, icon: '⚡' },
      { name: 'Triceps & Forearms', pct: 85, icon: '💪' },
    ],
  },
  {
    id: 'two_finger_handstand',
    name: 'Two-Finger Handstand (God Tier)',
    tag: 'God Tier Apex',
    muscles: 'Total Kinetic Chain, Fingertip Tendons, Shoulders, Core',
    img: '/poses/two_finger_handstand.jpg',
    videoUrl: '/videos/kai_two_finger_handstand_loop.mp4',
    animClass: 'animate-exercise-handstand',
    sets: [
      { set: 1, reps: 15, weight: 0, completed: false },
      { set: 2, reps: 15, weight: 0, completed: false },
      { set: 3, reps: 15, weight: 0, completed: false },
    ],
    instruction: 'Plant only your index and middle fingertips on the floor, straddle-press smoothly overhead, and lock every joint straight in Shaolin inverted balance.',
    alternatives: [
      { id: 'handstand', name: 'Freestanding Handstand Hold', tag: 'Easier', muscles: 'Vertical Alignment, Core' },
      { id: 'two_finger_pushup', name: 'Two-Finger Push-Up (Martial Apex)', tag: 'Progression', muscles: 'Fingertip Strength' },
    ],
    muscleTargets: [
      { name: 'Tendon & Bone Density', pct: 99, icon: '👑' },
      { name: 'Overhead Deltoids & Traps', pct: 95, icon: '⚡' },
      { name: 'Forearms & Grip Stack', pct: 95, icon: '🤲' },
      { name: 'Core & Spine Compression', pct: 90, icon: '🔥' },
    ],
  },
  {
    id: 'hollow_body',
    name: 'Hollow Body Compression Hold',
    tag: 'Core Armor',
    muscles: 'Transverse Abdominis, Hip Flexors',
    img: '/poses/hollow_body.jpg',
    videoUrl: '/videos/kai_hollow_body_loop.mp4',
    animClass: 'animate-exercise-lsit',
    sets: [
      { set: 1, reps: 45, weight: 0, completed: false },
      { set: 2, reps: 45, weight: 0, completed: false },
      { set: 3, reps: 45, weight: 0, completed: false },
    ],
    instruction: 'Press lumbar spine into floor with zero gap. Point toes and brace core like iron.',
    alternatives: [
      { id: 'tuck_hollow', name: 'Tuck Knee Hollow Hold', tag: 'Easier', muscles: 'Lower Abs' },
      { id: 'hollow_rock', name: 'Dynamic Hollow Body Rocks', tag: 'Harder', muscles: 'Full Core Stability' },
    ],
    muscleTargets: [
      { name: 'Transverse Abdominis', pct: 95, icon: '🔥' },
      { name: 'Hip Flexors', pct: 80, icon: '⚡' },
      { name: 'Quadriceps', pct: 50, icon: '🦵' },
    ],
  },
];

export const FactionWorkoutView: React.FC<FactionWorkoutViewProps> = ({
  user,
  selectedLevel,
  profileVersion = 0,
  autoStartMode = null,
  onSelectLevel: _onSelectLevel,
  onOpenUpgradeModal,
  onOpenOnboarding: _onOpenOnboarding,
  onBack,
  onWorkoutComplete,
}) => {
  // Navigation / View State: 'list' (Timeline) | 'detail' (Screen #36) | 'player' (Screens #39, #40)
  const [viewState, setViewState] = useState<'list' | 'detail' | 'player'>('list');
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [activeSetIdx, setActiveSetIdx] = useState(0);
  const [detailTab, setDetailTab] = useState<'video' | 'muscle'>('video');
  const [bodySex, setBodySex] = useState<Sex>(() => getPreferred3DSex());

  useEffect(() => subscribe3DSex(setBodySex), []);

  // Selected Curriculum Level (1–17)
  const [activeLevel, setActiveLevel] = useState<number>(() => {
    if (selectedLevel && selectedLevel >= 1 && selectedLevel <= 24) return selectedLevel;
    const prof = loadAthleteProfile(user);
    return mapSkillToRecommendedLevel(prof.skillLevel, prof.primarySkill);
  });

  useEffect(() => {
    if (selectedLevel && selectedLevel >= 1 && selectedLevel <= 24) {
      setActiveLevel(selectedLevel);
      setViewState('list');
      setActiveExerciseIdx(0);
      setActiveSetIdx(0);
    }
  }, [selectedLevel]);

  // Kebab Menu & Modals State
  const [showKebabMenu, setShowKebabMenu] = useState(false);
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDaysModal, setShowDaysModal] = useState(false);
  const [workoutDays, setWorkoutDays] = useState<string[]>(() => {
    if (typeof window === 'undefined') return ['Mon', 'Wed', 'Fri', 'Sat'];
    try {
      const raw = localStorage.getItem('kai_workout_days_v1');
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : ['Mon', 'Wed', 'Fri', 'Sat'];
    } catch {
      return ['Mon', 'Wed', 'Fri', 'Sat'];
    }
  });
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [userEquipment, setUserEquipment] = useState<string[]>(() => {
    const prof = loadAthleteProfile(user);
    return prof.equipment;
  });

  // Injury Pre-Check State (#35)
  const [showInjuryModal, setShowInjuryModal] = useState(false);
  const [injuriesVerified, setInjuriesVerified] = useState(false);
  const [userInjuries, setUserInjuries] = useState<string[]>(['No Injuries']);

  // Build Personalized Level Session (Stretches First + Level Workout Stack)
  const activeInjuriesFilter = useMemo(
    () => userInjuries.filter((i) => !i.toLowerCase().includes('no injur')),
    [userInjuries]
  );

  const athleteProfile = useMemo(() => {
    const base = loadAthleteProfile(user, activeInjuriesFilter);
    return {
      ...base,
      equipment: userEquipment.length > 0 ? userEquipment : ['Floor / Zero Equipment'],
      injuries: activeInjuriesFilter.length > 0 ? activeInjuriesFilter : base.injuries,
    };
  }, [user, profileVersion, userEquipment, activeInjuriesFilter]);

  const personalizedSession = useMemo(
    () => buildPersonalizedLevelWorkout(activeLevel, athleteProfile),
    [activeLevel, athleteProfile]
  );

  const buildExercisesFromSession = (session: ReturnType<typeof buildPersonalizedLevelWorkout>): Exercise[] => {
    return session.exercises.map((pex) => {
      const ref = INITIAL_EXERCISES.find((e) => e.id === pex.id) || INITIAL_EXERCISES[0];
      return {
        id: pex.id,
        name: pex.name,
        tag: `${pex.tag} • ${pex.whyTailored}`,
        muscles: pex.muscles,
        img: pex.img,
        animClass: ref.animClass,
        loopGif: ref.loopGif,
        videoUrl: pex.videoUrl,
        isIsometric: Boolean(pex.isIsometric),
        sets: pex.sets,
        instruction: pex.instruction,
        alternatives: ref.alternatives,
        muscleTargets: ref.muscleTargets,
      };
    });
  };

  // Exercises list state dynamically generated from the Level + User Biometrics
  const [exercises, setExercises] = useState<Exercise[]>(() =>
    buildExercisesFromSession(personalizedSession)
  );

  useEffect(() => {
    setExercises(buildExercisesFromSession(personalizedSession));
    setActiveExerciseIdx(0);
    setActiveSetIdx(0);
    setCompletedStretchIds([]);
  }, [personalizedSession]);

  // Targeted Muscle Stretch State (Phase 1 Warm-Up)
  const [completedStretchIds, setCompletedStretchIds] = useState<string[]>([]);
  const [activeStretchIdx, setActiveStretchIdx] = useState<number | null>(() =>
    autoStartMode === 'warmup' ? 0 : null
  );
  const [stretchTimerSec, setStretchTimerSec] = useState(() =>
    autoStartMode === 'warmup'
      ? personalizedSession.stretches[0]?.personalizedSeconds || 30
      : 30
  );
  const [isStretchRunning, setIsStretchRunning] = useState(false);
  const [flowToWorkoutAfterWarmup, setFlowToWorkoutAfterWarmup] = useState(
    () => autoStartMode === 'warmup'
  );

  useEffect(() => {
    let interval: any = null;
    if (activeStretchIdx !== null && isStretchRunning && stretchTimerSec > 0) {
      interval = setInterval(() => {
        setStretchTimerSec((prev) => {
          const next = prev - 1;
          if (next >= 1 && next <= 3) audioEngine.playCountdownTick(false);
          if (next === 0) audioEngine.playCountdownTick(true);
          return next;
        });
      }, 1000);
    } else if (activeStretchIdx !== null && isStretchRunning && stretchTimerSec === 0) {
      setIsStretchRunning(false);
      audioEngine.playChime(1046.5);
      const currentStretch = personalizedSession.stretches[activeStretchIdx];
      if (currentStretch) {
        setCompletedStretchIds((prev) =>
          prev.includes(currentStretch.id) ? prev : [...prev, currentStretch.id]
        );
      }
      if (activeStretchIdx < personalizedSession.stretches.length - 1) {
        const nextIdx = activeStretchIdx + 1;
        setActiveStretchIdx(nextIdx);
        setStretchTimerSec(personalizedSession.stretches[nextIdx].personalizedSeconds);
        setIsStretchRunning(false);
      } else {
        setActiveStretchIdx(null);
        if (flowToWorkoutAfterWarmup) {
          setFlowToWorkoutAfterWarmup(false);
          setActiveExerciseIdx(0);
          setActiveSetIdx(0);
          setTimerSeconds(45);
          setIsRestingInterval(false);
          setIsTimerRunning(false);
          setViewState('player');
        }
      }
    }
    return () => clearInterval(interval);
  }, [activeStretchIdx, isStretchRunning, stretchTimerSec, personalizedSession.stretches, flowToWorkoutAfterWarmup]);

  const handleStartStretchPlayer = (idx: number) => {
    const st = personalizedSession.stretches[idx];
    if (!st) return;
    setActiveStretchIdx(idx);
    setStretchTimerSec(st.personalizedSeconds);
    setIsStretchRunning(false);
    audioEngine.playTone(500, 0.1, 'sine');
  };

  const handleToggleStretchDone = (stretchId: string) => {
    audioEngine.playTone(460, 0.08, 'sine');
    setCompletedStretchIds((prev) =>
      prev.includes(stretchId) ? prev.filter((id) => id !== stretchId) : [...prev, stretchId]
    );
  };

  // Exercise Detail & Sets Edit State (#36)
  const [isEditingSets, setIsEditingSets] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>('instructions');

  // Exercise Swap Sheet State (#32–#34)
  const [swappingExercise, setSwappingExercise] = useState<Exercise | null>(null);

  // Rest Timer State (#37, #38)
  const [showRestModal, setShowRestModal] = useState(false);
  const [restDuration, setRestDuration] = useState(45);

  // Countdown Player Timer State (#39, #40)
  const [timerSeconds, setTimerSeconds] = useState(45);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isRestingInterval, setIsRestingInterval] = useState(false);

  // 6-Step Coach-Mark Tour State (#12–#15)
  const [coachMarkStep, setCoachMarkStep] = useState<number | null>(null);

  const currentExercise = exercises[activeExerciseIdx] || exercises[0];
  const nextExercise = exercises[activeExerciseIdx + 1] || null;

  const completedSetsCount = exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );
  const totalSetsCount = exercises.reduce((acc, ex) => acc + ex.sets.length, 0);

  // Countdown Player Timer Logic (#39)
  useEffect(() => {
    let interval: any = null;
    if (viewState === 'player' && isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          const nextSec = prev - 1;
          // Audio beeps for last 3 seconds
          if (nextSec >= 1 && nextSec <= 3) {
            audioEngine.playCountdownTick(false);
          } else if (nextSec === 0) {
            audioEngine.playCountdownTick(true);
            if (typeof navigator !== 'undefined' && navigator.vibrate) {
              navigator.vibrate([150, 80, 150]);
            }
          }
          return nextSec;
        });
      }, 1000);
    } else if (viewState === 'player' && timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      audioEngine.playChime(1046.5);

      if (!isRestingInterval) {
        // Active hold completed! Check off set
        setExercises((prev) =>
          prev.map((ex, i) => {
            if (i !== activeExerciseIdx) return ex;
            const updatedSets = [...ex.sets];
            if (updatedSets[activeSetIdx]) {
              updatedSets[activeSetIdx].completed = true;
            }
            return { ...ex, sets: updatedSets };
          })
        );
        // Switch to rest countdown
        setIsRestingInterval(true);
        setTimerSeconds(restDuration);
        setIsTimerRunning(true);
      } else {
        // Rest interval finished! Move to next set or next exercise
        setIsRestingInterval(false);
        if (activeSetIdx < currentExercise.sets.length - 1) {
          setActiveSetIdx((prev) => prev + 1);
          setTimerSeconds(45);
        } else if (activeExerciseIdx < exercises.length - 1) {
          setActiveExerciseIdx((prev) => prev + 1);
          setActiveSetIdx(0);
          setTimerSeconds(45);
        } else {
          // Workout finished!
          setViewState('list');
          if (onWorkoutComplete) onWorkoutComplete();
        }
      }
    }
    return () => clearInterval(interval);
  }, [viewState, isTimerRunning, timerSeconds, isRestingInterval, activeSetIdx, activeExerciseIdx, currentExercise, exercises, restDuration, onWorkoutComplete]);

  // Adjust Sets Reps / Weight (#36)
  const handleUpdateReps = (delta: number) => {
    setExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== activeExerciseIdx) return ex;
        const newSets = ex.sets.map((s, sIdx) =>
          sIdx === activeSetIdx ? { ...s, reps: Math.max(1, s.reps + delta) } : s
        );
        return { ...ex, sets: newSets };
      })
    );
  };

  const handleUpdateWeight = (delta: number) => {
    setExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== activeExerciseIdx) return ex;
        const newSets = ex.sets.map((s, sIdx) =>
          sIdx === activeSetIdx ? { ...s, weight: Math.max(0, s.weight + delta) } : s
        );
        return { ...ex, sets: newSets };
      })
    );
  };

  // Launch Exercise Detail (#36)
  const handleOpenDetail = (idx: number) => {
    setActiveExerciseIdx(idx);
    setActiveSetIdx(0);
    if (!injuriesVerified) {
      setShowInjuryModal(true); // Gate with Injury Pre-Check (#35)
    } else {
      setViewState('detail');
    }
  };

  const isLevelLocked = !isLevelUnlocked(activeLevel, Boolean(user.is_pro));

  // Launch Countdown Player (#39, #40) - waits for user to click Start
  const handleLaunchPlayer = (exerciseIdx?: number) => {
    if (isLevelLocked) {
      onOpenUpgradeModal?.();
      return;
    }
    const targetIdx = typeof exerciseIdx === 'number' ? exerciseIdx : activeExerciseIdx;
    if (typeof exerciseIdx === 'number') {
      setActiveExerciseIdx(exerciseIdx);
      setActiveSetIdx(0);
    }
    setTimerSeconds(exercises[targetIdx]?.sets[0]?.reps || 45);
    setIsRestingInterval(false);
    setIsTimerRunning(false);
    setViewState('player');
    audioEngine.playTone(520, 0.12, 'sine');
  };

  // Toggle single set completion
  const handleToggleSet = (exerciseId: string, setNumber: number) => {
    audioEngine.playTone(440, 0.08, 'sine');
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) =>
            s.set === setNumber ? { ...s, completed: !s.completed } : s
          ),
        };
      })
    );
  };

  // Swap exercise action (#32–#34)
  const handleSwapExercise = (alt: ExerciseAlternative) => {
    if (!swappingExercise) return;
    audioEngine.playChime();
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== swappingExercise.id) return ex;
        return {
          ...ex,
          id: alt.id,
          name: alt.name,
          tag: alt.tag,
          muscles: alt.muscles,
        };
      })
    );
    setSwappingExercise(null);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const timerMax = isRestingInterval ? restDuration : 45;
  const timerPercent = Math.min(100, Math.round(((timerMax - timerSeconds) / timerMax) * 100));

  // =========================================================================
  // VIEW STATE: PLAYER (#39, #40) - FULL-SCREEN DEDICATED WORKOUT PAGE
  // =========================================================================
  if (viewState === 'player') {
    const overallProgressPct = totalSetsCount > 0
      ? Math.min(100, Math.round((completedSetsCount / totalSetsCount) * 100))
      : 0;
    const currentTargetReps = currentExercise.sets[activeSetIdx]?.reps || 12;

    const handleCompleteSetNow = () => {
      setIsTimerRunning(false);
      audioEngine.playChime(1046.5);
      setExercises((prev) =>
        prev.map((ex, i) => {
          if (i !== activeExerciseIdx) return ex;
          const updatedSets = ex.sets.map((s, sIdx) =>
            sIdx === activeSetIdx ? { ...s, completed: true } : s
          );
          return { ...ex, sets: updatedSets };
        })
      );

      // If more sets or exercises remain, enter Rest; otherwise finish workout!
      const hasMoreSetsInExercise = activeSetIdx < currentExercise.sets.length - 1;
      const hasMoreExercises = activeExerciseIdx < exercises.length - 1;
      if (hasMoreSetsInExercise || hasMoreExercises) {
        setIsRestingInterval(true);
        setTimerSeconds(restDuration);
        setIsTimerRunning(true);
      } else {
        setViewState('list');
        if (onWorkoutComplete) onWorkoutComplete();
      }
    };

    const handleSkipRestNow = () => {
      setIsRestingInterval(false);
      setIsTimerRunning(false);
      if (activeSetIdx < currentExercise.sets.length - 1) {
        const nextSetIdx = activeSetIdx + 1;
        setActiveSetIdx(nextSetIdx);
        setTimerSeconds(currentExercise.sets[nextSetIdx]?.reps || 45);
      } else if (activeExerciseIdx < exercises.length - 1) {
        const nextExIdx = activeExerciseIdx + 1;
        const nextEx = exercises[nextExIdx];
        setActiveExerciseIdx(nextExIdx);
        setActiveSetIdx(0);
        setTimerSeconds(nextEx?.sets[0]?.reps || 45);
      } else {
        setViewState('list');
        if (onWorkoutComplete) onWorkoutComplete();
      }
    };

    return (
      <div className="fixed inset-0 z-[100] bg-white text-[#111111] font-sans select-none overflow-y-auto">
        <div className="min-h-full w-full max-w-md mx-auto flex flex-col justify-between px-4 sm:px-6 pt-4 pb-8">

          {/* 1. CLEAN FULL-SCREEN TOP BAR WITH PROGRESS */}
          <div>
            <div className="flex items-center justify-between gap-3 pb-3">
              <button
                type="button"
                onClick={() => {
                  setIsTimerRunning(false);
                  if (autoStartMode === 'warmup') {
                    onBack();
                  } else {
                    setViewState('list');
                  }
                }}
                aria-label="Exit workout"
                className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex-1 text-center min-w-0">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
                  Exercise {activeExerciseIdx + 1}/{exercises.length} • Set {activeSetIdx + 1}/{currentExercise.sets.length}
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
                    style={{ width: `${overallProgressPct}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowRestModal(true)}
                aria-label="Rest timer settings"
                className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer shrink-0"
              >
                <Clock className="w-5 h-5" />
              </button>
            </div>

            {/* Exercise Title (Clean, matching Warm-Up header; cue sits in bottom card) */}
            <div className="text-center mt-1 mb-2">
              <h2 className="text-xl font-black tracking-tight text-[#111111] leading-tight">
                {currentExercise.name}
              </h2>
            </div>

            {/* 2. EXERCISE VIDEO / 3D VISUAL STAGE (Big, clean, gap-free white canvas) */}
            {hasTalkToFitModel(currentExercise.id) ? (
              <div className="w-full relative">
                <TalkToFitPlayer3D
                  key={currentExercise.id}
                  kaiId={currentExercise.id}
                  heightClass="h-72 sm:h-80"
                />
              </div>
            ) : (
              <div className="w-full h-72 sm:h-80 bg-white rounded-[24px] flex items-center justify-center relative overflow-hidden">
                {currentExercise.videoUrl ? (
                  <video
                    key={currentExercise.id}
                    src={currentExercise.videoUrl}
                    poster={currentExercise.img}
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain mix-blend-multiply brightness-[1.06] contrast-[1.04]"
                    ref={(el) => {
                      if (el) {
                        if (isTimerRunning && !isRestingInterval) {
                          el.play().catch(() => {});
                        } else {
                          el.pause();
                        }
                      }
                    }}
                  />
                ) : (
                  <TalkToFitPoseThumb
                    kaiId={currentExercise.id}
                    alt={currentExercise.name}
                    className="w-full h-full object-contain transition-all"
                  />
                )}

                <div className="absolute bottom-2 right-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#111111]/85 text-white text-[10px] font-bold">
                  <span className={`w-1.5 h-1.5 rounded-full ${isRestingInterval ? 'bg-blue-400 animate-pulse' : isTimerRunning ? 'bg-[#22C55E] animate-ping' : 'bg-amber-400'}`} />
                  <span>{isRestingInterval ? 'RESTING' : isTimerRunning ? 'ACTIVE SET' : 'READY'}</span>
                </div>
              </div>
            )}
          </div>

          {/* 3. UNIFIED WARM-UP-STYLE BOTTOM CARD (Rest / Timed Hold / Reps + 1-Line Cue) */}
          <div className="pt-3 pb-3">
            {isRestingInterval ? (
              <div className="w-full bg-blue-50/70 border border-blue-200 rounded-[24px] p-4 space-y-3 text-center">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#2563EB]">
                    Rest Time
                  </span>
                  <span className="text-5xl font-black font-mono tabular-nums tracking-tight text-[#111111] mt-0.5">
                    {formatTimer(timerSeconds)}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-blue-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-all duration-700"
                    style={{ width: `${Math.max(0, Math.min(100, timerPercent))}%` }}
                  />
                </div>
                <div className="flex items-center justify-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setTimerSeconds((prev) => Math.max(5, prev - 10))}
                    className="px-3.5 py-1 rounded-full bg-white border border-blue-200 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    -10s
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimerSeconds((prev) => prev + 10)}
                    className="px-3.5 py-1 rounded-full bg-white border border-blue-200 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    +10s
                  </button>
                </div>
              </div>
            ) : currentExercise.isIsometric ? (
              <div className="w-full bg-slate-50 border border-slate-200 rounded-[24px] p-4 space-y-3 text-center">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                    {isTimerRunning
                      ? 'Active Hold'
                      : timerSeconds < (currentTargetReps || 45)
                      ? 'Paused'
                      : 'Ready to Hold'}
                  </span>
                  <span
                    className={`text-5xl font-black font-mono tabular-nums tracking-tight mt-0.5 transition-colors ${
                      isTimerRunning ? 'text-[#16A34A]' : 'text-[#111111]'
                    }`}
                  >
                    {timerSeconds}s
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isTimerRunning ? 'bg-[#16A34A]' : 'bg-[#111111]'
                    }`}
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, Math.round((timerSeconds / Math.max(1, currentTargetReps || 45)) * 100))
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-xs font-medium text-slate-600 leading-snug line-clamp-2">
                  {currentExercise.instruction}
                </p>
              </div>
            ) : (
              <div className="w-full bg-slate-50 border border-slate-200 rounded-[24px] p-4 space-y-2.5 text-center">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                    Target For This Set
                  </span>
                  <div className="text-5xl font-black tracking-tight text-[#111111] mt-0.5">
                    {currentTargetReps} <span className="text-xl font-bold text-slate-400">REPS</span>
                  </div>
                </div>
                <p className="text-xs font-medium text-slate-600 leading-snug line-clamp-2">
                  {currentExercise.instruction}
                </p>
              </div>
            )}
          </div>

          {/* 4. SIMPLE PRIMARY CONTROLS */}
          <div className="space-y-3">
            {isRestingInterval ? (
              <button
                type="button"
                onClick={handleSkipRestNow}
                className="w-full h-14 rounded-2xl bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
              >
                <span>Skip Rest & Start Next Set</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : !currentExercise.isIsometric ? (
              <button
                type="button"
                onClick={handleCompleteSetNow}
                className="w-full h-14 rounded-2xl bg-[#16A34A] hover:bg-green-700 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>Complete Set</span>
              </button>
            ) : !isTimerRunning ? (
              <button
                type="button"
                onClick={() => {
                  setIsTimerRunning(true);
                  audioEngine.playTone(520, 0.12, 'sine');
                }}
                className="w-full h-14 rounded-2xl bg-[#111111] hover:bg-black text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>{timerSeconds < (currentTargetReps || 45) ? 'Continue' : 'Start'}</span>
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsTimerRunning(false)}
                  aria-label="Pause"
                  className="w-16 h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Pause className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleCompleteSetNow}
                  className="flex-1 h-14 rounded-2xl bg-[#16A34A] hover:bg-green-700 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
                >
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>Complete Set</span>
                </button>
              </div>
            )}

            {nextExercise && (
              <button
                type="button"
                onClick={() => {
                  setIsRestingInterval(false);
                  setActiveExerciseIdx(activeExerciseIdx + 1);
                  setActiveSetIdx(0);
                  setTimerSeconds(exercises[activeExerciseIdx + 1]?.sets[0]?.reps || 45);
                }}
                className="w-full p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-left cursor-pointer hover:border-slate-300"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Up Next
                  </div>
                  <div className="text-xs font-bold text-[#111111] truncate">
                    {nextExercise.name} ({nextExercise.sets.length} × {nextExercise.sets[0]?.reps || 10})
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            )}
          </div>

        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW STATE: DETAIL (#36, #37, #38) - SEGMENTED VIDEO VS MUSCLE & ACCORDIONS
  // =========================================================================
  if (viewState === 'detail') {
    return (
      <div className="min-h-screen w-full bg-white text-[#111111] max-w-[430px] mx-auto font-sans select-none flex flex-col justify-between p-4 sm:p-6 pb-28 animate-in fade-in">
        
        <div>
          {/* Top Bar (#36) */}
          <div className="flex items-center justify-between pt-1 pb-3">
            <button
              type="button"
              onClick={() => setViewState('list')}
              className="w-10 h-10 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="text-center">
              <h2 className="text-[18px] font-semibold text-[#111111] truncate max-w-[220px]">
                {currentExercise.name}
              </h2>
              <span className="text-xs font-semibold text-[#2563EB] block">
                {currentExercise.tag || 'Home Workout'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* ⓘ Square Button (#36) */}
              <button
                type="button"
                onClick={() => setOpenAccordion((prev) => (prev ? null : 'instructions'))}
                className="w-10 h-10 rounded-xl bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black cursor-pointer shadow-xs"
              >
                <Info className="w-5 h-5 text-slate-600" />
              </button>

              {/* Clock Rest Button */}
              <button
                type="button"
                onClick={() => setShowRestModal(true)}
                className="w-10 h-10 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black cursor-pointer shadow-xs"
              >
                <Clock className="w-5 h-5 text-slate-600" />
              </button>
            </div>
          </div>

          {/* Active Injury Protection Alert (#35, #36) */}
          {userInjuries.length > 0 && !userInjuries.includes('No Injuries') && (
            <div className="p-3 mb-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold flex items-center gap-2 animate-in fade-in">
              <Flame className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Tendon-Safe Guard: Volume adapted for {userInjuries.join(', ')}.</span>
            </div>
          )}

          {/* Target Muscle Tiles Row (#36) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none mb-2">
            {currentExercise.muscleTargets.map((m) => (
              <div
                key={m.name}
                className="py-2 px-3 rounded-[16px] bg-white border border-[#E5E5E5] shrink-0 flex items-center gap-1.5 shadow-2xs"
              >
                <span className="text-base">{m.icon}</span>
                <span className="text-[12px] font-semibold text-[#111111] whitespace-nowrap">
                  {m.name.split(' ')[0]}
                </span>
              </div>
            ))}
          </div>

          {/* Visual Container: Interactive 360° 3D Model vs KAI Anime Loop (#36) */}
          {detailTab === 'video' ? (
            hasTalkToFitModel(currentExercise.id) ? (
              <div className="w-full mb-3">
                <TalkToFitPlayer3D
                  key={currentExercise.id}
                  kaiId={currentExercise.id}
                  heightClass="h-72 sm:h-80"
                />
              </div>
            ) : (
              <div className="w-full h-56 bg-white border border-[#E5E5E5] rounded-[24px] flex flex-col items-center justify-center p-2 mb-3 shadow-xs relative overflow-hidden group">
                <div className="relative flex items-center justify-center w-full h-44">
                  {currentExercise.videoUrl ? (
                    <video
                      key={currentExercise.id}
                      src={currentExercise.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-contain mix-blend-multiply brightness-[1.06] contrast-[1.04]"
                    />
                  ) : (
                    <TalkToFitPoseThumb
                      kaiId={currentExercise.id}
                      alt={currentExercise.name}
                      className="w-full h-full object-contain transition-all"
                    />
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-[11px] font-semibold text-slate-600">
                    Biomechanical Form Loop & Keyframe Simulation
                  </span>
                </div>
                <div className="absolute top-2.5 right-3 px-2 py-0.5 rounded-full bg-[#111111]/80 backdrop-blur-xs text-white text-[9px] font-bold tracking-wider">
                  {currentExercise.videoUrl ? 'HD VIDEO LOOP' : 'LIVE ANIMATION'}
                </div>
              </div>
            )
          ) : (
            /* Muscle Breakdown View (#36) */
            <div className="w-full p-4 bg-white border border-[#E5E5E5] rounded-[24px] mb-3 shadow-xs space-y-2.5">
              <span className="text-[12px] font-bold text-slate-800 uppercase tracking-wider block mb-1">
                Target Muscle Activation
              </span>
              {currentExercise.muscleTargets.map((m) => (
                <div key={m.name}>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <span className="flex items-center gap-1.5">
                      <span>{m.icon}</span>
                      <span>{m.name}</span>
                    </span>
                    <span className="text-[#2563EB] font-bold">{m.pct}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#2563EB] h-full rounded-full transition-all duration-700"
                      style={{ width: `${m.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Segmented Toggle: [ Video | Muscle ] (#36) */}
          <div className="p-1 rounded-2xl bg-[#E5E5E5] flex items-center mb-4">
            <button
              type="button"
              onClick={() => setDetailTab('video')}
              className={`flex-1 py-2 rounded-xl text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                detailTab === 'video'
                  ? 'bg-[#111111] text-white shadow-xs'
                  : 'text-[#9A9A9A] hover:text-black'
              }`}
            >
              <Video className="w-4 h-4" />
              <span>Video</span>
            </button>
            <button
              type="button"
              onClick={() => setDetailTab('muscle')}
              className={`flex-1 py-2 rounded-xl text-[13px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                detailTab === 'muscle'
                  ? 'bg-[#111111] text-white shadow-xs'
                  : 'text-[#9A9A9A] hover:text-black'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Muscle</span>
            </button>
          </div>

          {/* Sets Section (#36): Title "Sets" + Gray "Edit" Pill */}
          <div className="p-4 rounded-[24px] bg-white border border-[#E5E5E5] shadow-xs mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[16px] font-bold text-[#111111]">
                Sets
              </h3>
              <button
                type="button"
                onClick={() => setIsEditingSets(!isEditingSets)}
                className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-600 transition-all cursor-pointer"
              >
                {isEditingSets ? 'Done' : 'Edit'}
              </button>
            </div>

            {/* Set Rows (#36) */}
            <div className="space-y-2">
              {currentExercise.sets.map((s, idx) => (
                <div
                  key={s.set}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                    s.completed
                      ? 'border-emerald-300 bg-emerald-50/60'
                      : idx === activeSetIdx
                      ? 'border-[#2563EB] bg-blue-50/30'
                      : 'border-[#E5E5E5] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Blue Numbered Circle (#36) */}
                    <div className="w-7 h-7 rounded-full bg-[#2563EB] text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {s.set}
                    </div>

                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-[14px] font-bold text-[#111111]">
                          {s.reps} Reps
                        </span>
                        <span className="text-[13px] font-medium text-[#9A9A9A]">
                          {s.weight} KG
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Action: Edit Steppers or Completion Check */}
                  {isEditingSets ? (
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateReps(-1)}
                          className="w-6 h-6 rounded bg-white flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer text-xs font-bold"
                          title="Decrease reps"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold px-1.5">{s.reps}x</span>
                        <button
                          type="button"
                          onClick={() => handleUpdateReps(1)}
                          className="w-6 h-6 rounded bg-white flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer text-xs font-bold"
                          title="Increase reps"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateWeight(-1)}
                          className="w-6 h-6 rounded bg-white flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer text-xs font-bold"
                          title="Decrease weight"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold px-1">{s.weight}k</span>
                        <button
                          type="button"
                          onClick={() => handleUpdateWeight(1)}
                          className="w-6 h-6 rounded bg-white flex items-center justify-center text-slate-700 hover:bg-slate-200 cursor-pointer text-xs font-bold"
                          title="Increase weight"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleToggleSet(currentExercise.id, s.set)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        s.completed ? 'bg-emerald-500 text-white' : 'border border-[#E5E5E5] hover:border-slate-400'
                      }`}
                    >
                      {s.completed && <Check className="w-4 h-4 stroke-[3]" />}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* "How to perform" Accordions (#37) */}
          <div className="mb-4 space-y-2">
            <h3 className="text-[16px] font-bold text-[#111111] mb-2 px-1">
              How to perform
            </h3>

            {/* Accordion 1: Instructions */}
            <div className="rounded-2xl bg-white border border-[#E5E5E5] overflow-hidden shadow-2xs">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === 'instructions' ? null : 'instructions')}
                className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
              >
                <span className="text-[14px] font-semibold text-[#111111]">
                  {currentExercise.name} Instructions
                </span>
                {openAccordion === 'instructions' ? (
                  <ChevronUp className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                )}
              </button>
              {openAccordion === 'instructions' && (
                <div className="px-4 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {currentExercise.instruction}
                </div>
              )}
            </div>

            {/* Accordion 2: Set-Up */}
            <div className="rounded-2xl bg-white border border-[#E5E5E5] overflow-hidden shadow-2xs">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === 'setup' ? null : 'setup')}
                className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
              >
                <span className="text-[14px] font-semibold text-[#111111]">
                  Set-Up & Alignment
                </span>
                {openAccordion === 'setup' ? (
                  <ChevronUp className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                )}
              </button>
              {openAccordion === 'setup' && (
                <div className="px-4 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  Align wrists directly below shoulders. Depress your scapulae, lock glutes and quads, and maintain a hollow body throughout the movement.
                </div>
              )}
            </div>

            {/* Accordion 3: Execution & Form Cues */}
            <div className="rounded-2xl bg-white border border-[#E5E5E5] overflow-hidden shadow-2xs">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === 'cues' ? null : 'cues')}
                className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
              >
                <span className="text-[14px] font-semibold text-[#111111]">
                  Execution & Form Cues
                </span>
                {openAccordion === 'cues' ? (
                  <ChevronUp className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                )}
              </button>
              {openAccordion === 'cues' && (
                <div className="px-4 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  Inhale during the 3-second descent. Drive your elbows back at a 45-degree angle. Exhale forcefully as you press upward to lockout.
                </div>
              )}
            </div>

            {/* Accordion 4: Common Mistakes */}
            <div className="rounded-2xl bg-white border border-[#E5E5E5] overflow-hidden shadow-2xs">
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === 'mistakes' ? null : 'mistakes')}
                className="w-full p-4 flex items-center justify-between text-left cursor-pointer"
              >
                <span className="text-[14px] font-semibold text-[#111111]">
                  Common Mistakes to Avoid
                </span>
                {openAccordion === 'mistakes' ? (
                  <ChevronUp className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                )}
              </button>
              {openAccordion === 'mistakes' && (
                <div className="px-4 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  Avoid flaring elbows perpendicular to the torso (protects rotator cuff). Never allow lower back to sag—keep abs clamped tight.
                </div>
              )}
            </div>

            {/* Soft Red Info Banner (#37) */}
            <div className="p-3.5 rounded-2xl bg-red-50/80 border border-red-200 text-red-900 text-xs font-medium flex items-center gap-2.5">
              <Info className="w-4 h-4 text-[#ED1C24] shrink-0" />
              <span>Training weight. You can adjust it to match your current level</span>
            </div>
          </div>
        </div>

        {/* Footer Nav (#36): Previous · N of M · Next & Two Action Buttons */}
        <div className="space-y-3 pt-2">
          {/* Navigation between exercises in Blue (#36) */}
          <div className="flex items-center justify-between text-xs font-semibold text-[#2563EB] px-2">
            <button
              type="button"
              disabled={activeExerciseIdx === 0}
              onClick={() => setActiveExerciseIdx((prev) => Math.max(0, prev - 1))}
              className="flex items-center gap-1 disabled:opacity-30 hover:underline cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous Exercise</span>
            </button>

            <span className="text-slate-600 font-bold">
              {activeExerciseIdx + 1} of {exercises.length}
            </span>

            <button
              type="button"
              disabled={activeExerciseIdx === exercises.length - 1}
              onClick={() => setActiveExerciseIdx((prev) => Math.min(exercises.length - 1, prev + 1))}
              className="flex items-center gap-1 disabled:opacity-30 hover:underline cursor-pointer"
            >
              <span>Next Exercise</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Two Buttons: Complete (Black) and Start Exercise (Blue) */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                handleToggleSet(currentExercise.id, currentExercise.sets[activeSetIdx]?.set || 1);
              }}
              className="h-14 rounded-[20px] bg-[#111111] hover:bg-black text-white font-semibold text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Complete</span>
            </button>

            {/* Start Exercise -> Opens Countdown Player (#39) */}
            <button
              type="button"
              onClick={() => handleLaunchPlayer()}
              className="h-14 rounded-[20px] bg-[#2563EB] hover:bg-blue-700 active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Exercise</span>
            </button>
          </div>
        </div>

      </div>
    );
  }

  // =========================================================================
  // VIEW STATE: LIST (TIMELINE)
  // =========================================================================
  return (
    <div className="min-h-screen w-full bg-white text-[#111111] max-w-[430px] mx-auto font-sans select-none pb-28 relative">
      
      {/* ---------------------------------------------------- */}
      {/* 1. APP BAR (#12)                                     */}
      {/* ---------------------------------------------------- */}
      <header className="px-4 pt-3 pb-3 flex items-center justify-between sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black shadow-xs cursor-pointer"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[16px] font-bold text-[#111111] truncate">
              Level {activeLevel}: {personalizedSession.blueprint.shortTitle}
            </h1>
            <span className="text-[10px] font-semibold text-[#6C5CE7] block truncate">
              Tailored for {athleteProfile.name} • {athleteProfile.weight}kg
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 relative">
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded-full p-0.5">
            <button
              type="button"
              onClick={() => {
                setPreferred3DSex('male');
                setBodySex('male');
              }}
              aria-label="Switch 3D model to male"
              className={`px-2 py-1 rounded-full text-[10px] font-extrabold transition-all cursor-pointer ${
                bodySex === 'male' ? 'bg-[#111111] text-white' : 'text-slate-500 hover:text-black'
              }`}
            >
              ♂
            </button>
            <button
              type="button"
              onClick={() => {
                setPreferred3DSex('female');
                setBodySex('female');
              }}
              aria-label="Switch 3D model to female"
              className={`px-2 py-1 rounded-full text-[10px] font-extrabold transition-all cursor-pointer ${
                bodySex === 'female' ? 'bg-[#ED1C24] text-white' : 'text-slate-500 hover:text-black'
              }`}
            >
              ♀
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowEquipmentModal(true)}
            className="px-2.5 h-9 rounded-full bg-white border border-[#E5E5E5] flex items-center gap-1 text-slate-700 hover:text-black shadow-xs cursor-pointer text-[11px] font-bold"
            aria-label="Edit equipment"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Gear ({userEquipment.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSearchBar((prev) => !prev)}
            className={`w-9 h-9 rounded-full border flex items-center justify-center shadow-xs cursor-pointer ${
              showSearchBar
                ? 'bg-[#111111] border-[#111111] text-white'
                : 'bg-white border-[#E5E5E5] text-slate-700 hover:text-black'
            }`}
            aria-label="Search exercises"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Kebab Menu Button (⋮) (#12) */}
          <button
            type="button"
            onClick={() => {
              setShowKebabMenu(!showKebabMenu);
              audioEngine.playTone(320, 0.08, 'sine');
            }}
            className="w-9 h-9 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black shadow-xs cursor-pointer"
            aria-label="More options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {/* KEBAB MENU OVERFLOW POPOVER (#12) */}
          {showKebabMenu && (
            <div className="absolute right-0 top-11 w-56 bg-white rounded-[20px] p-2 shadow-2xl border border-slate-200 z-50 animate-in fade-in zoom-in-95 duration-150">
              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  setShowDaysModal(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <Calendar className="w-4 h-4 text-slate-500" />
                <span>Edit Workout Days</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  setShowEquipmentModal(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <Settings className="w-4 h-4 text-slate-500" />
                <span>Edit Workout Preferences</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  setShowGoalModal(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <Target className="w-4 h-4 text-slate-500" />
                <span>Workout Goal</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  setShowHistoryModal(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <History className="w-4 h-4 text-slate-500" />
                <span>History</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  setCoachMarkStep(1); // Start Coach-Mark Tour!
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <BookOpen className="w-4 h-4 text-purple-600" />
                <span>User Guide (Tour)</span>
              </button>

              <div className="h-px bg-slate-100 my-1" />

              <button
                type="button"
                onClick={() => {
                  setShowKebabMenu(false);
                  setShowLanguageModal(true);
                }}
                className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer text-left"
              >
                <Globe className="w-4 h-4 text-[#ED1C24]" />
                <span>Change Language</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* 2. CLEAN UNIFIED WORKOUT PLAN (WARM-UP + STRENGTH + SKILL) */}
      <div className="px-4 space-y-3 pt-4">
        {/* Primary Full-Screen Workout Launcher (Warm-Up -> Strength & Skill) */}
        {isLevelLocked ? (
          <button
            type="button"
            onClick={() => onOpenUpgradeModal?.()}
            className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-[#111111] to-[#222222] hover:from-black hover:to-black text-amber-300 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all border border-amber-400/30"
          >
            <Lock className="w-4 h-4 shrink-0" />
            <span>Unlock Level {activeLevel} with KAI Pro</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setFlowToWorkoutAfterWarmup(true);
              handleStartStretchPlayer(0);
            }}
            className="w-full py-4 px-5 rounded-2xl bg-[#111111] hover:bg-black text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Start Workout ({personalizedSession.stretches.length} Warm-Up + {exercises.length} Exercises)</span>
          </button>
        )}

        {/* Unified Plan List */}
        <div className="space-y-2.5 pt-1">
          {/* Warm-Up Mobility Items */}
          {personalizedSession.stretches.map((st, sIdx) => {
            const isStDone = completedStretchIds.includes(st.id);
            return (
              <div
                key={st.id}
                onClick={() => handleStartStretchPlayer(sIdx)}
                className={`p-3.5 rounded-[20px] border shadow-xs transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isStDone
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-700/60'
                    : 'bg-white dark:bg-[#1E293B] border-[#E5E5E5] dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-500'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-slate-900 border border-rose-200/80 dark:border-rose-500/30 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                    <TalkToFitPoseThumb
                      kaiId={st.id}
                      alt={st.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-[14px] text-[#111111] dark:text-white leading-snug truncate">
                      {st.name}
                    </h3>
                    <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mt-0.5">
                      Warm-Up • {st.sets} × {st.personalizedSeconds}s
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStartStretchPlayer(sIdx);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-rose-600 dark:hover:bg-rose-500 text-[#111111] dark:text-white text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                >
                  <Play className="w-3 h-3 fill-[#111111] dark:fill-white" />
                  <span>Start</span>
                </button>
              </div>
            );
          })}

          {/* Inline Search Bar */}
          {showSearchBar && (
            <div className="mb-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter exercises in this level..."
                aria-label="Filter exercises"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
              />
            </div>
          )}

          {/* Strength & Skill Exercises */}
          {exercises
            .filter((ex) => !searchQuery.trim() || ex.name.toLowerCase().includes(searchQuery.trim().toLowerCase()))
            .map((ex, exIdx) => {
            const isExDone = ex.sets.every((s) => s.completed);
            return (
              <div
                key={`${ex.id}-${exIdx}`}
                onClick={() => handleOpenDetail(exIdx)}
                className={`p-3.5 rounded-[20px] border shadow-xs transition-all cursor-pointer group flex items-center justify-between gap-3 ${
                  isExDone
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-white border-[#E5E5E5] hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                    <TalkToFitPoseThumb
                      kaiId={ex.id}
                      alt={ex.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                    />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-bold text-[14px] text-[#111111] leading-snug truncate">
                      {exIdx + 1}. {ex.name}
                    </h3>
                    <p className="text-xs font-bold text-[#2563EB] mt-0.5">
                      {ex.sets.length} sets × {ex.sets[0]?.reps || (ex.isIsometric ? 30 : 10)}{ex.isIsometric ? 's hold' : ' reps'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLaunchPlayer(exIdx);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-white" />
                    <span>Start</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSwappingExercise(ex);
                    }}
                    className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-black cursor-pointer"
                    aria-label="Exercise alternatives"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* 11. INJURY CHECK BOTTOM SHEET (#35)                  */}
      {/* ---------------------------------------------------- */}
      <InjuryCheckModal
        isOpen={showInjuryModal}
        onClose={() => setShowInjuryModal(false)}
        onContinue={(injuries) => {
          setInjuriesVerified(true);
          setUserInjuries(injuries);
          setShowInjuryModal(false);
          setViewState('detail');
        }}
      />

      {/* ---------------------------------------------------- */}
      {/* 12. EXERCISE ALTERNATIVES SWAP SHEET (#32–#34)       */}
      {/* ---------------------------------------------------- */}
      {swappingExercise && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#111111]">
                  Replace Exercise
                </h3>
                <span className="text-xs text-[#9A9A9A]">
                  Current: {swappingExercise.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSwappingExercise(null)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 mb-6 max-h-[300px] overflow-y-auto pr-1">
              {swappingExercise.alternatives.map((alt) => (
                <div
                  key={alt.id}
                  onClick={() => handleSwapExercise(alt)}
                  className="p-3.5 rounded-2xl border border-[#E5E5E5] hover:border-[#2563EB] bg-slate-50/70 hover:bg-blue-50/40 flex items-center justify-between transition-all cursor-pointer group"
                >
                  <div>
                    <div className="font-bold text-sm text-[#111111] group-hover:text-[#2563EB]">
                      {alt.name}
                    </div>
                    <div className="text-xs text-[#9A9A9A] mt-0.5">
                      {alt.muscles}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      alt.tag === 'Easier'
                        ? 'bg-emerald-100 text-emerald-800'
                        : alt.tag === 'Harder'
                        ? 'bg-red-100 text-[#ED1C24]'
                        : 'bg-purple-100 text-[#6C5CE7]'
                    }`}
                  >
                    {alt.tag}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSwappingExercise(null)}
              className="w-full h-[52px] rounded-[18px] bg-[#111111] text-white text-[15px] font-semibold cursor-pointer"
            >
              Keep Current Exercise
            </button>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 13. LANGUAGE SWITCH MODAL (#16)                      */}
      {/* ---------------------------------------------------- */}
      {showLanguageModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#ED1C24]" />
                <h3 className="text-lg font-bold text-[#111111]">
                  Choose Language
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLanguageModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 mb-6">
              {[
                { code: 'English', label: 'English', native: 'English' },
                { code: 'Hindi', label: 'Hindi', native: 'हिंदी' },
                { code: 'Telugu', label: 'Telugu', native: 'తెలుగు' },
                { code: 'Spanish', label: 'Spanish', native: 'Español' },
              ].map((lang) => {
                const isSelected = selectedLanguage === lang.code;
                return (
                  <div
                    key={lang.code}
                    onClick={() => setSelectedLanguage(lang.code)}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#ED1C24] bg-red-50/60'
                        : 'border-[#E5E5E5] bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <span className="font-bold text-sm text-[#111111]">{lang.label}</span>
                      <span className="text-xs text-slate-400 ml-2">({lang.native})</span>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        isSelected ? 'bg-[#ED1C24] text-white' : 'border border-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                audioEngine.playChime();
                setShowLanguageModal(false);
              }}
              className="w-full h-[52px] rounded-[18px] bg-[#111111] text-white text-[16px] font-semibold cursor-pointer"
            >
              Save Language
            </button>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 14. EQUIPMENT DRAWER MODAL (#16)                     */}
      {/* ---------------------------------------------------- */}
      {showEquipmentModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#111111]">
                Calisthenics Gear Setup
              </h3>
              <button
                type="button"
                onClick={() => setShowEquipmentModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 mb-6">
              {[
                'Pull-Up Bar',
                'Parallettes / Dip Handles',
                'Gymnastic Rings',
                'Resistance Bands',
                'Dip Station',
                'Floor / Zero Equipment',
              ].map((item) => {
                const isSelected = userEquipment.includes(item);
                return (
                  <div
                    key={item}
                    onClick={() => {
                      setUserEquipment((prev) => {
                        if (item === 'Floor / Zero Equipment') {
                          return prev.includes(item) ? [] : [item];
                        }
                        const withoutZero = prev.filter((i) => i !== 'Floor / Zero Equipment');
                        return withoutZero.includes(item)
                          ? withoutZero.filter((i) => i !== item)
                          : [...withoutZero, item];
                      });
                    }}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#6C5CE7] bg-purple-50/60'
                        : 'border-[#E5E5E5] bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="font-bold text-sm text-[#111111]">{item}</span>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        isSelected ? 'bg-[#6C5CE7] text-white' : 'border border-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                try {
                  const raw = localStorage.getItem('kai_user_profile');
                  const parsed = raw ? JSON.parse(raw) : {};
                  parsed.equipment = userEquipment;
                  localStorage.setItem('kai_user_profile', JSON.stringify(parsed));
                } catch {
                  // ignore storage errors
                }
                setShowEquipmentModal(false);
              }}
              className="w-full h-[52px] rounded-[18px] bg-[#111111] text-white text-[16px] font-semibold cursor-pointer"
            >
              Update Equipment
            </button>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 15. 6-STEP INTERACTIVE COACH-MARK TOUR (#12–#15)     */}
      {/* ---------------------------------------------------- */}
      {coachMarkStep !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in select-none">
          <div className="w-full max-w-[360px] bg-white rounded-[26px] p-6 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
            
            <div className="w-12 h-12 rounded-full bg-[#111111] text-white flex items-center justify-center mb-4 shadow-sm">
              {coachMarkStep === 1 && <MoreVertical className="w-6 h-6" />}
              {coachMarkStep === 2 && <Calendar className="w-6 h-6" />}
              {coachMarkStep === 3 && <Flame className="w-6 h-6 text-amber-400" />}
              {coachMarkStep === 4 && <Settings className="w-6 h-6" />}
              {coachMarkStep === 5 && <Dumbbell className="w-6 h-6 text-purple-400" />}
              {coachMarkStep === 6 && <RotateCcw className="w-6 h-6 text-emerald-400" />}
            </div>

            <h4 className="text-[18px] font-bold text-[#111111] mb-1">
              {coachMarkStep === 1 && '1. Kebab Overflow Menu'}
              {coachMarkStep === 2 && '2. Workout Week Strip'}
              {coachMarkStep === 3 && '3. Warm-Up & Recovery'}
              {coachMarkStep === 4 && '4. Gear Personalization'}
              {coachMarkStep === 5 && '5. Exercise Rail & Sets'}
              {coachMarkStep === 6 && '6. Complete All & Logging'}
            </h4>
            <p className="text-[13px] text-[#9A9A9A] leading-relaxed mb-6">
              {coachMarkStep === 1 && 'Access workout settings, language changes, historical charts, and goal adjustments anytime from this menu.'}
              {coachMarkStep === 2 && 'Switch days of the week. Days with completed workouts show red rings, while future days remain locked.'}
              {coachMarkStep === 3 && 'Prepare your wrist and shoulder tendons with a 2-minute dynamic mobility sequence before heavy holds.'}
              {coachMarkStep === 4 && 'Add or remove calisthenics bars, parallettes, or gymnastic rings so workouts fit your current setup.'}
              {coachMarkStep === 5 && 'Track sets, reps, and tap the ⋮ menu on any card to swap progressions (Easier / Harder alternatives).'}
              {coachMarkStep === 6 && 'Press "Complete All" when finished to immediately log your session and update your streak.'}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5, 6].map((stepNo) => (
                  <div
                    key={stepNo}
                    className={`h-1.5 rounded-full transition-all ${
                      coachMarkStep === stepNo ? 'w-5 bg-[#111111]' : 'w-1.5 bg-slate-300'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCoachMarkStep(null)}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTone(450, 0.08, 'sine');
                    if (coachMarkStep < 6) {
                      setCoachMarkStep(coachMarkStep + 1);
                    } else {
                      setCoachMarkStep(null);
                      audioEngine.playChime();
                    }
                  }}
                  className="px-4 py-1.5 rounded-full bg-[#111111] text-white text-xs font-bold shadow-xs hover:bg-black cursor-pointer"
                >
                  {coachMarkStep === 6 ? 'Got It' : 'Next'}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Rest Time Modal (#37, #38) */}
      <RestTimeModal
        isOpen={showRestModal}
        onClose={() => setShowRestModal(false)}
        selectedSeconds={restDuration}
        onSelect={(sec) => setRestDuration(sec)}
      />

      {/* Full-Screen Pure-White Guided Muscle Stretch Warm-Up Simulation */}
      {activeStretchIdx !== null && personalizedSession.stretches[activeStretchIdx] && (() => {
        const currentStretch = personalizedSession.stretches[activeStretchIdx];
        const totalStretches = personalizedSession.stretches.length;
        const stretchPct = Math.round(((activeStretchIdx + 1) / totalStretches) * 100);
        const goToMainWorkout = () => {
          setIsStretchRunning(false);
          setActiveStretchIdx(null);
          setFlowToWorkoutAfterWarmup(false);
          handleLaunchPlayer(0);
        };
        return (
          <div className="fixed inset-0 z-[100] bg-white text-[#111111] font-sans select-none overflow-y-auto">
            <div className="min-h-full w-full max-w-md mx-auto flex flex-col justify-between px-4 sm:px-6 pt-4 pb-8">
              <div>
                <div className="flex items-center justify-between gap-3 pb-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsStretchRunning(false);
                      setActiveStretchIdx(null);
                      if (autoStartMode === 'warmup') {
                        onBack();
                      }
                    }}
                    aria-label="Exit warm-up"
                    className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <div className="flex-1 text-center min-w-0">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#ED1C24]">
                      WARM-UP {activeStretchIdx + 1}/{totalStretches} • {currentStretch.musclePart}
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className="h-full bg-[#ED1C24] rounded-full transition-all duration-300"
                        style={{ width: `${stretchPct}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={goToMainWorkout}
                    className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer shrink-0"
                  >
                    Skip →
                  </button>
                </div>

                <div className="text-center mt-1 mb-2">
                  <h2 className="text-xl font-black tracking-tight text-[#111111] leading-tight">
                    {currentStretch.name}
                  </h2>
                </div>

                {/* Big, Clean Character Stage (Pure White, Zero Badge Clutter) */}
                <div className="bg-white rounded-[24px] overflow-hidden">
                  <StretchAnimationVisual
                    animationType={currentStretch.animationType}
                    gender={athleteProfile.gender}
                    musclePart={currentStretch.musclePart}
                    heroOnly={true}
                  />
                </div>
              </div>

              <div className="pt-3 space-y-3">
                {/* Thenx / Freeletics Style: Centered Large Timer + Progress Bar + 1-Line Cue */}
                <div className="w-full bg-slate-50 border border-slate-200 rounded-[24px] p-4 space-y-3 text-center">
                  <div className="flex flex-col items-center">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                      {isStretchRunning
                        ? 'Active Hold'
                        : stretchTimerSec < currentStretch.personalizedSeconds
                        ? 'Paused'
                        : 'Ready to Hold'}
                    </span>
                    <span
                      className={`text-5xl font-black font-mono tabular-nums tracking-tight mt-0.5 transition-colors ${
                        isStretchRunning ? 'text-[#16A34A]' : 'text-[#111111]'
                      }`}
                    >
                      {stretchTimerSec}s
                    </span>
                  </div>

                  {/* Visual Burn-Down Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        isStretchRunning ? 'bg-[#16A34A]' : 'bg-[#111111]'
                      }`}
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(
                            100,
                            Math.round(
                              (stretchTimerSec / Math.max(1, currentStretch.personalizedSeconds)) * 100
                            )
                          )
                        )}%`,
                      }}
                    />
                  </div>

                  <p className="text-xs font-medium text-slate-600 leading-snug line-clamp-2">
                    {currentStretch.formCue}
                  </p>
                </div>

                {/* Single Primary CTA before starting -> Pause + Next/Done while active */}
                {!isStretchRunning ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsStretchRunning(true);
                      audioEngine.playTone(520, 0.12, 'sine');
                    }}
                    className="w-full h-14 rounded-2xl bg-[#111111] hover:bg-black text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
                  >
                    <Play className="w-5 h-5 fill-white" />
                    <span>
                      {stretchTimerSec < currentStretch.personalizedSeconds ? 'Continue' : 'Start'}
                    </span>
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setIsStretchRunning(false)}
                      aria-label="Pause warm-up"
                      className="w-16 h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Pause className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleToggleStretchDone(currentStretch.id);
                        if (activeStretchIdx < totalStretches - 1) {
                          const nxt = activeStretchIdx + 1;
                          setActiveStretchIdx(nxt);
                          setStretchTimerSec(personalizedSession.stretches[nxt].personalizedSeconds);
                          setIsStretchRunning(false);
                        } else if (flowToWorkoutAfterWarmup) {
                          goToMainWorkout();
                        } else {
                          setIsStretchRunning(false);
                          setActiveStretchIdx(null);
                        }
                      }}
                      className="flex-1 h-14 rounded-2xl bg-[#16A34A] hover:bg-green-700 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all shrink-0"
                    >
                      <Check className="w-5 h-5 stroke-[3]" />
                      <span>
                        {activeStretchIdx < totalStretches - 1
                          ? 'Next'
                          : flowToWorkoutAfterWarmup
                          ? 'Start Workout'
                          : 'Done'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Edit Workout Days Modal */}
      {showDaysModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setShowDaysModal(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 pb-7 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-base text-slate-900">Workout Days</h2>
              <button
                type="button"
                onClick={() => setShowDaysModal(false)}
                aria-label="Close workout days"
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1.5 mb-4">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => {
                const active = workoutDays.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      const next = active ? workoutDays.filter((x) => x !== d) : [...workoutDays, d];
                      setWorkoutDays(next);
                      try {
                        localStorage.setItem('kai_workout_days_v1', JSON.stringify(next));
                      } catch {
                        // ignore
                      }
                    }}
                    className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                      active ? 'bg-[#111111] text-white border-[#111111]' : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 font-medium mb-3">
              Workout days saved on this device.
            </p>
            <button
              type="button"
              onClick={() => setShowDaysModal(false)}
              className="w-full py-3 rounded-2xl bg-[#111111] text-white font-bold text-xs cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Workout Goal Modal */}
      {showGoalModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setShowGoalModal(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 pb-7 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-base text-slate-900">Workout Goal</h2>
              <button
                type="button"
                onClick={() => setShowGoalModal(false)}
                aria-label="Close workout goal"
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1 mb-4">
              <div className="font-bold text-slate-900">
                Primary Skill: {loadAthleteProfile(user).primarySkill || personalizedSession.blueprint.title}
              </div>
              <div className="text-slate-500">
                Mode: {personalizedSession.personalization.goalMode} • Level {activeLevel}
              </div>
              <div className="text-[11px] text-slate-400 pt-1">
                Goal preferences saved on this device.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowGoalModal(false)}
              className="w-full py-3 rounded-2xl bg-[#111111] text-white font-bold text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Workout History Modal */}
      {showHistoryModal && (() => {
        let savedSessions: Array<{ title?: string; date?: string }> = [];
        try {
          const raw = localStorage.getItem('kai_mastery_workout_history');
          const parsed = raw ? JSON.parse(raw) : [];
          if (Array.isArray(parsed)) savedSessions = parsed;
        } catch {
          savedSessions = [];
        }
        return (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
            onClick={() => setShowHistoryModal(false)}
          >
            <div
              className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 pb-7 shadow-2xl border border-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-extrabold text-base text-slate-900">Workout History</h2>
                <button
                  type="button"
                  onClick={() => setShowHistoryModal(false)}
                  aria-label="Close workout history"
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {savedSessions.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500 font-medium">No workouts logged yet.</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {savedSessions.slice(0, 10).map((s, idx) => (
                    <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs flex justify-between">
                      <span className="font-bold text-slate-900">{s.title || 'Workout Session'}</span>
                      <span className="text-slate-500">{s.date ? new Date(s.date).toLocaleDateString() : 'Completed'}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })()}

    </div>
  );
};
