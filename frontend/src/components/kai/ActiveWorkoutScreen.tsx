import React, { useState, useEffect } from 'react';
import type { Stage, Exercise } from '../../domain/models/types';
import type { FoundationExercise } from '../../types';
import { getExercises, getTemplate } from '../../content';
import {
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  Plus,
  Video,
  ShieldCheck,
  Droplets,
  Volume2,
  VolumeX,
  Activity,
  Award,
  ChevronRight
} from 'lucide-react';
import { BiomechanicsVideoPlayer } from './BiomechanicsVideoPlayer';
import { audioEngine } from '../../lib/audioEngine';
import type { KaiVoiceCue } from '../../lib/audioEngine';

function getVoiceCueForExercise(name: string): KaiVoiceCue {
  const n = name.toLowerCase();
  if (n.includes('push') || n.includes('plank')) return 'pushup_cue';
  if (n.includes('squat') || n.includes('lunge')) return 'squat_cue';
  if (n.includes('pull') || n.includes('hang') || n.includes('row')) return 'pullup_cue';
  if (n.includes('dip')) return 'dips_cue';
  if (n.includes('elbow') || (n.includes('lever') && n.includes('elbow'))) return 'elbow_lever_cue';
  if (n.includes('l-sit') || n.includes('lsit') || n.includes('compression')) return 'lsit_cue';
  if (n.includes('handstand') || n.includes('pike') || n.includes('overhead')) return 'handstand_cue';
  if (n.includes('muscle')) return 'muscleup_cue';
  if (n.includes('front lever') || n.includes('lever')) return 'front_lever_cue';
  if (n.includes('planche')) return 'planche_cue';
  return 'pushup_cue';
}

export interface ActiveWorkoutPlan {
  title: string;
  phaseName?: string;
  estimatedMinutes?: number;
  exercises: FoundationExercise[];
}

interface ActiveWorkoutScreenProps {
  stage: Stage;
  workoutPlan?: ActiveWorkoutPlan;
  onFinishWorkout: (summary: {
    durationSeconds: number;
    setsCompleted: number;
    discomfortFlag: boolean;
  }) => void;
  onCancel: () => void;
}

// Map exercise names & IDs to animated Kai poses and kinematic descriptions
function getExerciseVisual(name: string, id: string): {
  src: string;
  animClass: string;
  kinematicName: string;
  accentColor: string;
} {
  const query = `${name} ${id}`.toLowerCase();

  if (query.includes('pull') || query.includes('hang') || query.includes('row')) {
    return {
      src: '/poses/pull_up.jpg',
      animClass: 'animate-exercise-pullup',
      kinematicName: 'Vertical Lat Scapular Retraction',
      accentColor: 'from-blue-600/20 to-indigo-900/40'
    };
  }
  if (query.includes('push') || query.includes('plank')) {
    const isPushup = query.includes('push');
    return {
      src: isPushup ? '/poses/kai_pushup_loop.gif' : '/poses/push_up.jpg',
      animClass: isPushup ? '' : 'animate-exercise-pushup',
      kinematicName: 'Horizontal Scapular Protraction',
      accentColor: 'from-purple-600/20 to-slate-900/40'
    };
  }
  if (query.includes('dip')) {
    return {
      src: '/poses/dips.jpg',
      animClass: 'animate-exercise-dips',
      kinematicName: 'Pectoral & Tricep Depressor Chain',
      accentColor: 'from-violet-600/20 to-purple-950/40'
    };
  }
  if (query.includes('squat') || query.includes('leg') || query.includes('calf') || query.includes('lunge')) {
    return {
      src: '/poses/squat.jpg',
      animClass: 'animate-exercise-squat',
      kinematicName: 'Posterior & Femoral Kinetic Power',
      accentColor: 'from-emerald-600/20 to-slate-900/40'
    };
  }
  if (query.includes('l-sit') || query.includes('lsit') || query.includes('core') || query.includes('compression')) {
    return {
      src: '/poses/l_sit.jpg',
      animClass: 'animate-exercise-lsit',
      kinematicName: 'Pelvic Abdominal Compression Hold',
      accentColor: 'from-amber-600/20 to-slate-900/40'
    };
  }
  if (query.includes('handstand') || query.includes('pike') || query.includes('overhead')) {
    return {
      src: '/poses/handstand.jpg',
      animClass: 'animate-exercise-handstand',
      kinematicName: 'Inverted Trapezius Overhead Lock',
      accentColor: 'from-sky-600/20 to-slate-900/40'
    };
  }
  if (query.includes('front lever') || query.includes('lever')) {
    return {
      src: '/poses/front_lever.jpg',
      animClass: 'animate-exercise-frontlever',
      kinematicName: '180° Horizontal Straight-Arm Lever',
      accentColor: 'from-rose-600/20 to-slate-900/40'
    };
  }
  if (query.includes('planche') || query.includes('lean')) {
    return {
      src: '/poses/planche.jpg',
      animClass: 'animate-exercise-planche',
      kinematicName: 'Straight-Arm Anterior Deltoid Apex',
      accentColor: 'from-amber-500/20 to-rose-950/40'
    };
  }
  if (query.includes('muscle')) {
    return {
      src: '/poses/muscle_up.jpg',
      animClass: 'animate-exercise-muscleup',
      kinematicName: 'False-Grip Explosive Bar Transition',
      accentColor: 'from-red-600/20 to-black/50'
    };
  }

  return {
    src: '/poses/push_up.jpg',
    animClass: 'animate-exercise-pushup',
    kinematicName: 'Standard Calisthenics Biomechanics',
    accentColor: 'from-purple-600/20 to-slate-900/40'
  };
}

export const ActiveWorkoutScreen: React.FC<ActiveWorkoutScreenProps> = ({
  stage,
  workoutPlan,
  onFinishWorkout,
  onCancel
}) => {
  const template = getTemplate(stage.workoutTemplateId) || {
    id: 'default',
    name: stage.name,
    estimatedMinutes: 25,
    blocks: [
      { exerciseId: 'ex_dead_hang', role: 'warmup', sets: 3, holdSecMin: 20, holdSecMax: 30, restSec: 60, priority: 1 },
      { exerciseId: 'ex_scap_pull', role: 'skill', sets: 4, repsMin: 6, repsMax: 8, restSec: 90, priority: 1 },
      { exerciseId: 'ex_inverted_row', role: 'strength', sets: 3, repsMin: 8, repsMax: 10, restSec: 90, priority: 2 }
    ]
  };

  const allExercises = getExercises();
  const exerciseMap = new Map<string, Exercise>();
  allExercises.forEach((e) => exerciseMap.set(e.id, e));

  // Build normalized exercise blocks
  const blocks = workoutPlan?.exercises && workoutPlan.exercises.length > 0
    ? workoutPlan.exercises.map((ex, i) => ({
        id: `custom_${i}`,
        name: ex.name,
        sets: ex.sets,
        dose: ex.dose,
        cue: ex.cue,
        restSec: parseInt(ex.rest) || 60
      }))
    : template.blocks.map((b) => {
        const ex = exerciseMap.get(b.exerciseId);
        return {
          id: b.exerciseId,
          name: ex?.name || 'Calisthenics Movement',
          sets: b.sets,
          dose: `${b.repsMin || 8}–${b.repsMax || 10} reps`,
          cue: ex?.cues[0] || 'Strict body line and locked core',
          restSec: b.restSec || 60
        };
      });

  const sessionTitle = workoutPlan?.title || template.name;
  const phaseLabel = workoutPlan?.phaseName || 'Phase 1: Foundation Conditioning';

  // Current session tracking state
  const [isWarmup, setIsWarmup] = useState(true);
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [currentSetNumber, setCurrentSetNumber] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [restSecondsRemaining, setRestSecondsRemaining] = useState(blocks[0]?.restSec || 60);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [elapsedTotalSeconds, setElapsedTotalSeconds] = useState(0);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [isMuted, setIsMuted] = useState(audioEngine.getMuted());

  // Cadence metronome state (3-1-1 tempo = 5s rep cycle)
  const [metronomeActive, setMetronomeActive] = useState(false);
  const [metronomeSecond, setMetronomeSecond] = useState(0); // 0, 1, 2 = Eccentric, 3 = Hold, 4 = Concentric
  const [cadenceRepsDone, setCadenceRepsDone] = useState(0);

  // Set logging fields
  const [loggedReps, setLoggedReps] = useState(8);
  const [loggedEffort, setLoggedEffort] = useState<'Easy' | 'Good' | 'Hard' | 'Max'>('Good');
  const [cleanForm, setCleanForm] = useState(true);
  const [completedSets, setCompletedSets] = useState<
    { exerciseId: string; setNumber: number; reps: number; effort: string; cleanForm: boolean }[]
  >([]);

  // Tendon water sip logging during rest
  const [waterLoggedSessionMl, setWaterLoggedSessionMl] = useState(0);
  const [waterToastMessage, setWaterToastMessage] = useState<string | null>(null);

  // Completion celebration overlay
  const [isWorkoutCompleted, setIsWorkoutCompleted] = useState(false);
  const [discomfortReported, setDiscomfortReported] = useState(false);

  const currentBlock = blocks[currentBlockIndex] || blocks[0];
  const visual = getExerciseVisual(currentBlock.name, currentBlock.id);

  // Announce workout start with video-exact voice
  useEffect(() => {
    audioEngine.playKaiVoice('workout_start', `${phaseLabel}. Form and tendon integrity before ego.`);
  }, []);

  // Main session timer interval
  useEffect(() => {
    if (isWorkoutCompleted) return;

    const interval = setInterval(() => {
      setElapsedTotalSeconds((prev) => prev + 1);

      if (isResting && !isTimerPaused) {
        setRestSecondsRemaining((prev) => {
          if (prev === 10) {
            audioEngine.playKaiVoice('rest_10s', 'Ten seconds remaining.');
          } else if (prev <= 4 && prev > 1) {
            audioEngine.playCountdownTick(false);
          } else if (prev === 1) {
            audioEngine.playCountdownTick(true);
            audioEngine.playKaiVoice('countdown_ready', 'Rest complete. Lock in!');
            setIsResting(false);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isResting, isTimerPaused, isWorkoutCompleted]);

  // Metronome interval (3-1-1 tempo: 3s down, 1s hold, 1s up = 5s per rep)
  useEffect(() => {
    if (!metronomeActive || isResting || isWorkoutCompleted) {
      setMetronomeSecond(0);
      return;
    }

    const interval = setInterval(() => {
      setMetronomeSecond((prev) => {
        const next = (prev + 1) % 5;
        // Audio tick: accent on eccentric start (0) and concentric drive (4)
        const isAccent = next === 0 || next === 4;
        audioEngine.playMetronomeTick(isAccent);

        if (next === 0) {
          setCadenceRepsDone((r) => r + 1);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [metronomeActive, isResting, isWorkoutCompleted]);

  // Handle 1-Tap Water Sip during rest (syncs to localStorage)
  const handleLogWaterSip = (amountMl: number = 150) => {
    audioEngine.playWaterDrop();
    setWaterLoggedSessionMl((prev) => prev + amountMl);

    try {
      const STORAGE_KEY = 'kai_mastery_hydration_data';
      const todayKey = new Date().toISOString().split('T')[0];
      const saved = localStorage.getItem(STORAGE_KEY);
      let data = saved ? JSON.parse(saved) : null;

      if (!data || data.date !== todayKey) {
        data = {
          date: todayKey,
          currentMl: amountMl,
          goalMl: 3000,
          streak: data?.streak || 1,
          lastDrinkTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      } else {
        data.currentMl += amountMl;
        data.lastDrinkTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setWaterToastMessage(`+${amountMl}ml Hydrated! Tendons Lubricated`);
      setTimeout(() => setWaterToastMessage(null), 2500);
    } catch (_) {}
  };

  // Toggle audio mute
  const handleToggleMute = () => {
    const muted = audioEngine.toggleMute();
    setIsMuted(muted);
  };

  // Handle logging a completed set
  const handleCompleteSet = () => {
    audioEngine.playTone(880, 0.15, 'sine');
    setMetronomeActive(false);

    const newSet = {
      exerciseId: currentBlock.id,
      setNumber: currentSetNumber,
      reps: loggedReps,
      effort: loggedEffort,
      cleanForm
    };

    const updated = [...completedSets, newSet];
    setCompletedSets(updated);

    // Check if more sets remain in this block
    if (currentSetNumber < currentBlock.sets) {
      setCurrentSetNumber((prev) => prev + 1);
      setRestSecondsRemaining(currentBlock.restSec);
      setIsResting(true);
      audioEngine.playKaiVoice('set_complete', 'Set logged. Sip water and breathe deep.');
    } else {
      // Move to next exercise block
      if (currentBlockIndex < blocks.length - 1) {
        const nextIndex = currentBlockIndex + 1;
        setCurrentBlockIndex(nextIndex);
        setCurrentSetNumber(1);
        setRestSecondsRemaining(blocks[nextIndex].restSec);
        setIsResting(true);
        const nextCue = getVoiceCueForExercise(blocks[nextIndex].name);
        audioEngine.playKaiVoice(nextCue, `Exercise complete. Next: ${blocks[nextIndex].name}`);
      } else {
        // Entire workout finished!
        setIsWorkoutCompleted(true);
        audioEngine.playSuccessFanfare();
        audioEngine.playKaiVoice('workout_finished', 'Session complete! Outstanding calisthenics discipline.');
      }
    }
  };

  const handlePainStop = () => {
    setDiscomfortReported(true);
    audioEngine.playKaiVoice('form_discomfort_warning', 'Joint protection triggered. Ending session safely.');
    alert('Discomfort flagged. Kai safety engine activated: session will now close cleanly to protect your joints.');
    onFinishWorkout({
      durationSeconds: elapsedTotalSeconds,
      setsCompleted: completedSets.length,
      discomfortFlag: true
    });
  };

  const handleFinalClaimAndClose = () => {
    onFinishWorkout({
      durationSeconds: elapsedTotalSeconds,
      setsCompleted: completedSets.length,
      discomfortFlag: discomfortReported
    });
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Cadence metronome phase text
  const getMetronomePhase = () => {
    if (metronomeSecond < 3) {
      return {
        label: `⬇️ ECCENTRIC (${3 - metronomeSecond}s)`,
        desc: 'Lower with iron control. Tendon loading.',
        color: 'text-amber-400 bg-amber-500/10 border-amber-500/30'
      };
    } else if (metronomeSecond === 3) {
      return {
        label: '⏸️ ISOMETRIC PAUSE (1s)',
        desc: 'Dead stop. Zero rebound momentum.',
        color: 'text-purple-300 bg-purple-500/20 border-purple-500/40'
      };
    } else {
      return {
        label: '💥 EXPLOSIVE DRIVE (1s)',
        desc: 'Drive upward with full intent.',
        color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
      };
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white text-slate-900 flex flex-col items-center p-3 sm:p-5 overflow-y-auto font-sans">
      <div className="w-full max-w-[450px] pb-14">

        {/* Top Header Navigation Bar */}
        <div className="flex items-center justify-between py-2 mb-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-purple-50 text-[#7C3AED] border border-purple-200 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-[#7C3AED]" />
                {phaseLabel}
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight mt-1 truncate max-w-[240px]">
              {sessionTitle}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMute}
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              className="p-2 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#7C3AED]" />}
            </button>
            <button
              onClick={() => setShowVideoModal(!showVideoModal)}
              className="px-2.5 py-1.5 rounded-lg bg-purple-50 text-[#7C3AED] border border-purple-200 text-xs font-semibold flex items-center gap-1 cursor-pointer hover:bg-purple-100"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video</span>
            </button>
            <button
              onClick={onCancel}
              className="px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-600 hover:text-rose-600 transition-colors cursor-pointer"
            >
              End
            </button>
          </div>
        </div>

        {/* Biomechanics Video Player Modal */}
        {showVideoModal && (
          <div className="mb-4 rounded-xl overflow-hidden border border-slate-200 shadow-md">
            <BiomechanicsVideoPlayer
              skillName={currentBlock.name}
              formCue={currentBlock.cue}
              className="w-full h-56"
            />
          </div>
        )}

        {/* COACH MIRROR STAGE */}
        <div className="relative rounded-xl bg-slate-50 border border-slate-200 p-4 mb-3 overflow-hidden shadow-sm">
          {/* Drill Status Header */}
          <div className="relative z-10 flex items-center justify-between text-xs font-semibold mb-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-slate-700 font-bold uppercase tracking-wide text-[11px]">
                Coach Stage
              </span>
            </div>
            <span className="text-[#7C3AED] font-bold text-xs">
              Drill {currentBlockIndex + 1} of {blocks.length}
            </span>
          </div>

          {/* Character Animation Viewport */}
          <div className="relative z-10 flex flex-col items-center justify-center py-2 min-h-[170px]">
            {/* Pose Image with CSS Kinematic Animation */}
            <div className="relative flex items-center justify-center">
              <img
                src={visual.src}
                alt={currentBlock.name}
                className={`max-h-36 sm:max-h-40 w-auto object-contain select-none ${visual.animClass}`}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/poses/push_up.jpg';
                }}
              />
            </div>

            {/* Movement Title & Kinematics tag */}
            <div className="mt-2 text-center">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                {currentBlock.name}
              </h3>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-700 mt-0.5 shadow-sm">
                <Activity className="w-2.5 h-2.5 text-[#7C3AED]" />
                <span>{visual.kinematicName}</span>
              </div>
            </div>
          </div>

          {/* Coach Form Cue Banner */}
          <div className="relative z-10 mt-3 p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 flex items-center justify-between gap-2 shadow-sm">
            <div className="flex items-start gap-2 flex-1">
              <div className="text-[11px] leading-tight">
                <span className="font-bold text-[#7C3AED]">Coach Cue:</span>{' '}
                <span className="text-slate-700 font-medium">{currentBlock.cue}</span>
              </div>
            </div>
            <button
              onClick={() => {
                const cue = getVoiceCueForExercise(currentBlock.name);
                audioEngine.playKaiVoice(cue, currentBlock.cue);
              }}
              title="Play Coach Voice"
              className="px-2.5 py-1 rounded-md bg-purple-50 hover:bg-purple-100 text-[#7C3AED] border border-purple-200 flex items-center gap-1 text-[10px] font-bold shrink-0 transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Voice</span>
            </button>
          </div>
        </div>

        {/* WARM-UP, REST INTERVAL, OR ACTIVE METRONOME HUB */}
        {isWarmup ? (
          <div className="bg-white rounded-xl p-5 border border-purple-200 shadow-sm space-y-3 mb-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED]">
                Pre-Session Warm-Up (2 Min)
              </span>
              <button
                type="button"
                onClick={() =>
                  audioEngine.playKaiVoice(
                    'workout_start',
                    'Warm up wrists, shoulders, and scapulae before your first set.'
                  )
                }
                className="px-2.5 py-1 rounded-md bg-purple-50 text-[#7C3AED] border border-purple-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3 h-3" />
                <span>Audio Cue</span>
              </button>
            </div>
            <ul className="text-xs text-slate-700 space-y-1.5 list-disc pl-4">
              <li>Wrist circles &amp; gentle palm leans (30s)</li>
              <li>Arm circles &amp; scapular shrugs (30s)</li>
              <li>10 slow bodyweight squats or torso twists (30s)</li>
            </ul>
            <button
              type="button"
              onClick={() => setIsWarmup(false)}
              className="w-full py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm shadow-sm cursor-pointer"
            >
              Warm-Up Complete — Start Set 1 →
            </button>
          </div>
        ) : isResting ? (
          /* REST PERIOD DISPLAY WITH 1-TAP WATER SIP */
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm text-center mb-4 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
              <span>Rest Interval</span>
              <span className="text-[#7C3AED] font-bold">Total: {formatTime(elapsedTotalSeconds)}</span>
            </div>

            {/* Radial Countdown Timer */}
            <div className="relative w-36 h-36 mx-auto my-1 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="#E2E8F0"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="#7C3AED"
                  strokeWidth="8"
                  strokeDasharray="263.8"
                  strokeDashoffset={
                    (263.8 * (currentBlock.restSec - restSecondsRemaining)) / currentBlock.restSec
                  }
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-1000"
                />
              </svg>

              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-bold text-slate-900 font-mono">
                  {formatTime(restSecondsRemaining)}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mt-0.5">
                  Rest Seconds
                </span>
              </div>
            </div>

            {/* 1-Tap Rest Water Sip Button */}
            <div className="my-3">
              <button
                onClick={() => handleLogWaterSip(150)}
                className="w-full py-2.5 px-4 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold flex items-center justify-center gap-2 hover:bg-sky-100 active:scale-[0.98] transition-all cursor-pointer shadow-sm"
              >
                <Droplets className="w-4 h-4 text-sky-600" />
                <span>Log 150ml Water Sip</span>
                {waterLoggedSessionMl > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-sky-200 text-sky-900 font-mono font-bold">
                    +{waterLoggedSessionMl}ml
                  </span>
                )}
              </button>

              {waterToastMessage && (
                <div className="mt-1.5 text-[11px] font-bold text-emerald-600">
                  ✓ {waterToastMessage}
                </div>
              )}
            </div>

            {/* Rest Control Buttons */}
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                onClick={() => setIsTimerPaused(!isTimerPaused)}
                className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 flex items-center gap-1 cursor-pointer border border-slate-200"
              >
                {isTimerPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isTimerPaused ? 'Resume' : 'Pause'}</span>
              </button>
              <button
                onClick={() => setRestSecondsRemaining((r) => r + 15)}
                className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 flex items-center gap-1 cursor-pointer border border-slate-200"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+15s</span>
              </button>
              <button
                onClick={() => setIsResting(false)}
                className="px-4 py-2 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer shadow-sm"
              >
                Skip Rest →
              </button>
            </div>
          </div>
        ) : (
          /* ACTIVE EXECUTION & CADENCE METRONOME HUB */
          <div className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3 mb-4">
            {/* Metronome Cadence Header & Toggle */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7C3AED]">
                  Target: {currentBlock.dose}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  • Set {currentSetNumber} of {currentBlock.sets}
                </span>
              </div>

              <button
                onClick={() => setMetronomeActive(!metronomeActive)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  metronomeActive
                    ? 'bg-[#7C3AED] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-amber-500" />
                <span>{metronomeActive ? '3-1-1 Active' : '3-1-1 Cadence'}</span>
              </button>
            </div>

            {/* Metronome Live Audio & Visual Guider */}
            {metronomeActive && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center animate-fadeIn">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-2">
                  <span>Cadence Guide</span>
                  <span className="text-[#7C3AED] font-mono">Rep #{cadenceRepsDone + 1}</span>
                </div>

                {/* Live Phase Pill */}
                {(() => {
                  const phase = getMetronomePhase();
                  return (
                    <div className="p-2.5 rounded-lg border border-purple-200 bg-purple-50 text-center transition-all duration-300">
                      <div className="text-xs font-bold text-slate-900 tracking-wide">{phase.label}</div>
                      <div className="text-[10px] text-slate-600 font-medium mt-0.5">{phase.desc}</div>
                    </div>
                  );
                })()}

                {/* 5-Beat Step Indicator */}
                <div className="flex justify-center gap-1.5 mt-2.5">
                  {[0, 1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 flex-1 rounded-full transition-all duration-200 ${
                        metronomeSecond === step
                          ? 'bg-[#7C3AED]'
                          : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Rep Counter Stepper */}
            <div className="bg-slate-50 p-3 rounded-lg flex items-center justify-between border border-slate-200">
              <span className="text-xs font-semibold text-slate-700">Reps Executed:</span>
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={() => setLoggedReps((r) => Math.max(1, r - 1))}
                  className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold text-base flex items-center justify-center hover:bg-slate-100 cursor-pointer shadow-sm"
                >
                  -
                </button>
                <span className="text-xl font-bold text-slate-900 w-9 text-center font-mono">
                  {loggedReps}
                </span>
                <button
                  onClick={() => setLoggedReps((r) => r + 1)}
                  className="w-8 h-8 rounded-lg bg-[#7C3AED] text-white font-bold text-base flex items-center justify-center hover:bg-[#6D28D9] cursor-pointer shadow-sm"
                >
                  +
                </button>
              </div>
            </div>

            {/* Effort Rating (RPE) Chips */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1 uppercase tracking-wider">
                Perceived Effort (RPE)
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Easy', 'Good', 'Hard', 'Max'] as const).map((eff) => (
                  <button
                    key={eff}
                    onClick={() => setLoggedEffort(eff)}
                    className={`py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      loggedEffort === eff
                        ? 'bg-[#7C3AED] text-white shadow-sm'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    {eff}
                  </button>
                ))}
              </div>
            </div>

            {/* Strict Form Verification Toggle */}
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs font-semibold text-slate-700">
                Maintained strict form?
              </span>
              <button
                onClick={() => setCleanForm(!cleanForm)}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  cleanForm
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}
              >
                {cleanForm ? '✓ Strict Form' : '⚠ Fatigued'}
              </button>
            </div>

            {/* Log Set CTA */}
            <button
              onClick={handleCompleteSet}
              className="w-full py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Record Set {currentSetNumber} of {currentBlock.sets}</span>
            </button>
          </div>
        )}

        {/* Safety Early Stop */}
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-rose-100 flex items-center justify-center text-rose-600 flex-shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-rose-900 block">
                Joint Discomfort or Sharp Pain?
              </span>
              <span className="text-[10px] text-rose-700 font-medium">
                Stop immediately to protect tendons.
              </span>
            </div>
          </div>
          <button
            onClick={handlePainStop}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex-shrink-0 ml-2"
          >
            Stop Safely
          </button>
        </div>

      </div>

      {/* WORKOUT COMPLETION OVERLAY */}
      {isWorkoutCompleted && (
        <div className="fixed inset-0 z-60 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-6 text-center shadow-2xl animate-fadeIn">
            <div className="w-14 h-14 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 mx-auto flex items-center justify-center shadow-sm mb-3">
              <Award className="w-7 h-7" />
            </div>

            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200">
              Workout Completed
            </span>

            <h2 className="text-xl font-bold text-slate-900 mt-2">
              Session Conquered!
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Discipline verified. Your kinetic chain and tendons have advanced.
            </p>

            {/* XP Gained & Stat Highlights */}
            <div className="my-4 p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-[10px] font-semibold text-slate-500 uppercase">XP Gained</div>
                <div className="text-base font-bold text-[#7C3AED] font-mono">+100 XP</div>
              </div>
              <div className="border-x border-slate-200">
                <div className="text-[10px] font-semibold text-slate-500 uppercase">Sets Done</div>
                <div className="text-base font-bold text-slate-900 font-mono">{completedSets.length}</div>
              </div>
              <div>
                <div className="text-[10px] font-semibold text-slate-500 uppercase">Duration</div>
                <div className="text-base font-bold text-emerald-700 font-mono">{formatTime(elapsedTotalSeconds)}</div>
              </div>
            </div>

            {waterLoggedSessionMl > 0 && (
              <div className="mb-4 text-xs font-semibold text-sky-700 flex items-center justify-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-sky-600" />
                <span>+{waterLoggedSessionMl}ml Water Logged to Tendon Tracker</span>
              </div>
            )}

            {/* CTA Button */}
            <button
              onClick={handleFinalClaimAndClose}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <span>Save Progress & Continue</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
