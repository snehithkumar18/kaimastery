import React, { useState, useEffect } from 'react';
import { ArrowLeft, ChevronDown, Check, ShieldCheck, Heart, Sparkles } from 'lucide-react';
import { WheelPickerModal } from './FactionModals';

interface FactionOnboardingFlowProps {
  initialName?: string;
  onComplete: (data: {
    gender: 'Male' | 'Female';
    skillLevel: string;
    language: string;
    phone: string;
    pushups: string;
    pullups: string;
    trainLocation: string;
    equipment: string[];
    weight: number;
    height: number;
    age: number;
    primaryGoal: string;
    targetSkills: string[];
  }) => void;
  onBack?: () => void;
}

export const FactionOnboardingFlow: React.FC<FactionOnboardingFlowProps> = ({
  initialName = 'Warrior',
  onComplete,
  onBack,
}) => {
  // Steps:
  // Step 1: Gender, Language, Skill Level & Phone
  // Step 2: Push-ups & Pull-ups Baseline Capacity (from WhatsApp images)
  // Step 3: Training Location & Gear & Target Skills
  // Step 4: Biometrics (Weight, Height, Age with Wheel Pickers)
  // Step 5: AI Radar Loading Calibration ("Setting up your experience")
  // Step 6: Final Blueprint Ready & Goal Confirmation
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);

  // Form State
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [skillLevel, setSkillLevel] = useState('Beginner (Level 1–4)');
  const [language, setLanguage] = useState('English');
  const [phone, setPhone] = useState('');

  // Baseline strength questions from images
  const [pushups, setPushups] = useState('11 to 25');
  const [pullups, setPullups] = useState('1 to 5');

  // Location & Equipment
  const [trainLocation, setTrainLocation] = useState<'Home Calisthenics' | 'Outdoor Street Park / Bars' | 'Gym'>('Home Calisthenics');
  const [equipment, setEquipment] = useState<string[]>(['Floor / Bodyweight', 'Pull-Up Bar', 'Parallettes']);
  const [targetSkills, setTargetSkills] = useState<string[]>(['Planche', 'Handstand']);

  // Biometrics
  const [weight, setWeight] = useState(72);
  const [height, setHeight] = useState(175);
  const [age, setAge] = useState(22);

  // Primary Goal
  const [primaryGoal, setPrimaryGoal] = useState<'Planche & Lever' | 'Handstand & Balance' | 'Strict Calisthenics Base'>('Planche & Lever');

  // Modal Picker States
  const [activePicker, setActivePicker] = useState<'weight' | 'height' | 'age' | null>(null);

  // Radar loading checklist items
  const [loadingTicks, setLoadingTicks] = useState([false, false, false, false]);

  useEffect(() => {
    if (step === 5) {
      const t1 = setTimeout(() => setLoadingTicks([true, false, false, false]), 600);
      const t2 = setTimeout(() => setLoadingTicks([true, true, false, false]), 1400);
      const t3 = setTimeout(() => setLoadingTicks([true, true, true, false]), 2200);
      const t4 = setTimeout(() => setLoadingTicks([true, true, true, true]), 3000);
      const tDone = setTimeout(() => setStep(6), 3800);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
        clearTimeout(tDone);
      };
    }
  }, [step]);

  const toggleEquipment = (item: string) => {
    setEquipment((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const toggleSkill = (skill: string) => {
    setTargetSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleFinishAll = () => {
    onComplete({
      gender,
      skillLevel,
      language,
      phone,
      pushups,
      pullups,
      trainLocation,
      equipment,
      weight,
      height,
      age,
      primaryGoal,
      targetSkills,
    });
  };

  // ----------------------------------------------------
  // STEP 5: RADAR LOADING CALIBRATION SCREEN
  // ----------------------------------------------------
  if (step === 5) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans">
        <div className="text-center pt-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/30 text-[#FF6B00] text-xs font-black mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI BIOMECHANICAL CALIBRATION</span>
          </div>
          <h2 className="text-2xl font-black text-white leading-snug">
            We're setting up your<br />
            <span className="text-[#FF6B00]">KAI MASTERY</span> experience
          </h2>
          <p className="text-xs text-slate-400 font-semibold mt-2 px-4">
            Calibrating tendon overload, movement levers & daily skill progressions.
          </p>

          {/* Central Animated Heartbeat / Radar Circle */}
          <div className="relative my-10 flex items-center justify-center">
            <div className="w-56 h-56 rounded-full border border-white/10 flex items-center justify-center">
              <div className="w-44 h-44 rounded-full border-4 border-[#FF6B00] border-t-transparent animate-spin duration-1000 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full border border-white/10 flex items-center justify-center bg-black/60 shadow-2xl">
                  <div className="w-12 h-12 rounded-full bg-[#FF6B00]/20 flex items-center justify-center text-[#FF6B00]">
                    <Heart className="w-6 h-6 fill-[#FF6B00] animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Step Checklist */}
          <div className="bg-white/5 rounded-3xl p-5 border border-white/10 shadow-2xl space-y-4 text-left backdrop-blur-md">
            {[
              { title: 'Account created', sub: `Welcome to the Dojo, ${initialName}!` },
              { title: 'Calisthenics baseline saved', sub: `${pushups} push-ups · ${pullups} pull-ups` },
              { title: 'Biomechanical preferences calibrated', sub: `${trainLocation}` },
              { title: 'Preparing your dashboard', sub: `Targeting: ${targetSkills.join(', ')}` },
            ].map((item, idx) => {
              const isDone = loadingTicks[idx];
              return (
                <div key={item.title} className="flex items-center gap-3.5 transition-all">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    isDone ? 'bg-emerald-500 text-white shadow-lg' : 'bg-white/10 text-slate-500'
                  }`}>
                    {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : <div className="w-2 h-2 rounded-full bg-slate-500" />}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-white leading-tight">
                      {item.title}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-400">
                      {item.sub}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center pb-4 pt-6">
          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mb-3">
            <div 
              className="bg-[#FF6B00] h-full transition-all duration-700"
              style={{
                width: `${(loadingTicks.filter(Boolean).length / 4) * 100}%`
              }}
            />
          </div>
          <span className="text-xs font-black text-white uppercase tracking-wider block">
            Almost Ready
          </span>
          <span className="text-[11px] text-slate-400 font-semibold">
            ⚡ Consistency beats motivation.
          </span>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // STEP 6: PRIMARY GOAL & ENTER DASHBOARD
  // ----------------------------------------------------
  if (step === 6) {
    const goals = [
      {
        id: 'Planche & Lever',
        title: 'Planche & Front Lever',
        desc: 'Straight-arm tendon armor & anti-gravity pull',
        icon: '🤸',
      },
      {
        id: 'Handstand & Balance',
        title: 'Handstand & Overhead Press',
        desc: 'Vertical balance, shoulder stability & freestanding control',
        icon: '⚖️',
      },
      {
        id: 'Strict Calisthenics Base',
        title: 'Strict Calisthenics Foundation',
        desc: 'Pull-up, dip & push-up volume mastery',
        icon: '⚡',
      },
    ];

    return (
      <div className="min-h-screen bg-black text-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans">
        <div className="pt-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-3xl">🎉</span>
            <h2 className="text-2xl font-black text-white tracking-tight">
              Hurray! You're all set!
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-semibold mb-6">
            To create the <strong className="text-white">perfect skill plan</strong> for you, confirm your primary focus:
          </p>

          <div className="space-y-3 mb-6">
            {goals.map((g) => {
              const isSelected = primaryGoal === g.id;
              return (
                <div
                  key={g.id}
                  onClick={() => setPrimaryGoal(g.id as any)}
                  className={`p-4 rounded-2xl border-2 flex items-center justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#FF6B00] bg-[#FF6B00]/15 shadow-lg'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl p-2 rounded-xl bg-white/10">{g.icon}</span>
                    <div>
                      <div className="font-extrabold text-white text-sm">
                        {g.title}
                      </div>
                      <div className="text-xs text-slate-400 font-medium">
                        {g.desc}
                      </div>
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    isSelected ? 'border-[#FF6B00] bg-[#FF6B00]' : 'border-slate-500'
                  }`}>
                    {isSelected && <Check className="w-3 h-3 text-black stroke-[3]" />}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#FF6B00] shrink-0" />
            <div className="text-xs text-slate-300 font-semibold">
              <span className="font-bold text-white">Your calibration is 100% private.</span> No spam, ever.
            </div>
          </div>
        </div>

        <div className="pb-4 pt-6">
          <button
            type="button"
            onClick={handleFinishAll}
            className="w-full py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] active:scale-98 text-black font-black text-sm tracking-widest uppercase shadow-xl shadow-[#FF6B00]/25 transition-all cursor-pointer"
          >
            Enter Kai Mastery Dashboard →
          </button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // STEP 1: GENDER SELECTION & DETAILS (From WhatsApp Images)
  // ----------------------------------------------------
  if (step === 1) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans">
        <div>
          {/* Top Bar with Step counter */}
          <div className="flex items-center justify-between mb-4">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-slate-300 hover:bg-white/20 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <div className="w-9" />
            )}
            <h1 className="font-black text-white text-base">
              You're Almost In
            </h1>
            <span className="text-xs font-black text-[#FF6B00]">1 / 4</span>
          </div>

          {/* Progress Indicators */}
          <div className="flex gap-2 mb-6">
            <div className="flex-1 h-1.5 rounded-full bg-[#FF6B00]" />
            <div className="flex-1 h-1.5 rounded-full bg-white/10" />
            <div className="flex-1 h-1.5 rounded-full bg-white/10" />
            <div className="flex-1 h-1.5 rounded-full bg-white/10" />
          </div>

          <h2 className="text-2xl font-black text-white mb-1">
            Just a few details
          </h2>
          <p className="text-xs text-slate-400 font-semibold mb-6">
            Calibrate your skill level & profile for custom bodyweight overload.
          </p>

          {/* What's Your Gender? (Large Athletic Silhouette Cards) */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-300 mb-3 uppercase tracking-wider">
              What's Your Gender?
            </label>
            <div className="grid grid-cols-2 gap-4">
              {/* Male Card */}
              <div
                onClick={() => setGender('Male')}
                className={`p-4 rounded-3xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                  gender === 'Male'
                    ? 'border-[#FF6B00] bg-[#FF6B00]/15 shadow-xl shadow-[#FF6B00]/20 scale-102'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <div className="w-20 h-28 flex items-center justify-center mb-2">
                  <div className="w-16 h-24 rounded-2xl bg-black border border-white/20 flex flex-col items-center justify-center text-white p-2">
                    <span className="text-3xl">🥋</span>
                    <span className="text-[10px] font-black tracking-widest mt-1 text-[#FF6B00]">MALE</span>
                  </div>
                </div>
                <span className="font-black text-white text-sm">
                  Male
                </span>
                {gender === 'Male' && (
                  <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-[#FF6B00] flex items-center justify-center">
                    <Check className="w-3 h-3 text-black stroke-[3]" />
                  </div>
                )}
              </div>

              {/* Female Card */}
              <div
                onClick={() => setGender('Female')}
                className={`p-4 rounded-3xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                  gender === 'Female'
                    ? 'border-[#FF6B00] bg-[#FF6B00]/15 shadow-xl shadow-[#FF6B00]/20 scale-102'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <div className="w-20 h-28 flex items-center justify-center mb-2">
                  <div className="w-16 h-24 rounded-2xl bg-black border border-white/20 flex flex-col items-center justify-center text-white p-2">
                    <span className="text-3xl">🤸‍♀️</span>
                    <span className="text-[10px] font-black tracking-widest mt-1 text-[#FF6B00]">FEMALE</span>
                  </div>
                </div>
                <span className="font-black text-white text-sm">
                  Female
                </span>
                {gender === 'Female' && (
                  <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-[#FF6B00] flex items-center justify-center">
                    <Check className="w-3 h-3 text-black stroke-[3]" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Skill Level Dropdown */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
              Select Skill Level
            </label>
            <div className="relative">
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value)}
                className="w-full py-3.5 px-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold text-sm appearance-none outline-none focus:border-[#FF6B00] transition-all"
              >
                <option value="Tiers 1–4: The Foundation Monks" className="bg-black text-white">Tiers 1–4: The Foundation Monks (Crow Pose & Push-Up Base)</option>
                <option value="Tiers 5–8: The Ascended" className="bg-black text-white">Tiers 5–8: The Ascended (Handstand & Bar Dips)</option>
                <option value="Tiers 9–12: The Gravity Breakers" className="bg-black text-white">Tiers 9–12: The Gravity Breakers (Muscle-Up & Back Lever)</option>
                <option value="Tiers 13–17: The Apex Gods" className="bg-black text-white">Tiers 13–17: The Apex Gods (Full Planche & Iron Cross)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Language Dropdown */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
              Choose Language
            </label>
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full py-3.5 px-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold text-sm appearance-none outline-none focus:border-[#FF6B00] transition-all"
              >
                <option value="English" className="bg-black text-white">English</option>
                <option value="Telugu" className="bg-black text-white">Telugu (తెలుగు)</option>
                <option value="Hindi" className="bg-black text-white">Hindi (हिंदी)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Phone Number */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
              Phone Number
            </label>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5 px-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-extrabold text-white">
                <span>🇮🇳</span>
                <span>+91</span>
              </div>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter Phone Number"
                className="flex-1 py-3.5 px-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold text-sm outline-none focus:border-[#FF6B00] transition-all placeholder:text-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Continue Button */}
        <div className="pb-4 pt-4">
          <button
            type="button"
            onClick={() => setStep(2)}
            className="w-full py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] active:scale-98 text-black font-black text-sm tracking-widest uppercase shadow-lg shadow-[#FF6B00]/25 transition-all cursor-pointer"
          >
            Continue →
          </button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // STEP 2: BASELINE PUSH-UP & PULL-UP CAPACITY (From WhatsApp Images)
  // ----------------------------------------------------
  if (step === 2) {
    const pushupOptions = ['0 to 10', '11 to 25', '26 to 50', '50+'];
    const pullupOptions = ['0', '1 to 5', '6 to 12', '12+'];

    return (
      <div className="min-h-screen bg-black text-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans">
        <div>
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-slate-300 hover:bg-white/20 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="font-black text-white text-base">
              Strength Baseline
            </h1>
            <span className="text-xs font-black text-[#FF6B00]">2 / 4</span>
          </div>

          <div className="flex gap-2 mb-6">
            <div className="flex-1 h-1.5 rounded-full bg-[#FF6B00]" />
            <div className="flex-1 h-1.5 rounded-full bg-[#FF6B00]" />
            <div className="flex-1 h-1.5 rounded-full bg-white/10" />
            <div className="flex-1 h-1.5 rounded-full bg-white/10" />
          </div>

          <h2 className="text-2xl font-black text-white mb-1">
            Test Your Foundations
          </h2>
          <p className="text-xs text-slate-400 font-semibold mb-6">
            We adjust your progression curve based on strict max reps.
          </p>

          {/* Question: Push-ups */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
              How many strict Push-Ups can you do in one set?
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {pushupOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPushups(opt)}
                  className={`py-3.5 px-4 rounded-2xl border text-sm font-extrabold transition-all cursor-pointer ${
                    pushups === opt
                      ? 'border-[#FF6B00] bg-[#FF6B00]/20 text-white shadow-md'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20'
                  }`}
                >
                  {opt} Reps
                </button>
              ))}
            </div>
          </div>

          {/* Question: Pull-ups */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
              How many strict Pull-Ups can you do?
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {pullupOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPullups(opt)}
                  className={`py-3.5 px-4 rounded-2xl border text-sm font-extrabold transition-all cursor-pointer ${
                    pullups === opt
                      ? 'border-[#FF6B00] bg-[#FF6B00]/20 text-white shadow-md'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20'
                  }`}
                >
                  {opt === '0' ? 'Cannot yet (0)' : `${opt} Reps`}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pb-4 pt-4">
          <button
            type="button"
            onClick={() => setStep(3)}
            className="w-full py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] active:scale-98 text-black font-black text-sm tracking-widest uppercase shadow-lg shadow-[#FF6B00]/25 transition-all cursor-pointer"
          >
            Continue →
          </button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // STEP 3: TRAINING LOCATION & TARGET SKILLS
  // ----------------------------------------------------
  if (step === 3) {
    const locations = [
      { id: 'Home Calisthenics', label: 'Home Calisthenics', icon: '🏠', desc: 'Floor, Parallettes, Doorway Bar' },
      { id: 'Outdoor Street Park / Bars', label: 'Outdoor Street Park', icon: '🌳', desc: 'Calisthenics Parks, High Bars, Rings' },
      { id: 'Gym', label: 'Gym / Fitness Club', icon: '🏋️', desc: 'Full Equipment, Dips Station, Weights' },
    ];

    const allSkills = ['Planche', 'Front Lever', 'Handstand', 'Muscle-Up', 'Human Flag', 'V-Sit'];

    return (
      <div className="min-h-screen bg-black text-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans">
        <div>
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-slate-300 hover:bg-white/20 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="font-black text-white text-base">
              Location & Skills
            </h1>
            <span className="text-xs font-black text-[#FF6B00]">3 / 4</span>
          </div>

          <div className="flex gap-2 mb-6">
            <div className="flex-1 h-1.5 rounded-full bg-[#FF6B00]" />
            <div className="flex-1 h-1.5 rounded-full bg-[#FF6B00]" />
            <div className="flex-1 h-1.5 rounded-full bg-[#FF6B00]" />
            <div className="flex-1 h-1.5 rounded-full bg-white/10" />
          </div>

          <h2 className="text-2xl font-black text-white mb-1">
            Where Will You Train?
          </h2>
          <p className="text-xs text-slate-400 font-semibold mb-6">
            We adapt every workout to your environment.
          </p>

          <div className="space-y-2.5 mb-6">
            {locations.map((loc) => (
              <div
                key={loc.id}
                onClick={() => setTrainLocation(loc.id as any)}
                className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                  trainLocation === loc.id
                    ? 'border-[#FF6B00] bg-[#FF6B00]/15 shadow-md'
                    : 'border-white/10 bg-white/5 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl p-2 rounded-xl bg-white/10">{loc.icon}</span>
                  <div>
                    <div className="font-extrabold text-white text-sm">
                      {loc.label}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {loc.desc}
                    </div>
                  </div>
                </div>
                {trainLocation === loc.id && (
                  <Check className="w-4 h-4 text-[#FF6B00] stroke-[3]" />
                )}
              </div>
            ))}
          </div>

          {/* Equipment Multi-Select (From WhatsApp Images) */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
              Available Gear (Select all that apply)
            </label>
            <div className="flex flex-wrap gap-2">
              {['Floor / Bodyweight', 'Pull-Up Bar', 'Parallettes', 'Gymnastic Rings', 'Resistance Bands'].map((eq) => {
                const isSelected = equipment.includes(eq);
                return (
                  <button
                    key={eq}
                    type="button"
                    onClick={() => toggleEquipment(eq)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#FF6B00] bg-[#FF6B00]/20 text-[#FF6B00] font-black'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    {isSelected ? `✓ ${eq}` : `+ ${eq}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Skills Multi-Select */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">
              Which skills do you want to unlock first?
            </label>
            <div className="flex flex-wrap gap-2">
              {allSkills.map((sk) => {
                const isSelected = targetSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleSkill(sk)}
                    className={`py-2 px-3.5 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#FF6B00] bg-[#FF6B00] text-black shadow-md'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    {isSelected ? `✓ ${sk}` : `+ ${sk}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pb-4 pt-4">
          <button
            type="button"
            onClick={() => setStep(4)}
            className="w-full py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] active:scale-98 text-black font-black text-sm tracking-widest uppercase shadow-lg shadow-[#FF6B00]/25 transition-all cursor-pointer"
          >
            Continue →
          </button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // STEP 4: BIOMETRICS (WEIGHT, HEIGHT, AGE)
  // ----------------------------------------------------
  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans">
      <div>
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => setStep(3)}
            className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-slate-300 hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="font-black text-white text-base">
            Biometrics & Levers
          </h1>
          <span className="text-xs font-black text-[#FF6B00]">4 / 4</span>
        </div>

        <div className="flex gap-2 mb-6">
          <div className="flex-1 h-1.5 rounded-full bg-[#FF6B00]" />
          <div className="flex-1 h-1.5 rounded-full bg-[#FF6B00]" />
          <div className="flex-1 h-1.5 rounded-full bg-[#FF6B00]" />
          <div className="flex-1 h-1.5 rounded-full bg-[#FF6B00]" />
        </div>

        <h2 className="text-2xl font-black text-white mb-1">
          Biomechanical Ratio
        </h2>
        <p className="text-xs text-slate-400 font-semibold mb-6">
          Calisthenics torque is physics: height & weight determine your center of mass.
        </p>

        {/* 3 Interactive Biometric Rows */}
        <div className="space-y-3 mb-6">
          {/* Weight */}
          <div
            onClick={() => setActivePicker('weight')}
            className="p-4 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-between cursor-pointer hover:border-white/20 transition-all"
          >
            <div>
              <div className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                Current Weight
              </div>
              <div className="text-xl font-black text-white mt-0.5">
                {weight} <span className="text-sm font-bold text-[#FF6B00]">kg</span>
              </div>
            </div>
            <span className="text-xs font-bold text-slate-400">Change ▾</span>
          </div>

          {/* Height */}
          <div
            onClick={() => setActivePicker('height')}
            className="p-4 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-between cursor-pointer hover:border-white/20 transition-all"
          >
            <div>
              <div className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                Height
              </div>
              <div className="text-xl font-black text-white mt-0.5">
                {height} <span className="text-sm font-bold text-[#FF6B00]">cm</span>
              </div>
            </div>
            <span className="text-xs font-bold text-slate-400">Change ▾</span>
          </div>

          {/* Age */}
          <div
            onClick={() => setActivePicker('age')}
            className="p-4 rounded-2xl border border-white/10 bg-white/5 flex items-center justify-between cursor-pointer hover:border-white/20 transition-all"
          >
            <div>
              <div className="text-[11px] font-black uppercase text-slate-400 tracking-wider">
                Age
              </div>
              <div className="text-xl font-black text-white mt-0.5">
                {age} <span className="text-sm font-bold text-[#FF6B00]">years</span>
              </div>
            </div>
            <span className="text-xs font-bold text-slate-400">Change ▾</span>
          </div>
        </div>
      </div>

      <div className="pb-4 pt-4">
        <button
          type="button"
          onClick={() => setStep(5)}
          className="w-full py-4 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] active:scale-98 text-black font-black text-sm tracking-widest uppercase shadow-xl shadow-[#FF6B00]/25 transition-all cursor-pointer"
        >
          Calibrate My Plan →
        </button>
      </div>

      {/* Wheel Pickers */}
      {activePicker === 'weight' && (
        <WheelPickerModal
          isOpen={true}
          title="Select Weight"
          unitType="weight"
          currentValue={weight}
          onSelect={(val) => {
            setWeight(val);
            setActivePicker(null);
          }}
          onClose={() => setActivePicker(null)}
        />
      )}

      {activePicker === 'height' && (
        <WheelPickerModal
          isOpen={true}
          title="Select Height"
          unitType="height"
          currentValue={height}
          onSelect={(val) => {
            setHeight(val);
            setActivePicker(null);
          }}
          onClose={() => setActivePicker(null)}
        />
      )}

      {activePicker === 'age' && (
        <WheelPickerModal
          isOpen={true}
          title="Select Age"
          unitType="age"
          currentValue={age}
          onSelect={(val) => {
            setAge(val);
            setActivePicker(null);
          }}
          onClose={() => setActivePicker(null)}
        />
      )}
    </div>
  );
};
