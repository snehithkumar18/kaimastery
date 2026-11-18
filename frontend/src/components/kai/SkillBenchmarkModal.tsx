import React, { useState, useEffect, useRef } from 'react';
import type { SkillLadderItem } from '../../types';
import { getHunterRank } from '../../content/hunterRank';
import { audioEngine } from '../../lib/audioEngine';
import {
  Award,
  CheckCircle2,
  X,
  Play,
  RotateCcw,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface SkillBenchmarkModalProps {
  skill: SkillLadderItem;
  nextSkill?: SkillLadderItem;
  onSuccess: (skillId: string, nextSkillId?: string) => void;
  onClose: () => void;
}

export const SkillBenchmarkModal: React.FC<SkillBenchmarkModalProps> = ({
  skill,
  nextSkill,
  onSuccess,
  onClose
}) => {
  const hunterRank = getHunterRank(skill.level);
  const targetVal = skill.testBenchmark.target;
  const isSeconds = skill.testBenchmark.type === 'seconds';

  const [state, setState] = useState<'idle' | 'countdown' | 'active' | 'success' | 'failed'>('idle');
  const [countdownNum, setCountdownNum] = useState(3);
  const [score, setScore] = useState(0);
  const timerRef = useRef<any>(null);

  // Active attempt timer
  useEffect(() => {
    if (state === 'active') {
      if (isSeconds) {
        timerRef.current = setInterval(() => {
          setScore((prev) => {
            const next = prev + 1;
            audioEngine.playMetronomeTick(next % 5 === 0);
            return next;
          });
        }, 1000);
      }
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state, isSeconds]);

  // 3-2-1 Countdown before attempt
  const handleStartAttempt = () => {
    setState('countdown');
    setCountdownNum(3);
    setScore(0);
    audioEngine.playCountdownTick(false);

    let count = 3;
    const interval = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdownNum(count);
        audioEngine.playCountdownTick(false);
      } else {
        clearInterval(interval);
        audioEngine.playCountdownTick(true);
        audioEngine.speakKai('Go!');
        setState('active');
      }
    }, 900);
  };

  const handleFinishAttempt = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    if (score >= targetVal) {
      setState('success');
      audioEngine.playRankUpFanfare();
      audioEngine.speakKai(`Breakthrough verified! Level ${skill.level} mastered. Rank ${hunterRank.rank} unlocked.`);
    } else {
      setState('failed');
      audioEngine.playTone(330, 0.25, 'sawtooth');
      audioEngine.speakKai('Keep forging the tendons. You are getting closer.');
    }
  };

  const handleManualIncrement = (amount: number) => {
    setScore((prev) => Math.max(0, prev + amount));
    audioEngine.playTone(700, 0.08, 'sine');
  };

  const handleClaimReward = () => {
    onSuccess(skill.id, nextSkill?.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md p-6 text-center space-y-4 shadow-2xl border-2 border-purple-200 relative overflow-hidden my-auto">
        
        {/* Subtle Ambient Glow */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 bg-purple-400/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* STATE 1: IDLE / BRIEFING */}
        {state === 'idle' && (
          <div className="space-y-4 pt-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#7C3AED] to-[#A855F7] text-white flex items-center justify-center mx-auto shadow-lg shadow-purple-500/25">
              <Award className="w-7 h-7" />
            </div>

            <div>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <span className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${hunterRank.badgeBg}`}>
                  RANK {hunterRank.rank}: {hunterRank.title}
                </span>
              </div>
              <h3 className="text-xl font-black text-slate-900">
                Official Benchmark Test
              </h3>
              <p className="text-xs text-purple-700 font-extrabold mt-0.5">
                Level {skill.level}: {skill.name}
              </p>
            </div>

            {/* Target Criteria Card */}
            <div className="p-4 rounded-2xl bg-[#F8F7FD] border-2 border-purple-100 space-y-2 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Mastery Threshold
                </span>
                <span className="text-xs font-black text-[#7C3AED] bg-purple-100 px-2 py-0.5 rounded-full">
                  {targetVal} {skill.testBenchmark.type.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                {skill.testBenchmark.instructions}
              </p>

              <div className="pt-2 border-t border-purple-100/80">
                <span className="text-[10px] font-bold text-slate-500 block mb-1">Strict Form Criteria:</span>
                {skill.formCriteria.slice(0, 2).map((crit, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-600 font-medium">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span>{crit}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Launch Attempt Button */}
            <button
              type="button"
              onClick={handleStartAttempt}
              className="w-full py-4 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#6D28D9] to-[#8B5CF6] text-white font-black text-sm tracking-wide shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 hover:opacity-95 active:scale-95 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>START OFFICIAL ATTEMPT</span>
            </button>
          </div>
        )}

        {/* STATE 2: 3-2-1 COUNTDOWN */}
        {state === 'countdown' && (
          <div className="py-12 space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-[#7C3AED] block animate-pulse">
              PREPARE FORM
            </span>
            <div className="text-6xl font-black text-slate-900 animate-ping duration-700">
              {countdownNum}
            </div>
            <p className="text-xs text-slate-400 font-bold">
              Lock in your position...
            </p>
          </div>
        )}

        {/* STATE 3: LIVE ACTIVE ATTEMPT */}
        {state === 'active' && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between px-2">
              <span className="text-[10px] font-black uppercase text-purple-600 animate-pulse">
                ● ATTEMPT IN PROGRESS
              </span>
              <span className="text-xs font-mono font-bold text-slate-400">
                Target: {targetVal} {skill.testBenchmark.type}
              </span>
            </div>

            {/* Big Circular Counter */}
            <div className={`p-8 rounded-3xl border-2 transition-all flex flex-col items-center justify-center ${
              score >= targetVal
                ? 'bg-emerald-50 border-emerald-400 text-emerald-900 shadow-lg shadow-emerald-500/20'
                : 'bg-purple-50/60 border-purple-200 text-slate-900'
            }`}>
              <span className="text-5xl font-black tracking-tight font-mono">
                {score}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1">
                {skill.testBenchmark.type} {score >= targetVal ? '✓ BENCHMARK CLEARED!' : ''}
              </span>
            </div>

            {/* Manual rep increment buttons (for reps mode) */}
            {!isSeconds && (
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleManualIncrement(-1)}
                  className="w-12 h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-lg cursor-pointer"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => handleManualIncrement(1)}
                  className="w-20 h-12 rounded-2xl bg-[#7C3AED] text-white font-black text-xl shadow-md cursor-pointer"
                >
                  +1 Rep
                </button>
              </div>
            )}

            {/* Finish Attempt Button */}
            <button
              type="button"
              onClick={handleFinishAttempt}
              className={`w-full py-3.5 rounded-full font-black text-sm transition-all shadow-lg cursor-pointer ${
                score >= targetVal
                  ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                  : 'bg-slate-900 text-white shadow-slate-900/20'
              }`}
            >
              {score >= targetVal ? 'FINISH & CLAIM BREAKTHROUGH ✓' : 'END ATTEMPT'}
            </button>
          </div>
        )}

        {/* STATE 4: SUCCESS / BREAKTHROUGH CELEBRATION */}
        {state === 'success' && (
          <div className="space-y-4 pt-2 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xl">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <span className="px-3 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider inline-block mb-1">
                BENCHMARK CONQUERED!
              </span>
              <h3 className="text-xl font-black text-slate-900">
                {skill.name} Verified
              </h3>
              <p className="text-xs text-slate-600 font-bold mt-1">
                You performed {score} {skill.testBenchmark.type} (Target: {targetVal}).
              </p>
            </div>

            {/* Reward Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 border-2 border-purple-200/90 text-left space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#6D28D9] flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>XP & Rank Advancement:</span>
                </span>
                <span className="text-xs font-black text-amber-600 bg-amber-100 px-2.5 py-0.5 rounded-full">
                  +300 XP
                </span>
              </div>

              {nextSkill ? (
                <div className="pt-2 border-t border-purple-200 flex items-center justify-between text-xs font-bold text-slate-800">
                  <span>Next Unlocked:</span>
                  <span className="text-[#7C3AED] font-black">
                    Level {nextSkill.level}: {nextSkill.name} →
                  </span>
                </div>
              ) : (
                <div className="pt-2 border-t border-purple-200 text-xs font-black text-amber-600">
                  👑 Grandmaster of Calisthenics Achieved!
                </div>
              )}
            </div>

            {/* Claim Reward Button */}
            <button
              type="button"
              onClick={handleClaimReward}
              className="w-full py-4 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white font-black text-sm shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 cursor-pointer hover:opacity-95"
            >
              <span>CLAIM REWARD & ADVANCE LEVEL</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STATE 5: FAILED / KEEP TRAINING */}
        {state === 'failed' && (
          <div className="space-y-4 pt-2">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <RotateCcw className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900">
                Almost There, Warrior
              </h3>
              <p className="text-xs text-slate-600 font-medium mt-1">
                You logged {score} {skill.testBenchmark.type} (Target: {targetVal}).
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-left">
              <span className="text-[10px] font-black uppercase text-amber-900 block mb-1">
                Kai Sensei Tip:
              </span>
              <p className="text-xs text-amber-950 font-medium">
                Tendons adapt 3 times slower than muscles. Return to your Foundation workouts for 3 sessions before retesting.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleStartAttempt}
                className="flex-1 py-3 rounded-xl bg-purple-600 text-white font-bold text-xs hover:bg-purple-700 cursor-pointer"
              >
                Retry Test
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 cursor-pointer"
              >
                Back to Training
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default SkillBenchmarkModal;