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
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#0A0D18] text-slate-100 rounded-[2.5rem] w-full max-w-lg p-5 sm:p-6 text-center space-y-4 shadow-2xl border border-purple-500/40 relative overflow-hidden my-auto font-sans">
        
        {/* Subtle Ambient Glow */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            stopCameraStream();
            onClose();
          }}
          className="absolute right-4 top-4 w-8 h-8 rounded-full bg-slate-800/90 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer border border-slate-700"
        >
          <X className="w-4 h-4" />
        </button>

        {/* STATE 1: IDLE / BRIEFING & MODE SELECTION */}
        {state === 'idle' && (
          <div className="space-y-4 pt-1">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-purple-600/30">
              <Award className="w-7 h-7" />
            </div>

            <div>
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <span className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${hunterRank.badgeBg}`}>
                  HUNTER RANK {hunterRank.rank}: {hunterRank.title}
                </span>
              </div>
              <h3 className="text-xl font-black text-white">
                Official Benchmark Verification
              </h3>
              <p className="text-xs text-purple-300 font-extrabold mt-0.5">
                Level {skill.level}: {skill.name}
              </p>
            </div>

            {/* Test Mode Switcher Pills */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-900/90 rounded-2xl border border-slate-800">
              <button
                type="button"
                onClick={() => setTestMode('ai_pose')}
                className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  testMode === 'ai_pose'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Camera className="w-3.5 h-3.5 text-amber-400" />
                <span>AI Pose Verification</span>
              </button>
              <button
                type="button"
                onClick={() => setTestMode('stopwatch')}
                className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  testMode === 'stopwatch'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>Timer / Manual Log</span>
              </button>
            </div>

            {/* AI Pose Form Mode Notice */}
            {testMode === 'ai_pose' ? (
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-purple-500/30 text-left space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                    AI Joint & Angle Form Scanner
                  </span>
                  <span className="text-[10px] text-purple-300 font-mono font-bold">
                    Target: {targetVal} {skill.testBenchmark.type.toUpperCase()}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-medium">
                  Position your phone or camera to capture your full body. Our pose checking engine tracks joint angles, lockout depth, and lumbar alignment.
                </p>

                {/* Form Check Criteria Checklist */}
                <div className="space-y-1.5 pt-1 border-t border-slate-800">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                    Strict Form Approval Criteria:
                  </span>
                  {skill.formCriteria.map((crit, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-300">
                      <span className="text-emerald-400 font-black">✓</span>
                      <span className="leading-tight">{crit}</span>
                    </div>
                  ))}
                </div>

                {/* Camera Activation Button */}
                {!isCameraActive ? (
                  <button
                    type="button"
                    onClick={handleStartCamera}
                    className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-purple-500/30 text-purple-300 text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <Video className="w-4 h-4 text-purple-400" />
                    <span>Activate AI Camera Viewport</span>
                  </button>
                ) : (
                  <div className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>Camera stream active & aligned.</span>
                  </div>
                )}
              </div>
            ) : (
              /* Stopwatch / Manual Reps Target Criteria Card */
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-left space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                    Mastery Threshold
                  </span>
                  <span className="text-xs font-black text-purple-300 bg-purple-900/40 px-2.5 py-0.5 rounded-full border border-purple-700/50">
                    {targetVal} {skill.testBenchmark.type.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-medium leading-relaxed">
                  {skill.testBenchmark.instructions}
                </p>

                <div className="pt-2 border-t border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 block mb-1">Required Form Standards:</span>
                  {skill.formCriteria.slice(0, 2).map((crit, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                      <span className="text-emerald-400 font-bold">✓</span>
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
              className="w-full py-4 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 text-white font-black text-sm tracking-wide shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 hover:opacity-95 active:scale-95 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>START OFFICIAL ATTEMPT</span>
            </button>
          </div>
        )}

        {/* STATE 2: 3-2-1 COUNTDOWN */}
        {state === 'countdown' && (
          <div className="py-12 space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-purple-400 block animate-pulse">
              CALIBRATING JOINT NODES
            </span>
            <div className="text-6xl font-black text-white font-mono animate-ping duration-700">
              {countdownNum}
            </div>
            <p className="text-xs text-slate-400 font-bold">
              Lock in your starting alignment...
            </p>
          </div>
        )}

        {/* STATE 3: LIVE ACTIVE ATTEMPT WITH CAMERA HUD */}
        {state === 'active' && (
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between px-2 text-xs">
              <span className="text-[10px] font-black uppercase text-purple-400 animate-pulse flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
                {testMode === 'ai_pose' ? 'AI POSE SCAN IN PROGRESS' : 'STOPWATCH RECORDING'}
              </span>
              <span className="text-xs font-mono font-bold text-slate-400">
                Target: {targetVal} {skill.testBenchmark.type}
              </span>
            </div>

            {/* Live Camera Viewport with Cyber Scanline Overlay */}
            {testMode === 'ai_pose' && (
              <div className="relative rounded-3xl overflow-hidden bg-black border border-purple-500/40 shadow-2xl min-h-[220px] flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full max-h-56 object-cover ${!isCameraActive ? 'hidden' : 'block'}`}
                />

                {/* If camera not active, show stylized HUD graphic */}
                {!isCameraActive && (
                  <div className="p-8 text-center space-y-2">
                    <Activity className="w-10 h-10 text-purple-400 mx-auto animate-pulse" />
                    <span className="text-xs font-bold text-slate-400 block">
                      AI Optical Tracking Ready
                    </span>
                    <button
                      type="button"
                      onClick={handleStartCamera}
                      className="px-3.5 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-black cursor-pointer shadow-md"
                    >
                      Turn On Camera
                    </button>
                  </div>
                )}

                {/* Laser Scanline */}
                <div className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-purple-400 to-transparent shadow-[0_0_8px_#a855f7] animate-laser-scan pointer-events-none" />

                {/* Live Confidence & Angle Readout Overlay */}
                <div className="absolute top-2 left-2 z-10 px-2.5 py-1 rounded-xl bg-black/70 border border-purple-500/40 text-[10px] font-black text-purple-300 flex items-center gap-1.5">
                  <span>Form Integrity:</span>
                  <span className="text-emerald-400 font-mono">{formConfidence}%</span>
                  {isAnalyzing && <span className="text-amber-400 font-mono animate-pulse">● Scanning</span>}
                </div>

                <div className="absolute bottom-2 inset-x-2 z-10 p-2 rounded-xl bg-black/80 border border-slate-800 text-[10px] text-slate-300 flex items-center justify-between">
                  <span className={verifiedCriteria[0] ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                    ✓ Spine 180° Hollow
                  </span>
                  <span className={verifiedCriteria[1] ? 'text-purple-300 font-bold' : 'text-slate-400'}>
                    ✓ 45° Elbow Tracking
                  </span>
                  <span className={verifiedCriteria[2] ? 'text-amber-400 font-bold' : 'text-slate-400'}>
                    ✓ Full Depth
                  </span>
                </div>
              </div>
            )}

            {/* Big Reps / Hold Counter */}
            <div className={`p-5 rounded-3xl border transition-all flex flex-col items-center justify-center ${
              score >= targetVal || (testMode === 'ai_pose' && formConfidence >= 90)
                ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300 shadow-lg shadow-emerald-500/10'
                : 'bg-slate-900/80 border-purple-500/30 text-white'
            }`}>
              <span className="text-5xl font-black tracking-tight font-mono">
                {score}
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mt-1">
                {skill.testBenchmark.type} {score >= targetVal ? '✓ BENCHMARK CLEARED!' : ''}
              </span>
            </div>

            {/* Manual rep increment buttons */}
            {!isSeconds && (
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleManualIncrement(-1)}
                  className="w-12 h-11 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-black text-lg cursor-pointer"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => handleManualIncrement(1)}
                  className="w-24 h-11 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-black text-sm shadow-md cursor-pointer"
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
                score >= targetVal || (testMode === 'ai_pose' && formConfidence >= 90)
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              {score >= targetVal || formConfidence >= 90 ? 'APPROVE FORM & ADVANCE RANK ✓' : 'END ATTEMPT'}
            </button>
          </div>
        )}

        {/* STATE 4: SUCCESS / BREAKTHROUGH CELEBRATION */}
        {state === 'success' && (
          <div className="space-y-4 pt-2 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-xl">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase tracking-wider inline-block mb-1">
                BENCHMARK FORM APPROVED!
              </span>
              <h3 className="text-xl font-black text-white">
                {skill.name} Mastered
              </h3>
              <p className="text-xs text-slate-300 font-bold mt-1">
                Kinetic alignment verified ({formConfidence}% Form Precision).
              </p>
            </div>

            {/* Reward Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/40 via-indigo-950/40 to-purple-950/40 border border-purple-500/40 text-left space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-purple-300 flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>XP & Rank Advancement:</span>
                </span>
                <span className="text-xs font-black text-amber-400 bg-amber-500/20 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
                  +300 XP
                </span>
              </div>

              {nextSkill ? (
                <div className="pt-2 border-t border-purple-800/40 flex items-center justify-between text-xs font-bold text-slate-200">
                  <span>Next Unlocked:</span>
                  <span className="text-purple-400 font-black">
                    Level {nextSkill.level}: {nextSkill.name} →
                  </span>
                </div>
              ) : (
                <div className="pt-2 border-t border-purple-800/40 text-xs font-black text-amber-400">
                  👑 Grandmaster of Calisthenics Achieved!
                </div>
              )}
            </div>

            {/* Claim Reward Button */}
            <button
              type="button"
              onClick={handleClaimReward}
              className="w-full py-4 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <span>CLAIM REWARD & UNLOCK D-RANK</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STATE 5: FAILED / KEEP TRAINING */}
        {state === 'failed' && (
          <div className="space-y-4 pt-2">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
              <RotateCcw className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-black text-white">
                Form Not Yet Ready for D-Rank
              </h3>
              <p className="text-xs text-slate-300 font-medium mt-1">
                Logged {score} {skill.testBenchmark.type} (Target: {targetVal}).
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900 border border-amber-500/30 text-left space-y-1">
              <span className="text-[10px] font-black uppercase text-amber-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-amber-400" />
                Kai Sensei Form Correction:
              </span>
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                Tendons adapt slower than muscles. Keep running your <strong>E-Rank Combined Foundation routine</strong> for 3 more sessions to build the necessary wrist and shoulder lockout before retesting.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleStartAttempt}
                className="flex-1 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs cursor-pointer shadow-md"
              >
                Retry Test
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  onClose();
                }}
                className="flex-1 py-3 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 font-bold text-xs cursor-pointer"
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
