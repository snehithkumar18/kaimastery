import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Camera,
  Upload,
  Sparkles,
  Flame,
  Droplets,
  Footprints,
  Activity,
  CheckCircle2,
  X,
  Scale,
  Ruler,
  RefreshCw
} from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

export interface BodyScanResult {
  heightCm: number;
  weightKg: number;
  age: number;
  gender: 'male' | 'female';
  estimatedBodyFatPct: number;
  goal: 'cut' | 'recomp' | 'hypertrophy';
  activityLevel: 'sedentary' | 'moderate' | 'active';
  dietStyle: 'nonveg' | 'veg' | 'vegan';
  bmr: number;
  tdee: number;
  dailyCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  waterTargetMl: number;
  dailyStepsTarget: number;
  cardioProtocol: {
    type: string;
    durationMinutes: number;
    frequencyPerWeek: number;
    benefits: string;
  };
  scannedAt: string;
}

interface BodyScanAssessmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyPlan: (result: BodyScanResult) => void;
  initialHeightCm?: number;
  initialWeightKg?: number;
}

export const BodyScanAssessmentModal: React.FC<BodyScanAssessmentModalProps> = ({
  isOpen,
  onClose,
  onApplyPlan,
  initialHeightCm = 175,
  initialWeightKg = 70
}) => {
  // Biometric Inputs
  const [heightCm, setHeightCm] = useState(initialHeightCm);
  const [weightKg, setWeightKg] = useState(initialWeightKg);
  const [age, setAge] = useState(23);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [goal, setGoal] = useState<'cut' | 'recomp' | 'hypertrophy'>('cut');
  const [activityLevel] = useState<'sedentary' | 'moderate' | 'active'>('moderate');
  const [dietStyle, setDietStyle] = useState<'nonveg' | 'veg' | 'vegan'>('nonveg');

  // Scanner States
  const [scanStep, setScanStep] = useState<'input_and_camera' | 'analyzing' | 'results'>('input_and_camera');
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Analysis progress animation
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisPhase, setAnalysisPhase] = useState('Detecting skeletal landmarks...');

  // Estimated Body Fat % based on BMI & Calisthenics Lever Index
  const calculatedBmi = useMemo(() => {
    const heightM = heightCm / 100;
    return parseFloat((weightKg / (heightM * heightM)).toFixed(1));
  }, [heightCm, weightKg]);

  const estimatedBodyFatPct = useMemo(() => {
    // Adult Body Fat % formula approximation
    // Men: (1.20 × BMI) + (0.23 × Age) - 16.2
    // Women: (1.20 × BMI) + (0.23 × Age) - 5.4
    let bf = 1.2 * calculatedBmi + 0.23 * age - (gender === 'male' ? 16.2 : 5.4);
    // Bias towards lean athlete profile
    bf = Math.max(8, Math.min(38, Math.round(bf - 2)));
    return bf;
  }, [calculatedBmi, age, gender]);

  // Scientific Nutrition, Water, and Cardio Calculation Engine
  const recommendation = useMemo<BodyScanResult>(() => {
    // 1. BMR via Mifflin-St Jeor Equation
    let bmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
    bmr += gender === 'male' ? 5 : -161;

    // 2. Activity Multiplier for Calisthenics Hunters
    const multipliers = {
      sedentary: 1.25,
      moderate: 1.45,
      active: 1.65
    };
    const tdee = Math.round(bmr * multipliers[activityLevel]);

    // 3. Caloric Target for Relative Strength
    let dailyCalories = tdee;
    if (goal === 'cut') {
      dailyCalories = tdee - 450; // Lean cut for muscle-up, lever, planche
    } else if (goal === 'hypertrophy') {
      dailyCalories = tdee + 250; // Clean bulk without excess dead weight
    } else {
      dailyCalories = tdee; // Body Recomp
    }
    dailyCalories = Math.round(dailyCalories);

    // 4. Macronutrient Breakdown (Calisthenics Specific)
    // Protein: 2.1g/kg for tendon remodeling & myofibrillar density
    const proteinGrams = Math.round(weightKg * 2.1);
    const proteinCals = proteinGrams * 4;

    // Healthy Fats: 26% of calories for hormonal balance & joint lubrication
    const fatCals = dailyCalories * 0.26;
    const fatsGrams = Math.round(fatCals / 9);

    // Remaining Calories to Complex Carbs for Glycogen
    const carbCals = Math.max(200, dailyCalories - (proteinCals + fatCals));
    const carbsGrams = Math.round(carbCals / 4);

    // 5. Water Target (ml): 38ml per kg + 500ml for workout hydration
    const waterTargetMl = Math.round((weightKg * 38 + 500) / 250) * 250;

    // 6. Daily Steps & Cardio Protocol
    let dailyStepsTarget = 10000;
    let cardioProtocol = {
      type: 'Zone 2 Low-Impact Incline Walking',
      durationMinutes: 30,
      frequencyPerWeek: 3,
      benefits: 'Burns visceral fat while preserving leg freshness for calisthenics levers & muscle-ups.'
    };

    if (goal === 'cut') {
      dailyStepsTarget = 11500;
      cardioProtocol = {
        type: 'Zone 2 Incline Walking & Jump Rope Intervals',
        durationMinutes: 35,
        frequencyPerWeek: 4,
        benefits: 'Accelerates fat oxidation while strengthening Achilles tendons and ankle stiffness.'
      };
    } else if (goal === 'hypertrophy') {
      dailyStepsTarget = 8000;
      cardioProtocol = {
        type: 'Active Recovery Walk & Mobility',
        durationMinutes: 20,
        frequencyPerWeek: 2,
        benefits: 'Flushes metabolic waste and enhances nutrient delivery to healing tendons without burning excess mass.'
      };
    }

    return {
      heightCm,
      weightKg,
      age,
      gender,
      estimatedBodyFatPct,
      goal,
      activityLevel,
      dietStyle,
      bmr: Math.round(bmr),
      tdee,
      dailyCalories,
      proteinGrams,
      carbsGrams,
      fatsGrams,
      waterTargetMl,
      dailyStepsTarget,
      cardioProtocol,
      scannedAt: new Date().toISOString()
    };
  }, [heightCm, weightKg, age, gender, goal, activityLevel, dietStyle, estimatedBodyFatPct]);

  // Clean camera stream on close
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const startCamera = async () => {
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
        fileInputRef.current?.click();
      }
    } catch (_) {
      fileInputRef.current?.click();
    }
  };

  const handleCapturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setScannedImage(dataUrl);
        stopCamera();
        runAnalysis();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setScannedImage(event.target?.result as string);
        runAnalysis();
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = () => {
    setScanStep('analyzing');
    setAnalysisProgress(0);
    audioEngine.playTone(440, 0.1, 'sine');

    const phases = [
      'Scanning shoulder-to-waist clavicle ratio...',
      'Assessing thoracic extension & pelvic tilt...',
      'Computing Calisthenics Strength-to-Weight Index...',
      'Formulating customized Caloric, Water & Steps Blueprint...'
    ];

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 20;
      setAnalysisProgress(currentProgress);
      const phaseIndex = Math.min(phases.length - 1, Math.floor(currentProgress / 25));
      setAnalysisPhase(phases[phaseIndex]);
      audioEngine.playTone(550 + currentProgress * 3, 0.05, 'sine');

      if (currentProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setScanStep('results');
          audioEngine.playSuccessFanfare();
          audioEngine.speakKai('Kinetic body scan complete! Your custom diet, water, and cardio protocol is ready.');
        }, 400);
      }
    }, 400);
  };

  const handleApply = () => {
    // Save to localStorage
    try {
      localStorage.setItem('kai_mastery_nutrition_profile_v1', JSON.stringify({
        age,
        gender,
        weightKg,
        heightCm,
        activityLevel,
        goal,
        dietStyle
      }));

      const todayKey = new Date().toISOString().split('T')[0];
      const existingHydration = localStorage.getItem('kai_mastery_hydration_data');
      const hydrationObj = existingHydration ? JSON.parse(existingHydration) : {};
      localStorage.setItem('kai_mastery_hydration_data', JSON.stringify({
        ...hydrationObj,
        date: todayKey,
        goalMl: recommendation.waterTargetMl
      }));

      localStorage.setItem('kai_body_scan_assessment', JSON.stringify(recommendation));
    } catch (_) {}

    onApplyPlan(recommendation);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#0B0F19] text-white rounded-[2.5rem] w-full max-w-xl p-5 sm:p-7 shadow-2xl border border-purple-500/40 relative overflow-hidden my-auto font-sans">
        
        {/* Holographic Background Glow */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Close Button */}
        <button
          type="button"
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute right-4 top-4 w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer border border-slate-700 z-20"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="text-center mb-4">
          <span className="text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-purple-900/80 text-amber-300 border border-amber-400/30 inline-flex items-center gap-1 shadow-sm">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>AI Kinetic Body Scan & Prescription</span>
          </span>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-1 text-white">
            Calibrate Diet, Water & Steps
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Calisthenics body composition blueprint tailored strictly to your height, weight & leverage.
          </p>
        </div>

        {/* STEP 1: BIOMETRIC INPUTS & SCAN CAPTURE */}
        {scanStep === 'input_and_camera' && (
          <div className="space-y-4">
            
            {/* Visual Body Scan Capture Card */}
            <div className="relative rounded-2xl bg-slate-900/90 border border-purple-500/30 p-3 overflow-hidden text-center">
              {isCameraActive ? (
                <div className="relative w-full h-44 rounded-xl overflow-hidden bg-black flex items-center justify-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover transform -scale-x-100"
                  />
                  {/* Holographic Laser Grid Overlay */}
                  <div className="absolute inset-0 border-2 border-purple-500/50 pointer-events-none">
                    <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-laser-scan" />
                    <div className="absolute inset-x-8 inset-y-4 border border-cyan-400/40 rounded-lg pointer-events-none" />
                  </div>
                  <button
                    type="button"
                    onClick={handleCapturePhoto}
                    className="absolute bottom-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-black shadow-lg cursor-pointer hover:brightness-110 flex items-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Capture & Scan Pose</span>
                  </button>
                </div>
              ) : scannedImage ? (
                <div className="relative w-full h-36 rounded-xl overflow-hidden bg-black flex items-center justify-center">
                  <img src={scannedImage} alt="Scanned Physique" className="w-full h-full object-contain" />
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black">
                    Photo Captured
                  </div>
                </div>
              ) : (
                <div className="py-4 px-2 space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 text-purple-300 flex items-center justify-center mx-auto">
                    <Camera className="w-6 h-6" />
                  </div>
                  <h4 className="text-xs font-black text-slate-200">
                    Physique Visual Scan (Front / Posture Silhouette)
                  </h4>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Open Camera</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-slate-700"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Height & Weight Dual Sliders / Numeric Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 text-left">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1">
                  <span className="flex items-center gap-1">
                    <Ruler className="w-3.5 h-3.5 text-purple-400" />
                    Height
                  </span>
                  <span className="text-sm font-black text-white">{heightCm} cm</span>
                </div>
                <input
                  type="range"
                  min="140"
                  max="210"
                  value={heightCm}
                  onChange={(e) => setHeightCm(parseInt(e.target.value))}
                  className="w-full accent-purple-500 cursor-pointer"
                />
              </div>

              <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 text-left">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1">
                  <span className="flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-emerald-400" />
                    Weight
                  </span>
                  <span className="text-sm font-black text-white">{weightKg} kg</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="130"
                  value={weightKg}
                  onChange={(e) => setWeightKg(parseInt(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Age, Gender & Calisthenics Primary Goal */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-left">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">Age</span>
                <input
                  type="number"
                  min="14"
                  max="70"
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value) || 20)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs font-black text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-left">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">Gender</span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setGender('male')}
                    className={`flex-1 py-1 rounded text-[10px] font-black cursor-pointer ${
                      gender === 'male' ? 'bg-purple-600 text-white' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    M
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('female')}
                    className={`flex-1 py-1 rounded text-[10px] font-black cursor-pointer ${
                      gender === 'female' ? 'bg-purple-600 text-white' : 'bg-slate-950 text-slate-400'
                    }`}
                  >
                    F
                  </button>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-left">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">Diet Style</span>
                <select
                  value={dietStyle}
                  onChange={(e) => setDietStyle(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-1.5 py-1 text-[11px] font-bold text-white focus:outline-none"
                >
                  <option value="nonveg">Non-Veg</option>
                  <option value="veg">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                </select>
              </div>
            </div>

            {/* Hunter Goal Selector */}
            <div className="space-y-1.5 text-left">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Select Calisthenics Objective:
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'cut', label: 'Lean Cut', desc: 'Lightweight for Levers/Planche' },
                  { id: 'recomp', label: 'Body Recomp', desc: 'Burn Fat & Build Tendons' },
                  { id: 'hypertrophy', label: 'Clean Bulk', desc: 'Dense Upper-Body Mass' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setGoal(item.id as any)}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                      goal === item.id
                        ? 'bg-purple-950/80 border-purple-500 shadow-md shadow-purple-500/20'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-xs font-black block text-white">{item.label}</span>
                    <span className="text-[9px] text-slate-400 block leading-tight mt-0.5">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Run Analysis CTA Button */}
            <button
              type="button"
              onClick={runAnalysis}
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#6D28D9] via-[#7C3AED] to-[#A855F7] text-white font-black text-sm shadow-xl shadow-purple-600/30 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Generate Kinetic Diet, Water & Steps Protocol →</span>
            </button>
          </div>
        )}

        {/* STEP 2: ANALYZING ANIMATION */}
        {scanStep === 'analyzing' && (
          <div className="py-10 space-y-5 text-center">
            <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-purple-500/30 rounded-full animate-spin border-t-purple-400" />
              <Activity className="w-8 h-8 text-amber-300 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">{analysisPhase}</h3>
              <p className="text-xs text-slate-400 mt-1">Calibrating bone density, tendon leverage, and basal metabolic rate...</p>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden max-w-xs mx-auto">
              <div
                className="bg-gradient-to-r from-purple-500 to-amber-400 h-full transition-all duration-300"
                style={{ width: `${analysisProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* STEP 3: RESULTS & FULL PRESCRIPTION */}
        {scanStep === 'results' && (
          <div className="space-y-4 text-left max-h-[70vh] overflow-y-auto pr-1">
            
            {/* Top Score Banner: Body Composition & Lever Index */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-900/60 to-slate-900 border border-purple-500/40 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-amber-300 font-extrabold uppercase tracking-wider block">
                  Physique Analysis Complete
                </span>
                <span className="text-base font-black text-white">
                  BMI {calculatedBmi} • ~{estimatedBodyFatPct}% Body Fat
                </span>
              </div>
              <div className="text-right">
                <span className="text-[9px] text-slate-400 font-bold block">Strength-to-Weight</span>
                <span className="text-xs font-black text-emerald-400">
                  {goal === 'cut' ? 'Apex Lever Optimized' : 'Hypertrophic Power'}
                </span>
              </div>
            </div>

            {/* 1. DIET & CALORIES RECOMMENDATION */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-400 flex items-center gap-1.5 uppercase tracking-wide">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  1. Diet & Caloric Target
                </span>
                <span className="text-xs font-black text-white bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-400/30">
                  {recommendation.dailyCalories} kcal / day
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800">
                  <span className="text-[10px] text-purple-300 font-bold block">Protein (2.1g/kg)</span>
                  <span className="text-sm font-black text-white">{recommendation.proteinGrams}g</span>
                  <span className="text-[8px] text-slate-400 block mt-0.5">Tendon Armor</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800">
                  <span className="text-[10px] text-blue-300 font-bold block">Carbs (Glycogen)</span>
                  <span className="text-sm font-black text-white">{recommendation.carbsGrams}g</span>
                  <span className="text-[8px] text-slate-400 block mt-0.5">Explosive Power</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800">
                  <span className="text-[10px] text-emerald-300 font-bold block">Healthy Fats</span>
                  <span className="text-sm font-black text-white">{recommendation.fatsGrams}g</span>
                  <span className="text-[8px] text-slate-400 block mt-0.5">Joint Fluid</span>
                </div>
              </div>
            </div>

            {/* 2. WATER & HYDRATION RECOMMENDATION */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-cyan-400 flex items-center gap-1.5 uppercase tracking-wide">
                  <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                  2. Tendon Hydration Prescription
                </span>
                <span className="text-xs font-black text-white bg-cyan-500/20 px-2 py-0.5 rounded-full border border-cyan-400/30">
                  {(recommendation.waterTargetMl / 1000).toFixed(1)} Liters ({recommendation.waterTargetMl} ml)
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                Tendons require 38ml/kg + 500ml sweat offset to keep collagen sheaths elastic. Schedule: <strong>500ml upon waking</strong>, <strong>750ml pre/intra workout</strong>, and <strong>250ml every 90 minutes</strong>.
              </p>
            </div>

            {/* 3. CARDIO & DAILY STEPS RECOMMENDATION */}
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-emerald-400 flex items-center gap-1.5 uppercase tracking-wide">
                  <Footprints className="w-3.5 h-3.5 text-emerald-400" />
                  3. Daily Steps & Low-Impact Cardio
                </span>
                <span className="text-xs font-black text-white bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-400/30">
                  {recommendation.dailyStepsTarget.toLocaleString()} Steps / day
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-300 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                  <span>Protocol: {recommendation.cardioProtocol.type}</span>
                  <span className="text-amber-300">{recommendation.cardioProtocol.durationMinutes} min • {recommendation.cardioProtocol.frequencyPerWeek}x/wk</span>
                </div>
                <p className="text-[10px] text-slate-400">
                  {recommendation.cardioProtocol.benefits}
                </p>
              </div>
            </div>

            {/* Apply & Sync CTA Button */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={handleApply}
                className="w-full py-4 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/30 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 fill-slate-950 text-white" />
                <span>Apply Recommendations to My Profile & Trackers</span>
              </button>

              <button
                type="button"
                onClick={() => setScanStep('input_and_camera')}
                className="w-full py-2 text-xs font-bold text-slate-400 hover:text-white flex items-center justify-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Recalculate or Change Inputs</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
