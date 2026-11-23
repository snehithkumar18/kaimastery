import React, { useState } from 'react';
import type { AssessmentTest, TestResult, StageAssignment } from '../../domain/models/types';
import { assignStage } from '../../domain/engine/progression';
import { getStages, getSkills } from '../../content';
import { CheckCircle, AlertTriangle, ShieldAlert, Award, X } from 'lucide-react';

interface AssessmentModalProps {
  tests: AssessmentTest[];
  isOpen: boolean;
  onClose: () => void;
  onAssessmentCompleted: (assignment: StageAssignment, results: TestResult[]) => void;
}

export const AssessmentModal: React.FC<AssessmentModalProps> = ({
  tests,
  isOpen,
  onClose,
  onAssessmentCompleted
}) => {
  const [currentTestIndex, setCurrentTestIndex] = useState(0);
  const [results, setResults] = useState<Record<string, { value: number; cleanForm: boolean }>>({
    test_dead_hang_30s: { value: 35, cleanForm: true },
    test_scap_shrugs_8: { value: 8, cleanForm: true },
    test_inverted_rows_10: { value: 10, cleanForm: true },
    test_pullup_negative_5s: { value: 4, cleanForm: true },
    test_strict_pullup_1: { value: 0, cleanForm: false }
  });
  const [finalAssignment, setFinalAssignment] = useState<StageAssignment | null>(null);

  if (!isOpen) return null;

  const currentTest = tests[currentTestIndex];

  const handlePainTrigger = () => {
    const painResult: TestResult = {
      testId: currentTest.id,
      value: 0,
      status: 'done',
      cleanForm: false,
      painDuringTest: true,
      recordedAt: new Date().toISOString()
    };
    const skill = getSkills()[0];
    const stages = getStages('first_pull_up');
    const assignment = assignStage({
      skill,
      stages,
      profile: {
        goalSkillId: 'first_pull_up',
        experience: 'new',
        daysPerWeek: 3,
        minutesPerSession: 30,
        equipment: ['pullUpBar', 'lowBar', 'floor', 'wall'],
        preferredDays: [1, 3, 5],
        safety: {
          hasCurrentPain: false,
          hasMedicalRestriction: false,
          advisedToAvoidMovement: false
        }
      },
      results: [painResult]
    });
    setFinalAssignment(assignment);
  };

  const calculateAssignment = () => {
    const formattedResults: TestResult[] = Object.entries(results).map(([testId, r]) => ({
      testId,
      value: r.value,
      cleanForm: r.cleanForm,
      status: 'done',
      painDuringTest: false,
      recordedAt: new Date().toISOString()
    }));

    const skill = getSkills()[0];
    const stages = getStages('first_pull_up');
    const assignment = assignStage({
      skill,
      stages,
      profile: {
        goalSkillId: 'first_pull_up',
        experience: 'new',
        daysPerWeek: 3,
        minutesPerSession: 30,
        equipment: ['pullUpBar', 'lowBar', 'floor', 'wall'],
        preferredDays: [1, 3, 5],
        safety: {
          hasCurrentPain: false,
          hasMedicalRestriction: false,
          advisedToAvoidMovement: false
        }
      },
      results: formattedResults
    });

    setFinalAssignment(assignment);
    onAssessmentCompleted(assignment, formattedResults);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto border border-slate-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!finalAssignment ? (
          <div>
            {/* Header */}
            <div className="mb-4">
              <span className="text-[11px] font-bold text-[#7C3AED] uppercase tracking-wider">
                Kai Assessment Engine • Test {currentTestIndex + 1} of {tests.length}
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-1">
                {currentTest.name}
              </h3>
            </div>

            {/* Test Details */}
            <div className="space-y-4 mb-6">
              <div className="p-4 rounded-2xl bg-[#F6F5FC] border border-purple-100/60">
                <span className="text-xs font-bold text-[#6D28D9] block mb-1">
                  Instructions:
                </span>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {currentTest.instructions}
                </p>
                <p className="text-[11px] text-slate-500 mt-2 font-medium">
                  <span className="font-bold">Safe Exit:</span> {currentTest.safeExit}
                </p>
              </div>

              {/* Value Input Stepper */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <label className="text-xs font-bold text-slate-700 block mb-2">
                  Your Clean Result ({currentTest.unit})
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      const cur = results[currentTest.id]?.value || 0;
                      setResults({
                        ...results,
                        [currentTest.id]: {
                          ...results[currentTest.id],
                          value: Math.max(0, cur - (currentTest.unit === 'seconds' ? 5 : 1))
                        }
                      });
                    }}
                    className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 font-extrabold text-lg hover:bg-slate-200 cursor-pointer"
                  >
                    -
                  </button>
                  <div className="flex-1 text-center font-black text-2xl text-slate-900">
                    {results[currentTest.id]?.value || 0}{' '}
                    <span className="text-xs font-semibold text-slate-400">
                      {currentTest.unit}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      const cur = results[currentTest.id]?.value || 0;
                      setResults({
                        ...results,
                        [currentTest.id]: {
                          ...results[currentTest.id],
                          value: cur + (currentTest.unit === 'seconds' ? 5 : 1)
                        }
                      });
                    }}
                    className="w-12 h-12 rounded-xl bg-[#7C3AED] text-white font-extrabold text-lg hover:bg-[#6D28D9] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Clean Form Toggle */}
              <label className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={results[currentTest.id]?.cleanForm ?? true}
                  onChange={(e) =>
                    setResults({
                      ...results,
                      [currentTest.id]: {
                        ...results[currentTest.id],
                        cleanForm: e.target.checked
                      }
                    })
                  }
                  className="w-4 h-4 text-[#7C3AED] rounded"
                />
                <span className="text-xs font-semibold text-slate-700">
                  Clean form without kipping or momentum
                </span>
              </label>

              {/* Red Discomfort Safety Button */}
              <button
                onClick={handlePainTrigger}
                className="w-full py-2.5 rounded-xl border border-rose-200 text-rose-600 text-xs font-bold flex items-center justify-center gap-2 hover:bg-rose-50 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Something Hurts or Impinges</span>
              </button>
            </div>

            {/* Stepper Navigation */}
            <div className="flex items-center gap-3">
              {currentTestIndex > 0 && (
                <button
                  onClick={() => setCurrentTestIndex(currentTestIndex - 1)}
                  className="px-5 py-3.5 rounded-full border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Previous
                </button>
              )}
              {currentTestIndex < tests.length - 1 ? (
                <button
                  onClick={() => setCurrentTestIndex(currentTestIndex + 1)}
                  className="flex-1 py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer shadow-sm"
                >
                  Next Benchmark
                </button>
              ) : (
                <button
                  onClick={calculateAssignment}
                  className="flex-1 py-3.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white text-xs font-bold shadow-lg shadow-purple-600/30 cursor-pointer"
                >
                  Calculate My Starting Rank
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Results Display Screen */
          <div className="space-y-4">
            {finalAssignment.status === 'blocked' ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-black text-slate-900">
                  Joint Protection Triggered
                </h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto mt-2 leading-relaxed">
                  Kai's progression engine prioritizes tendon health. Discomfort was detected, so standard progression is paused until joint recovery.
                </p>
              </div>
            ) : (
              <div>
                <div className="text-center py-2">
                  <div className="w-16 h-16 rounded-full bg-purple-100 text-[#7C3AED] flex items-center justify-center mx-auto mb-3 shadow-md shadow-purple-500/10">
                    <Award className="w-8 h-8" />
                  </div>
                  <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-slate-900 text-white uppercase tracking-wider">
                    {finalAssignment.stageId?.replace(/_/g, ' ').toUpperCase()}
                  </span>
                  <h3 className="text-2xl font-black text-slate-900 mt-2">
                    Rank Assigned!
                  </h3>
                </div>

                <div className="bg-[#F8F7FD] p-4 rounded-2xl border border-purple-100 mt-3 space-y-2">
                  <span className="text-xs font-bold text-[#6D28D9] block">
                    Engine Reasoning & Proof:
                  </span>
                  <ul className="space-y-1.5">
                    {finalAssignment.reasons.map((r, i) => (
                      <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span>{r.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold mt-4 cursor-pointer shadow-sm"
            >
              Done & Return to Dojo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
