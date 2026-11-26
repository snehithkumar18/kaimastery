import React, { useState, useEffect } from 'react';
import { ArrowLeft, ChevronDown, Check, Dumbbell, ShieldCheck, Heart } from 'lucide-react';
import { WheelPickerModal } from './FactionModals';

interface FactionOnboardingFlowProps {
  initialName?: string;
  onComplete: (data: {
    gender: 'Male' | 'Female';
    skillLevel: string;
    language: string;
    phone: string;
    trainLocation: string;
    equipment: string[];
    weight: number;
    height: number;
    age: number;
    primaryGoal: string;
  }) => void;
  onBack?: () => void;
}

export const FactionOnboardingFlow: React.FC<FactionOnboardingFlowProps> = ({
  initialName = 'Warrior',
  onComplete,
  onBack,
}) => {
  // Step 1: Details
  // Step 2: Metrics (Location, Gear, Weight, Height, Age)
  // Step 3: Radar Loading Calibration
  // Step 4: Primary Goal Finalization
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form State
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [skillLevel, setSkillLevel] = useState('Beginner (Level 1–4)');
  const [language, setLanguage] = useState('English');
  const [phone, setPhone] = useState('');
  
  const [trainLocation, setTrainLocation] = useState<'Home Calisthenics' | 'Outdoor Park / Bars'>('Home Calisthenics');
  const [equipment, setEquipment] = useState<string[]>(['Floor / Bodyweight', 'Pull-Up Bar']);
  const [weight, setWeight] = useState(75);
  const [height, setHeight] = useState(170);
  const [age, setAge] = useState(23);

  const [primaryGoal, setPrimaryGoal] = useState<'Planche & Lever' | 'Handstand & Balance' | 'Strict Calisthenics Base'>('Planche & Lever');

  // Modal Picker States
  const [activePicker, setActivePicker] = useState<'weight' | 'height' | 'age' | null>(null);

  // Radar loading checklist items
  const [loadingTicks, setLoadingTicks] = useState([false, false, false, false]);

  useEffect(() => {
    if (step === 3) {
      const t1 = setTimeout(() => setLoadingTicks([true, false, false, false]), 600);
      const t2 = setTimeout(() => setLoadingTicks([true, true, false, false]), 1400);
      const t3 = setTimeout(() => setLoadingTicks([true, true, true, false]), 2200);
      const t4 = setTimeout(() => setLoadingTicks([true, true, true, true]), 3000);
      const tDone = setTimeout(() => setStep(4), 3800);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
        clearTimeout(tDone);
      };
    }
  }, [step]);

  const handleFinishAll = () => {
    onComplete({
      gender,
      skillLevel,
      language,
      phone,
      trainLocation,
      equipment,
      weight,
      height,
      age,
      primaryGoal
    });
  };

  // ----------------------------------------------------
  // STEP 3: RADAR LOADING CALIBRATION SCREEN
  // ----------------------------------------------------
  if (step === 3) {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans">
        <div className="text-center pt-8">
          <h2 className="text-2xl font-black text-slate-900 leading-snug">
            We're setting up your<br />
            <span className="text-[#DC2626]">KAI MASTERY</span> experience
          </h2>
          <p className="text-xs text-slate-400 font-semibold mt-2 px-4">
            Calibrating tendon overload, movement levers & daily skill progressions.
          </p>

          {/* Central Animated Heartbeat / Radar Circle */}
          <div className="relative my-12 flex items-center justify-center">
            {/* Outer rings */}
            <div className="w-56 h-56 rounded-full border border-red-100 flex items-center justify-center">
              <div className="w-44 h-44 rounded-full border-4 border-[#DC2626] border-t-transparent animate-spin duration-1000 flex items-center justify-center">
                <div className="w-32 h-32 rounded-full border border-red-200 flex items-center justify-center bg-white shadow-lg">
                  <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-[#DC2626]">
                    <Heart className="w-6 h-6 fill-[#DC2626] animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Step Checklist */}
          <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xl space-y-4 text-left">
            {[
              { title: 'Account created', sub: `Welcome, ${initialName}!` },
              { title: 'Calisthenics skills selected', sub: `${skillLevel} unlocked` },
              { title: 'Biomechanical preferences saved', sub: `${trainLocation}` },
              { title: 'Preparing your dashboard', sub: 'Calibrating skill ladder...' }
            ].map((item, idx) => {
              const isDone = loadingTicks[idx];
              return (
                <div key={item.title} className="flex items-center gap-3.5 transition-all">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    isDone ? 'bg-emerald-500 text-white shadow-xs' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : <div className="w-2 h-2 rounded-full bg-slate-300" />}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 leading-tight">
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
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-3">
            <div 
              className="bg-[#DC2626] h-full transition-all duration-700"
              style={{
                width: `${(loadingTicks.filter(Boolean).length / 4) * 100}%`
              }}
            />
          </div>
          <span className="text-xs font-black text-slate-900 uppercase tracking-wider block">
            Almost Ready
          </span>
          <span className="text-[11px] text-slate-400 font-semibold">
            ❤️ Consistency beats motivation.
          </span>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // STEP 4: PRIMARY GOAL MODAL
  // ----------------------------------------------------
  if (step === 4) {
    const goals = [
      {
        id: 'Planche & Lever',
        title: 'Planche & Front Lever',
        desc: 'Straight-arm tendon armor & anti-gravity pull',
        icon: '🤸'
      },
      {
        id: 'Handstand & Balance',
        title: 'Handstand & Overhead Press',
        desc: 'Vertical balance, shoulder stability & freestanding control',
        icon: '⚖️'
      },
      {
        id: 'Strict Calisthenics Base',
        title: 'Strict Calisthenics Foundation',
        desc: 'Pull-up, dip & push-up volume mastery',
        icon: '⚡'
      }
    ];

    return (
      <div className="min-h-screen bg-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans">
        <div className="pt-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">🎉</span>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Hurray! You're all set!
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-semibold mb-6">
            To create the <strong className="text-slate-900">perfect skill plan</strong> for you, pick your target focus:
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
                      ? 'border-emerald-500 bg-emerald-50/40 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl p-2 rounded-xl bg-slate-100">{g.icon}</span>
                    <div>
                      <div className="font-extrabold text-slate-900 text-sm">
                        {g.title}
                      </div>
                      <div className="text-xs text-slate-400 font-medium">
                        {g.desc}
                      </div>
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    isSelected ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'
                  }`}>
                    {isSelected && <Check className="w-3 h-3 text-white stroke-[3]" />}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
            <div className="text-xs text-slate-600 font-semibold">
              <span className="font-bold text-slate-900">Your calibration is 100% private.</span> No spam, ever.
            </div>
          </div>
        </div>

        <div className="pb-4 pt-6">
          <button
            type="button"
            onClick={handleFinishAll}
            className="w-full py-4 rounded-2xl bg-black hover:bg-slate-900 active:scale-98 text-white font-black text-sm tracking-wide shadow-lg transition-all cursor-pointer"
          >
            Enter Kai Mastery Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // STEP 1: YOU'RE ALMOST IN (GENDER, SKILL LEVEL, LANG, PHONE)
  // ----------------------------------------------------
  if (step === 1) {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans">
        {/* Top Header with Back button and progress bars */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="font-black text-slate-900 text-base">
              You're Almost In
            </h1>
            <div className="w-9" />
          </div>

          {/* Progress Indicators: 2 bars */}
          <div className="flex gap-2 mb-6">
            <div className="flex-1 h-1.5 rounded-full bg-black" />
            <div className="flex-1 h-1.5 rounded-full bg-slate-200" />
          </div>

          <h2 className="text-2xl font-black text-slate-900 mb-1">
            Just a few details
          </h2>
          <p className="text-xs text-slate-400 font-semibold mb-6">
            Calibrate your skill level & profile for custom overload.
          </p>

          {/* Gender Selection */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-700 mb-3">
              What's Your Gender?
            </label>
            <div className="grid grid-cols-2 gap-4">
              {/* Male Card */}
              <div
                onClick={() => setGender('Male')}
                className={`p-4 rounded-3xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                  gender === 'Male'
                    ? 'border-black bg-slate-50/80 shadow-md scale-102'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="w-20 h-28 flex items-center justify-center mb-2">
                  <div className="w-16 h-24 rounded-2xl bg-slate-900 flex flex-col items-center justify-center text-white p-2">
                    <span className="text-3xl">🥋</span>
                    <span className="text-[10px] font-black tracking-widest mt-1">KAI</span>
                  </div>
                </div>
                <span className="font-black text-slate-900 text-sm">
                  Male
                </span>
              </div>

              {/* Female Card */}
              <div
                onClick={() => setGender('Female')}
                className={`p-4 rounded-3xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                  gender === 'Female'
                    ? 'border-black bg-slate-50/80 shadow-md scale-102'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="w-20 h-28 flex items-center justify-center mb-2">
                  <div className="w-16 h-24 rounded-2xl bg-slate-800 flex flex-col items-center justify-center text-white p-2">
                    <span className="text-3xl">🤸‍♀️</span>
                    <span className="text-[10px] font-black tracking-widest mt-1">VALKYRIE</span>
                  </div>
                </div>
                <span className="font-black text-slate-900 text-sm">
                  Female
                </span>
              </div>
            </div>
          </div>

          {/* Skill Level Dropdown */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Select Skill Level
            </label>
            <div className="relative">
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value)}
                className="w-full py-3.5 px-4 bg-white border border-slate-200 rounded-2xl text-slate-900 font-bold text-sm appearance-none outline-none focus:border-black transition-all shadow-xs"
              >
                <option value="Beginner (Level 1–4)">Beginner (Push-up, Row, Plank base)</option>
                <option value="Intermediate (Level 5–9)">Intermediate (Pull-up, Dip, Crow pose)</option>
                <option value="Advanced Hunter (Level 10–14)">Advanced Hunter (Muscle-up, Handstand, L-Sit)</option>
                <option value="Elite Master (Level 15–17)">Elite Master (Planche, Front Lever, Iron Cross)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Language Dropdown */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Choose Language
            </label>
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full py-3.5 px-4 bg-white border border-slate-200 rounded-2xl text-slate-900 font-bold text-sm appearance-none outline-none focus:border-black transition-all shadow-xs"
              >
                <option value="English">English</option>
                <option value="Telugu">Telugu (తెలుగు)</option>
                <option value="Hindi">Hindi (हिंदी)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Phone Number Input */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Phone Number
            </label>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5 px-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-extrabold text-slate-800">
                <span>🇮🇳</span>
                <span>+91</span>
              </div>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter Phone Number"
                className="flex-1 py-3.5 px-4 bg-white border border-slate-200 rounded-2xl text-slate-900 font-bold text-sm outline-none focus:border-black transition-all shadow-xs placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Continue Button */}
        <div className="pb-4">
          <button
            type="button"
            onClick={() => setStep(2)}
            className="w-full py-4 rounded-2xl bg-black hover:bg-slate-900 active:scale-98 text-white font-black text-sm tracking-wide shadow-lg transition-all cursor-pointer"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // STEP 2: METRICS & LOCATION (WEIGHT, HEIGHT, AGE WHEELS)
  // ----------------------------------------------------
  return (
    <div className="min-h-screen bg-white flex flex-col justify-between p-6 max-w-md mx-auto font-sans">
      <div>
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="font-black text-slate-900 text-base">
            Let's Finish This Last Step
          </h1>
          <div className="w-9" />
        </div>

        {/* Progress Indicators: 2 bars full */}
        <div className="flex gap-2 mb-6">
          <div className="flex-1 h-1.5 rounded-full bg-black" />
          <div className="flex-1 h-1.5 rounded-full bg-black" />
        </div>

        <h2 className="text-2xl font-black text-slate-900 mb-1">
          Your plan is ready next
        </h2>
        <p className="text-xs text-slate-400 font-semibold mb-6">
          Set your training environment & biometric metrics.
        </p>

        {/* Where Will You Train Most? */}
        <div className="mb-6">
          <label className="block text-xs font-bold text-slate-700 mb-3">
            Where Will You Train Most?
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div
              onClick={() => setTrainLocation('Home Calisthenics')}
              className={`p-4 rounded-3xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                trainLocation === 'Home Calisthenics'
                  ? 'border-black bg-slate-50/80 shadow-md scale-102'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="text-3xl mb-1">🏠</div>
              <span className="font-black text-slate-900 text-xs">
                Home Calisthenics
              </span>
            </div>

            <div
              onClick={() => setTrainLocation('Outdoor Park / Bars')}
              className={`p-4 rounded-3xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                trainLocation === 'Outdoor Park / Bars'
                  ? 'border-black bg-slate-50/80 shadow-md scale-102'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="text-3xl mb-1">🌳</div>
              <span className="font-black text-slate-900 text-xs">
                Park / Outdoor Bars
              </span>
            </div>
          </div>
        </div>

        {/* Equipment Selector */}
        <div className="mb-5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-200 flex items-center justify-center text-slate-800">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-slate-900">
                Calisthenics Equipment
              </div>
              <div className="text-[11px] text-slate-400 font-semibold">
                {equipment.join(', ')}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (equipment.includes('Gymnastic Rings')) {
                setEquipment(['Floor / Bodyweight', 'Pull-Up Bar']);
              } else {
                setEquipment(['Floor / Bodyweight', 'Pull-Up Bar', 'Gymnastic Rings', 'Parallettes']);
              }
            }}
            className="text-xs font-black text-blue-600 hover:underline"
          >
            Toggle
          </button>
        </div>

        {/* Biometric Buttons that open Wheel Pickers */}
        <div className="space-y-3 mb-6">
          {/* Weight */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 pl-1">
              Weight
            </label>
            <button
              type="button"
              onClick={() => setActivePicker('weight')}
              className="w-full py-3.5 px-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-between text-slate-900 font-extrabold text-sm hover:border-slate-400 transition-all shadow-xs"
            >
              <span>{weight} kg</span>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Height */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 pl-1">
              Height
            </label>
            <button
              type="button"
              onClick={() => setActivePicker('height')}
              className="w-full py-3.5 px-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-between text-slate-900 font-extrabold text-sm hover:border-slate-400 transition-all shadow-xs"
            >
              <span>{height} cm</span>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Age */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 pl-1">
              Age
            </label>
            <button
              type="button"
              onClick={() => setActivePicker('age')}
              className="w-full py-3.5 px-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-between text-slate-900 font-extrabold text-sm hover:border-slate-400 transition-all shadow-xs"
            >
              <span>{age} yrs</span>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Finish Setup Button */}
      <div className="pb-4">
        <button
          type="button"
          onClick={() => setStep(3)}
          className="w-full py-4 rounded-2xl bg-black hover:bg-slate-900 active:scale-98 text-white font-black text-sm tracking-wide shadow-lg transition-all cursor-pointer"
        >
          Finish Setup
        </button>
      </div>

      {/* Modal Pickers */}
      <WheelPickerModal
        isOpen={activePicker === 'weight'}
        onClose={() => setActivePicker(null)}
        title="Select your weight"
        unitType="weight"
        currentValue={weight}
        onSelect={(val) => setWeight(val)}
      />

      <WheelPickerModal
        isOpen={activePicker === 'height'}
        onClose={() => setActivePicker(null)}
        title="Select your height"
        unitType="height"
        currentValue={height}
        onSelect={(val) => setHeight(val)}
      />

      <WheelPickerModal
        isOpen={activePicker === 'age'}
        onClose={() => setActivePicker(null)}
        title="How old are you?"
        unitType="age"
        currentValue={age}
        onSelect={(val) => setAge(val)}
      />
    </div>
  );
};
