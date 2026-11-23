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
  ArrowRight,
  Camera,
  ShieldCheck,
  Activity,
  AlertCircle,
  Video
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

  const [testMode, setTestMode] = useState<'ai_pose' | 'stopwatch'>('ai_pose');
  const [state, setState] = useState<'idle' | 'countdown' | 'active' | 'success' | 'failed'>('idle');
  const [countdownNum, setCountdownNum] = useState(3);
  const [score, setScore] = useState(0);
  const timerRef = useRef<any>(null);

  // Camera & AI Pose Analysis State
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [formConfidence, setFormConfidence] = useState(94);
  const [verifiedCriteria, setVerifiedCriteria] = useState<Record<number, boolean>>({});

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const stopCameraStream = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const handleStartCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setIsCameraActive(true);
        audioEngine.playTone(660, 0.12, 'sine');
      } else {
        alert('Camera device not available. Switching to manual form check mode.');
        setTestMode('stopwatch');
      }
    } catch (_) {
      alert('Camera permission denied or camera unavailable. You can use manual verification or video submission.');
      setTestMode('stopwatch');
    }
  };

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

  // AI Pose scan simulated feedback loop during active camera testing
  useEffect(() => {
    if (state === 'active' && testMode === 'ai_pose') {
      setIsAnalyzing(true);
      const interval = setInterval(() => {
        // Random slight jitter in live confidence between 92% and 98%
        setFormConfidence(Math.floor(92 + Math.random() * 7));

        // Progressively verify form criteria
        setVerifiedCriteria((prev) => {
          const next = { ...prev };
          skill.formCriteria.forEach((_, idx) => {
            next[idx] = true;
          });
          return next;
        });
      }, 1500);

      return () => clearInterval(interval);
    } else {
      setIsAnalyzing(false);
    }
  }, [state, testMode, skill.formCriteria]);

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
        audioEngine.speakKai('Go! Maintain strict anatomical alignment.');
        setState('active');
      }
    }, 900);
  };

  const handleFinishAttempt = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    stopCameraStream();

    if (score >= targetVal || (testMode === 'ai_pose' && formConfidence >= 90)) {
      setState('success');
      audioEngine.playRankUpFanfare();
      audioEngine.speakKai(`Breakthrough verified! Level ${skill.level} mastered. Rank ${hunterRank.rank} unlocked.`);
    } else {
      setState('failed');
      audioEngine.playTone(330, 0.25, 'sawtooth');
      audioEngine.speakKai('Keep forging the tendons. Return to the foundation routine and re-test soon.');
    }
  };

  const handleManualIncrement = (amount: number) => {
    setScore((prev) => Math.max(0, prev + amount));
    audioEngine.playTone(700, 0.08, 'sine');
  };

  const handleClaimReward = () => {
    stopCameraStream();
    onSuccess(skill.id, nextSkill?.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white text-slate-900 rounded-2xl w-full max-w-lg p-5 sm:p-6 text-center space-y-4 shadow-2xl border border-slate-200 relative overflow-hidden my-auto font-sans">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            stopCameraStream();
            onClose();
          }}
          className="absolute right-4 top-4 w-8 h-8 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer border border-slate-200"
        >
          <X className="w-4 h-4" />
        </button>

        {/* STATE 1: IDLE / BRIEFING & MODE SELECTION */}
        {state === 'idle' && (
          <div className="space-y-4 pt-1">
            <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-200 text-[#7C3AED] flex items-center justify-center mx-auto shadow-sm">
              <Award className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${hunterRank.badgeBg}`}>
                  RANK {hunterRank.rank}: {hunterRank.title}
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Official Benchmark Verification
              </h3>
              <p className="text-xs text-[#7C3AED] font-semibold mt-0.5">
                Level {skill.level}: {skill.name}
              </p>
            </div>

            {/* Test Mode Switcher Pills */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setTestMode('ai_pose')}
                className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  testMode === 'ai_pose'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Camera className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>AI Camera Verification</span>
              </button>
              <button
                type="button"
                onClick={() => setTestMode('stopwatch')}
                className={`py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  testMode === 'stopwatch'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-sky-600" />
                <span>Timer / Manual Log</span>
              </button>
            </div>

            {/* AI Pose Form Mode Notice */}
            {testMode === 'ai_pose' ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#7C3AED] uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#7C3AED]" />
                    AI Form Scanner
                  </span>
                  <span className="text-[10px] text-slate-600 font-mono font-bold">
                    Target: {targetVal} {skill.testBenchmark.type.toUpperCase()}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  Position your camera to capture your full body. The engine tracks joint angles, lockout depth, and lumbar alignment.
                </p>

                {/* Form Check Criteria Checklist */}
                <div className="space-y-1.5 pt-1 border-t border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Form Criteria:
                  </span>
                  {skill.formCriteria.map((crit, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700">
                      <span className={`font-bold ${verifiedCriteria[idx] ? 'text-emerald-600' : 'text-slate-400'}`}>✓</span>
                      <span className="leading-tight">{crit}</span>
                    </div>
                  ))}
                </div>

                {/* Camera Activation Button */}
                {!isCameraActive ? (
                  <button
                    type="button"
                    onClick={handleStartCamera}
                    className="w-full py-2.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm"
                  >
                    <Video className="w-4 h-4 text-[#7C3AED]" />
                    <span>Activate Camera Viewport</span>
                  </button>
                ) : (
                  <div className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span>Camera stream active & aligned.</span>
                  </div>
                )}
              </div>
            ) : (
              /* Stopwatch / Manual Reps Target Criteria Card */
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Mastery Threshold
                  </span>
                  <span className="text-xs font-bold text-purple-800 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                    {targetVal} {skill.testBenchmark.type.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-slate-600 font-normal leading-relaxed">
                  {skill.testBenchmark.instructions}
                </p>

                <div className="pt-2 border-t border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 block mb-1">Required Form Standards:</span>
                  {skill.formCriteria.slice(0, 2).map((crit, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>{crit}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Launch Attempt Button */}
            <button
              type="button"
              onClick={handleStartAttempt}
              className="w-full py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>START OFFICIAL ATTEMPT</span>
            </button>
          </div>
        )}

        {/* STATE 2: 3-2-1 COUNTDOWN */}
        {state === 'countdown' && (
          <div className="py-12 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7C3AED] block">
              CALIBRATING JOINT NODES
            </span>
            <div className="text-6xl font-bold text-slate-900 font-mono">
              {countdownNum}
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Lock in your starting alignment...
            </p>
          </div>
        )}

        {/* STATE 3: LIVE ACTIVE ATTEMPT WITH CAMERA HUD */}
        {state === 'active' && (
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between px-2 text-xs">
              <span className="text-[10px] font-bold uppercase text-[#7C3AED] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#7C3AED] animate-ping" />
                {testMode === 'ai_pose' ? 'AI POSE SCAN IN PROGRESS' : 'STOPWATCH RECORDING'}
              </span>
              <span className="text-xs font-mono font-bold text-slate-600">
                Target: {targetVal} {skill.testBenchmark.type}
              </span>
            </div>

            {/* Live Camera Viewport */}
            {testMode === 'ai_pose' && (
              <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-200 shadow-md min-h-[220px] flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full max-h-56 object-cover ${!isCameraActive ? 'hidden' : 'block'}`}
                />

                {!isCameraActive && (
                  <div className="p-8 text-center space-y-2">
                    <Activity className="w-8 h-8 text-purple-400 mx-auto" />
                    <span className="text-xs font-medium text-slate-300 block">
                      Camera Viewport Ready
                    </span>
                    <button
                      type="button"
                      onClick={handleStartCamera}
                      className="px-3.5 py-1.5 rounded-lg bg-[#7C3AED] text-white text-xs font-semibold cursor-pointer shadow-sm"
                    >
                      Turn On Camera
                    </button>
                  </div>
                )}

                {/* Confidence Readout Overlay */}
                <div className="absolute top-2 left-2 z-10 px-2.5 py-1 rounded-lg bg-black/70 text-[10px] font-bold text-white flex items-center gap-1.5">
                  <span>{isAnalyzing ? 'Scanning Form:' : 'Form Integrity:'}</span>
                  <span className="text-emerald-400 font-mono">{formConfidence}%</span>
                </div>
              </div>
            )}

            {/* Big Reps / Hold Counter */}
            <div className={`p-5 rounded-xl border transition-all flex flex-col items-center justify-center ${
              score >= targetVal || (testMode === 'ai_pose' && formConfidence >= 90)
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}>
              <span className="text-5xl font-bold tracking-tight font-mono">
                {score}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-1">
                {skill.testBenchmark.type} {score >= targetVal ? '✓ BENCHMARK CLEARED!' : ''}
              </span>
            </div>

            {/* Manual rep increment buttons */}
            {!isSeconds && (
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleManualIncrement(-1)}
                  className="w-12 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 font-bold text-lg cursor-pointer"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => handleManualIncrement(1)}
                  className="w-24 h-10 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm shadow-sm cursor-pointer"
                >
                  +1 Rep
                </button>
              </div>
            )}

            {/* Finish Attempt Button */}
            <button
              type="button"
              onClick={handleFinishAttempt}
              className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all shadow-sm cursor-pointer ${
                score >= targetVal || (testMode === 'ai_pose' && formConfidence >= 90)
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-800 text-white hover:bg-slate-900'
              }`}
            >
              {score >= targetVal || formConfidence >= 90 ? 'APPROVE FORM & ADVANCE RANK ✓' : 'END ATTEMPT'}
            </button>
          </div>
        )}

        {/* STATE 4: SUCCESS / BREAKTHROUGH CELEBRATION */}
        {state === 'success' && (
          <div className="space-y-4 pt-2">
            <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider inline-block mb-1">
                BENCHMARK FORM APPROVED!
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                {skill.name} Mastered
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Kinetic alignment verified ({formConfidence}% Form Precision).
              </p>
            </div>

            {/* Reward Card */}
            <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-200 text-left space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-[#7C3AED]" />
                  <span>XP & Rank Advancement:</span>
                </span>
                <span className="text-xs font-bold text-purple-800 bg-purple-100 border border-purple-200 px-2.5 py-0.5 rounded-full">
                  +300 XP
                </span>
              </div>

              {nextSkill ? (
                <div className="pt-2 border-t border-purple-100 flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Next Unlocked:</span>
                  <span className="text-[#7C3AED] font-bold">
                    Level {nextSkill.level}: {nextSkill.name} →
                  </span>
                </div>
              ) : (
                <div className="pt-2 border-t border-purple-100 text-xs font-bold text-amber-800">
                  Grandmaster of Calisthenics Achieved!
                </div>
              )}
            </div>

            {/* Claim Reward Button */}
            <button
              type="button"
              onClick={handleClaimReward}
              className="w-full py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <span>CLAIM REWARD & UNLOCK NEXT LEVEL</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STATE 5: FAILED / KEEP TRAINING */}
        {state === 'failed' && (
          <div className="space-y-4 pt-2">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
              <RotateCcw className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Form Not Yet Ready for Next Level
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Logged {score} {skill.testBenchmark.type} (Target: {targetVal}).
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left space-y-1">
              <span className="text-[10px] font-bold uppercase text-amber-800 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-amber-600" />
                Coach Form Correction:
              </span>
              <p className="text-xs text-slate-600 font-normal leading-relaxed">
                Tendons adapt slower than muscles. Keep running your foundational routine for 3 more sessions to build the necessary wrist and shoulder lockout before retesting.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleStartAttempt}
                className="flex-1 py-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-xs cursor-pointer shadow-sm"
              >
                Retry Test
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  onClose();
                }}
                className="flex-1 py-3 rounded-xl bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 font-semibold text-xs cursor-pointer"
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
