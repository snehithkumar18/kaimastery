import React, { useState, useMemo } from 'react';
import { ShieldAlert, CheckCircle2, Clock, X, Flame, AlertTriangle } from 'lucide-react';
import { evaluateProgression, evaluateSafety } from '../../domain/engine/progression';
import progressionPolicy from '../../content/progression_policy.json';
import type { ExposureLog, Stage, UserProfile } from '../../domain/models/types';

interface LevelUpExplainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  skillName: string;
  historyCount: number;
  streakDays: number;
}

export const LevelUpExplainerModal: React.FC<LevelUpExplainerModalProps> = ({
  isOpen,
  onClose,
  skillName,
  historyCount,
  streakDays,
}) => {
  const [hadPain, setHadPain] = useState(false);
  const [cleanForm, setCleanForm] = useState(true);
  const [rpe, setRpe] = useState(7);

  const gateResult = useMemo(() => {
    const profile: UserProfile = {
      experience: 'new',
      goalSkillId: skillName,
      daysPerWeek: 3,
      minutesPerSession: 30,
      equipment: ['pullUpBar'],
      preferredDays: [1, 3, 5],
      safety: {
        hasCurrentPain: hadPain,
        hasMedicalRestriction: false,
        advisedToAvoidMovement: false,
      },
    };

    const stage: Stage = {
      id: skillName,
      skillId: skillName,
      order: 1,
      name: skillName,
      rankTitle: 'Initiate',
      summary: 'Active skill stage',
      focus: ['Tendon & clean-form mastery'],
      entryCriteria: [],
      exitCriteria: [],
      workoutTemplateId: 'tpl_1',
      coachReviewed: true,
    };

    const safety = evaluateSafety(profile, []);
    const exposures: ExposureLog[] = Array.from(
      { length: Math.min(3, Math.max(1, historyCount)) },
      (_, idx) => ({
        sessionId: `sess_${idx}`,
        stageId: skillName,
        date: new Date().toISOString().slice(0, 10),
        rpe: idx === 0 ? rpe : 7,
        discomfortFlag: idx === 0 ? hadPain : false,
        targetsCompleted: idx === 0 ? cleanForm : true,
        missedTargetCount: idx === 0 && !cleanForm ? 1 : 0,
      })
    );

    const decision = evaluateProgression({
      stage,
      exposures,
      policy: progressionPolicy,
      daysSinceLastSession: 1,
    });

    return { safety, decision, exposuresCount: exposures.length };
  }, [hadPain, cleanForm, rpe, historyCount, skillName]);

  if (!isOpen) return null;

  const { decision, exposuresCount } = gateResult;
  const isAdvance = decision.action === 'progressDose';
  const isRegress =
    decision.action === 'stopExercise' ||
    decision.action === 'regressDose' ||
    decision.action === 'regressStage';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            {isRegress ? (
              <div className="w-10 h-10 rounded-2xl bg-red-50 text-[#ED1C24] flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
            ) : isAdvance ? (
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            )}
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Tendon-Safe Progression Gate
              </p>
              <h3 className="text-lg font-black text-slate-900">
                {isAdvance
                  ? 'Level-Up Gate Cleared!'
                  : isRegress
                  ? 'Safety Hold & Volume Reduction'
                  : "Why You Didn't Level Up Yet"}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close progression explainer"
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className={`p-4 rounded-2xl border mb-4 ${
            isRegress
              ? 'bg-red-50 border-red-200 text-red-900'
              : isAdvance
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <p className="text-xs font-extrabold uppercase tracking-wide mb-1">
            {decision.action === 'progressDose'
              ? 'Progression Ready'
              : decision.action === 'stopExercise'
              ? 'Pain / Discomfort Guard'
              : 'Holding Current Stage'}
          </p>
          <p className="text-sm font-medium leading-relaxed">{decision.text}</p>
        </div>

        {/* Gate Checklist */}
        <div className="space-y-2.5 mb-5">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xs font-bold text-slate-700">1. Joint &amp; Tendon Pain Gate</span>
            <span className={`text-xs font-extrabold ${hadPain ? 'text-[#ED1C24]' : 'text-emerald-600'}`}>
              {hadPain ? 'BLOCKED (Pain Flagged)' : 'CLEAR'}
            </span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xs font-bold text-slate-700">2. Clean-Form Exposures</span>
            <span className="text-xs font-extrabold text-slate-900">
              {exposuresCount} / {progressionPolicy.exposuresRequired} sessions
            </span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-xs font-bold text-slate-700">3. Strain / RPE Check (&lt; {progressionPolicy.rpeHigh})</span>
            <span className={`text-xs font-extrabold ${rpe >= progressionPolicy.rpeHigh ? 'text-amber-600' : 'text-emerald-600'}`}>
              RPE {rpe} {rpe >= progressionPolicy.rpeHigh ? '(High Strain)' : '(Optimal)'}
            </span>
          </div>
        </div>

        {/* Interactive Post-Session Check-in */}
        <div className="p-3.5 rounded-2xl border border-slate-200 bg-white space-y-3 mb-5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            Adjust Your Session Check-In
          </p>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Sharp joint/tendon pain?</span>
            <button
              type="button"
              onClick={() => setHadPain((v) => !v)}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                hadPain ? 'bg-[#ED1C24] text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {hadPain ? 'Yes (Pain)' : 'No Pain'}
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Clean form on all reps?</span>
            <button
              type="button"
              onClick={() => setCleanForm((v) => !v)}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                cleanForm ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {cleanForm ? 'Clean Form' : 'Form Broke'}
            </button>
          </div>
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>Session Effort (RPE)</span>
              <span className="font-extrabold">{rpe}/10</span>
            </div>
            <input
              type="range"
              min={4}
              max={10}
              value={rpe}
              onChange={(e) => setRpe(Number(e.target.value))}
              aria-label="Session Effort RPE"
              className="w-full accent-[#ED1C24]"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
            <Flame className="w-4 h-4 text-[#ED1C24]" />
            {streakDays} day streak
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#111111] text-white text-xs font-extrabold cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
