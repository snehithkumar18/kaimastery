import React, { useState, useEffect } from 'react';
import type { Stage, Exercise } from '../../domain/models/types';
import type { FoundationExercise } from '../../types';
import { getExercises, getTemplate } from '../../content';
import { CheckCircle2, AlertTriangle, Play, Pause, Plus, Video, ShieldCheck } from 'lucide-react';
import { BiomechanicsVideoPlayer } from './BiomechanicsVideoPlayer';
import { audioEngine } from '../../lib/audioEngine';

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

  // Build normalized exercise blocks from either workoutPlan or fallback template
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
          cue: ex?.cues[0] || 'Strict body line',
          restSec: b.restSec || 60
        };
      });

  const sessionTitle = workoutPlan?.title || template.name;
  const phaseLabel = workoutPlan?.phaseName || 'Phase 1: Foundation Conditioning';

  // Current session tracking state
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [currentSetNumber, setCurrentSetNumber] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [restSecondsRemaining, setRestSecondsRemaining] = useState(blocks[0]?.restSec || 60);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [elapsedTotalSeconds, setElapsedTotalSeconds] = useState(0);
  const [showVideoModal, setShowVideoModal] = useState(false);

  // Set logging fields
  const [loggedReps, setLoggedReps] = useState(8);
  const [loggedEffort, setLoggedEffort] = useState<'Easy' | 'Good' | 'Hard' | 'Max'>('Good');
  const [cleanForm, setCleanForm] = useState(true);
  const [completedSets, setCompletedSets] = useState<
    { exerciseId: string; setNumber: number; reps: number; effort: string; cleanForm: boolean }[]
  >([]);

  const [discomfortReported, setDiscomfortReported] = useState(false);

  const currentBlock = blocks[currentBlockIndex] || blocks[0];

  // Announce workout start
  useEffect(() => {
    audioEngine.speakKai(`${phaseLabel}. Form and tendon integrity before ego.`);
  }, []);

  // Timer interval with audio triggers
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTotalSeconds((prev) => prev + 1);

      if (isResting && !isTimerPaused) {
        setRestSecondsRemaining((prev) => {
          // Audio countdown beeps for last 3 seconds
          if (prev <= 4 && prev > 1) {
            audioEngine.playCountdownTick(false);
          } else if (prev === 1) {
            audioEngine.playCountdownTick(true);
            audioEngine.speakKai('Rest complete. Lock in!');
            setIsResting(false);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isResting, isTimerPaused]);

  // Handle logging a completed set
  const handleCompleteSet = () => {
    audioEngine.playTone(880, 0.15, 'sine');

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
      audioEngine.speakKai('Set logged. Breathe deeply during rest.');
    } else {
      // Move to next exercise block
      if (currentBlockIndex < blocks.length - 1) {
        const nextIndex = currentBlockIndex + 1;
        setCurrentBlockIndex(nextIndex);
        setCurrentSetNumber(1);
        setRestSecondsRemaining(blocks[nextIndex].restSec);
        setIsResting(true);
        audioEngine.speakKai(`Exercise complete. Next: ${blocks[nextIndex].name}`);
      } else {
        // Entire workout finished!
        audioEngine.playSuccessFanfare();
        audioEngine.speakKai('Foundation session complete! Outstanding discipline.');
        onFinishWorkout({
          durationSeconds: elapsedTotalSeconds,
          setsCompleted: updated.length,
          discomfortFlag: discomfortReported
        });
      }
    }
  };

  const handlePainStop = () => {
    setDiscomfortReported(true);
    audioEngine.speakKai('Joint protection triggered. Ending session safely.');
    alert('Discomfort flagged. Kai safety engine activated: session will now close cleanly to protect your joints.');
    onFinishWorkout({
      durationSeconds: elapsedTotalSeconds,
      setsCompleted: completedSets.length,
      discomfortFlag: true
    });
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F4F3F9] flex flex-col items-center p-4 sm:p-6 overflow-y-auto font-sans">
      <div className="w-full max-w-[440px] sm:max-w-[460px] pb-12">
        
        {/* Top Header Bar */}
        <div className="flex items-center justify-between py-3 mb-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500 text-white flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                {phaseLabel}
              </span>
            </div>
            <h2 className="text-base font-black text-slate-900 tracking-tight mt-1">
              {sessionTitle}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowVideoModal(!showVideoModal)}
              className="px-3 py-1.5 rounded-full bg-purple-100 text-[#7C3AED] border border-purple-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video</span>
            </button>
            <button
              onClick={onCancel}
              className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:text-rose-600 transition-colors shadow-sm cursor-pointer"
            >
              End
            </button>
          </div>
        </div>

        {/* Video Player Modal or Inline Video if open */}
        {showVideoModal && (
          <div className="mb-4">
            <BiomechanicsVideoPlayer
              skillName={currentBlock.name}
              formCue={currentBlock.cue}
              className="w-full h-56"
            />
          </div>
        )}

        {/* Circular Live Rest / Work Radial Timer Card */}
        <div className="bg-white rounded-[2.5rem] p-6 shadow-[0_20px_50px_-15px_rgba(109,40,217,0.12)] border border-purple-50 text-center mb-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
            <span>Duration: {formatTime(elapsedTotalSeconds)}</span>
            <span className="text-[#7C3AED] font-bold">
              Drill {currentBlockIndex + 1} of {blocks.length}
            </span>
          </div>

          {/* Central Radial SVG Ring */}
          <div className="relative w-44 h-44 mx-auto my-2 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="#F3F2F8"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke={isResting ? '#7C3AED' : '#10B981'}
                strokeWidth="8"
                strokeDasharray="263.8"
                strokeDashoffset={isResting ? (263.8 * (currentBlock.restSec - restSecondsRemaining)) / currentBlock.restSec : 0}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000"
              />
            </svg>

            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-black text-slate-900">
                {isResting ? formatTime(restSecondsRemaining) : `${loggedReps} Reps`}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-0.5">
                {isResting ? 'Rest Interval' : `Set ${currentSetNumber} of ${currentBlock.sets}`}
              </span>
            </div>
          </div>

          {/* Timer Action Controls */}
          {isResting ? (
            <div className="flex items-center justify-center gap-2 mt-3">
              <button
                onClick={() => setIsTimerPaused(!isTimerPaused)}
                className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 flex items-center gap-1 cursor-pointer"
              >
                {isTimerPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isTimerPaused ? 'Resume' : 'Pause'}</span>
              </button>
              <button
                onClick={() => setRestSecondsRemaining((r) => r + 15)}
                className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+15s</span>
              </button>
              <button
                onClick={() => setIsResting(false)}
                className="px-4 py-2 rounded-full bg-[#111827] text-white text-xs font-bold hover:bg-black cursor-pointer"
              >
                Skip Rest
              </button>
            </div>
          ) : (
            <div className="text-xs text-emerald-600 font-bold mt-2">
              ● Active Execution: {currentBlock.dose}
            </div>
          )}
        </div>

        {/* Current Exercise Details & Set Logger */}
        {!isResting && (
          <div className="bg-white rounded-[2rem] p-5 border border-purple-50 shadow-sm space-y-4 mb-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED]">
                  Active Drill
                </span>
                <span className="text-xs font-bold text-slate-500">
                  Target: {currentBlock.dose}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                {currentBlock.name}
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-1">
                💡 <span className="font-bold text-slate-700">Form Cue:</span> {currentBlock.cue}
              </p>
            </div>

            {/* Rep Stepper */}
            <div className="bg-[#F8F7FD] p-3.5 rounded-2xl flex items-center justify-between border border-purple-100/60">
              <span className="text-xs font-bold text-slate-700">Reps / Holds Executed:</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setLoggedReps((r) => Math.max(1, r - 1))}
                  className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-800 font-black text-sm flex items-center justify-center hover:bg-slate-50 cursor-pointer"
                >
                  -
                </button>
                <span className="text-lg font-black text-slate-900 w-8 text-center">
                  {loggedReps}
                </span>
                <button
                  onClick={() => setLoggedReps((r) => r + 1)}
                  className="w-9 h-9 rounded-xl bg-[#7C3AED] text-white font-black text-sm flex items-center justify-center hover:bg-[#6D28D9] cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Effort Rating Chips */}
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">
                Perceived Effort (RPE)
              </label>
              <div className="flex gap-2">
                {(['Easy', 'Good', 'Hard', 'Max'] as const).map((eff) => (
                  <button
                    key={eff}
                    onClick={() => setLoggedEffort(eff)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      loggedEffort === eff
                        ? 'bg-[#111827] text-white shadow-md'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {eff}
                  </button>
                ))}
              </div>
            </div>

            {/* Strict Form Verification Toggle */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#F6F5FC] border border-purple-100">
              <span className="text-xs font-bold text-slate-800">
                Did you maintain strict form?
              </span>
              <button
                onClick={() => setCleanForm(!cleanForm)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  cleanForm
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {cleanForm ? '✓ Strict Form' : '⚠ Sloppy / Fatigued'}
              </button>
            </div>

            {/* Log Set CTA */}
            <button
              onClick={handleCompleteSet}
              className="w-full py-4 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white font-bold text-sm shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Record Set {currentSetNumber} of {currentBlock.sets}</span>
            </button>
          </div>
        )}

        {/* Safety & Joint Discomfort Early Stop */}
        <div className="mt-4 p-4 rounded-3xl bg-rose-50/70 border border-rose-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600 flex-shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-rose-900 block">
                Joint Discomfort or Sharp Pain?
              </span>
              <span className="text-[10px] text-rose-700/80 font-medium">
                Kai principle: Never train through sharp joint pain.
              </span>
            </div>
          </div>
          <button
            onClick={handlePainStop}
            className="px-3.5 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex-shrink-0 ml-2"
          >
            Stop Safely
          </button>
        </div>

      </div>
    </div>
  );
};
