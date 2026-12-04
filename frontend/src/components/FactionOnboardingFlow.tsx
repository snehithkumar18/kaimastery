import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ChevronDown, 
  Check, 
  Heart, 
  Globe, 
  Phone, 
  Plus, 
  ChevronRight, 
  Flame, 
  X,
  Target
} from 'lucide-react';
import { WheelPickerModal } from './FactionModals';
import { audioEngine } from '../lib/audioEngine';

interface FactionOnboardingFlowProps {
  initialName?: string;
  onComplete: (data: any) => void;
  onBack?: () => void;
}

export const FactionOnboardingFlow: React.FC<FactionOnboardingFlowProps> = ({
  initialName = 'Warrior',
  onComplete,
  onBack,
}) => {
  // Navigation Steps:
  // 1: S1 Details Screen (#01)
  // 2: S2 Training Location, Equipment & Biometrics (#02, #03, #04)
  // 3: S4 Setting-Up Experience Screen (#08)
  // 4: S5 First-Run Goal Modal (#09, #10)
  // 5: S6 Daily Ready to Train Modal (#11)
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // S1 Form Data (#01)
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [skillLevel, setSkillLevel] = useState('Beginner (Level 1–4)');
  const [language, setLanguage] = useState('English');
  const [phone, setPhone] = useState('9876543210');

  // S2 Form Data (#02, #03, #04)
  const [trainLocation, setTrainLocation] = useState<'Park / Bars' | 'Home Workout'>('Home Workout');
  const [isEquipmentOpen, setIsEquipmentOpen] = useState(false);
  const [equipmentList, setEquipmentList] = useState<string[]>([
    'Pull-Up Bar',
    'Parallettes',
    'Resistance Bands',
  ]);
  const [weight, setWeight] = useState(72);
  const [height, setHeight] = useState(175);
  const [age, setAge] = useState(22);

  // Biometrics Wheel Picker Modal State (#05, #06, #07)
  const [activePicker, setActivePicker] = useState<'weight' | 'height' | 'age' | null>(null);

  // S4 Setting-Up Animation State (#08)
  const [loadingTicks, setLoadingTicks] = useState([false, false, false, false]);

  // S5 First-Run Target Goal (#09, #10)
  const [targetWeight, setTargetWeight] = useState(70);
  const [primarySkill, setPrimarySkill] = useState('Planche');

  // S6 Daily Ready to Train (#11)
  const [warmUpEnabled, setWarmUpEnabled] = useState(true);

  // Step 3 (S4): Setting Up Progress Trigger
  useEffect(() => {
    if (step === 3) {
      audioEngine.playTone(330, 0.15, 'sine');
      const t1 = setTimeout(() => {
        setLoadingTicks([true, false, false, false]);
        audioEngine.playTone(400, 0.1, 'sine');
      }, 700);
      const t2 = setTimeout(() => {
        setLoadingTicks([true, true, false, false]);
        audioEngine.playTone(480, 0.1, 'sine');
      }, 1500);
      const t3 = setTimeout(() => {
        setLoadingTicks([true, true, true, false]);
        audioEngine.playTone(550, 0.1, 'sine');
      }, 2300);
      const t4 = setTimeout(() => {
        setLoadingTicks([true, true, true, true]);
        audioEngine.playChime();
      }, 3100);
      const tAdvance = setTimeout(() => {
        setStep(4); // Advance to S5 First-Run Goal Modal
      }, 3800);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
        clearTimeout(tAdvance);
      };
    }
  }, [step]);

  const toggleEquipment = (item: string) => {
    setEquipmentList((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleFinishAll = () => {
    audioEngine.playChime();
    onComplete({
      name: initialName,
      gender,
      skillLevel,
      language,
      phone,
      trainLocation,
      equipment: equipmentList,
      weight,
      height,
      age,
      targetWeight,
      primarySkill,
      warmUpEnabled,
    });
  };

  // =========================================================================
  // S1: DETAILS SCREEN (#01)
  // =========================================================================
  if (step === 1) {
    return (
      <div className="min-h-screen w-full bg-white text-[#111111] flex flex-col justify-between p-4 sm:p-6 font-sans select-none max-w-[430px] mx-auto">
        
        {/* App Bar & 2-Segment Progress Bar */}
        <div>
          <div className="flex items-center justify-between pt-1 pb-3">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="w-10 h-10 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black shadow-xs cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="w-10 h-10" />
            )}

            <h1 className="text-[18px] font-semibold text-[#111111]">
              You're Almost In
            </h1>
            <div className="w-10 h-10" />
          </div>

          {/* 2-Segment Progress Bar: Segment 1 Black (Active), Segment 2 Gray */}
          <div className="grid grid-cols-2 gap-2 mb-6">
            <div className="h-1.5 rounded-full bg-[#111111]" />
            <div className="h-1.5 rounded-full bg-[#E5E5E5]" />
          </div>

          {/* Heading */}
          <div className="mb-6">
            <h2 className="text-[24px] font-bold text-[#111111] tracking-tight">
              Just a few details
            </h2>
            <p className="text-[13px] text-[#9A9A9A] mt-1">
              Calibrate your calisthenics skill level and baseline.
            </p>
          </div>

          {/* What's Your Gender? - Large Cut-Out Cards (#01) */}
          <div className="mb-6">
            <label className="block text-[14px] font-semibold text-slate-800 mb-3">
              What's Your Gender?
            </label>
            <div className="grid grid-cols-2 gap-3.5">
              {/* Male Tile */}
              <div
                onClick={() => {
                  setGender('Male');
                  audioEngine.playTone(320, 0.08, 'sine');
                }}
                className={`h-[168px] rounded-[24px] p-4 flex flex-col items-center justify-between transition-all cursor-pointer border ${
                  gender === 'Male'
                    ? 'bg-[#111111] text-white border-[#111111] shadow-md scale-[1.01]'
                    : 'bg-white text-slate-800 border-[#E5E5E5] hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className="w-full flex justify-end">
                  {gender === 'Male' && (
                    <div className="w-5 h-5 rounded-full bg-[#ED1C24] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white stroke-[3]" />
                    </div>
                  )}
                </div>
                {/* Silhouette / Avatar Cutout */}
                <div className="text-5xl my-auto">🥋</div>
                <span className={`text-[15px] font-bold ${gender === 'Male' ? 'text-white' : 'text-slate-700'}`}>
                  Male
                </span>
              </div>

              {/* Female Tile */}
              <div
                onClick={() => {
                  setGender('Female');
                  audioEngine.playTone(320, 0.08, 'sine');
                }}
                className={`h-[168px] rounded-[24px] p-4 flex flex-col items-center justify-between transition-all cursor-pointer border ${
                  gender === 'Female'
                    ? 'bg-[#111111] text-white border-[#111111] shadow-md scale-[1.01]'
                    : 'bg-white text-slate-800 border-[#E5E5E5] hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className="w-full flex justify-end">
                  {gender === 'Female' && (
                    <div className="w-5 h-5 rounded-full bg-[#ED1C24] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white stroke-[3]" />
                    </div>
                  )}
                </div>
                {/* Silhouette / Avatar Cutout */}
                <div className="text-5xl my-auto">🤸‍♀️</div>
                <span className={`text-[15px] font-bold ${gender === 'Female' ? 'text-white' : 'text-slate-700'}`}>
                  Female
                </span>
              </div>
            </div>
          </div>

          {/* Form Fields: Skill Level, Language, Phone Number (#01) */}
          <div className="space-y-3.5">
            {/* Skill Level Dropdown */}
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                Select Skill Level
              </label>
              <div className="relative">
                <select
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value)}
                  style={{ WebkitAppearance: 'none', appearance: 'none', backgroundImage: 'none' }}
                  className="w-full h-[52px] px-4 pr-10 rounded-[16px] bg-white border border-[#E5E5E5] focus:border-[#ED1C24] focus:ring-2 focus:ring-[#ED1C24]/10 text-sm font-semibold text-[#111111] appearance-none outline-hidden transition-all shadow-xs cursor-pointer"
                >
                  <option value="Beginner (Level 1–4)">Beginner (Tiers 1–4: Crow Pose & Push-Up Base)</option>
                  <option value="Intermediate (Level 5–8)">Intermediate (Tiers 5–8: Handstand & Dips)</option>
                  <option value="Advanced (Level 9–12)">Advanced (Tiers 9–12: Muscle-Up & Back Lever)</option>
                  <option value="Elite (Level 13–17)">Elite (Tiers 13–17: Full Planche & Iron Cross)</option>
                </select>
                <ChevronDown className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Language Dropdown with Translate/Globe icon */}
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                Choose Language
              </label>
              <div className="relative">
                <Globe className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  style={{ WebkitAppearance: 'none', appearance: 'none', backgroundImage: 'none' }}
                  className="w-full h-[52px] pl-11 pr-10 rounded-[16px] bg-white border border-[#E5E5E5] focus:border-[#ED1C24] focus:ring-2 focus:ring-[#ED1C24]/10 text-sm font-semibold text-[#111111] appearance-none outline-hidden transition-all shadow-xs cursor-pointer"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi (हिंदी)</option>
                  <option value="Telugu">Telugu (తెలుగు)</option>
                  <option value="Spanish">Spanish (Español)</option>
                </select>
                <ChevronDown className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Phone Number with Country Flag Chip */}
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                Phone Number
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-2.5 z-10 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800">
                  <span>🇮🇳</span>
                  <span>+91</span>
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="98765 43210"
                  className="w-full h-[52px] pl-24 pr-11 rounded-[16px] bg-white border border-[#E5E5E5] focus:border-[#ED1C24] focus:ring-2 focus:ring-[#ED1C24]/10 text-sm font-semibold text-[#111111] outline-hidden transition-all shadow-xs"
                />
                <Phone className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Pinned Black "Continue" Button (#01) */}
        <div className="pt-6 pb-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playTone(350, 0.1, 'sine');
              setStep(2); // Go to S2
            }}
            className="w-full h-[56px] rounded-[20px] bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[17px] font-semibold shadow-md flex items-center justify-center transition-all cursor-pointer"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // S2: LAST STEP (#02, #03, #04)
  // =========================================================================
  if (step === 2) {
    return (
      <div className="min-h-screen w-full bg-white text-[#111111] flex flex-col justify-between p-4 sm:p-6 font-sans select-none max-w-[430px] mx-auto overflow-y-auto">
        
        <div>
          {/* App Bar & Both Segments Black */}
          <div className="flex items-center justify-between pt-1 pb-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-10 h-10 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black shadow-xs cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-[18px] font-semibold text-[#111111]">
              Let's Finish This Last Step
            </h1>
            <div className="w-10 h-10" />
          </div>

          {/* 2-Segment Progress Bar: Both Black (#02) */}
          <div className="grid grid-cols-2 gap-2 mb-6">
            <div className="h-1.5 rounded-full bg-[#111111]" />
            <div className="h-1.5 rounded-full bg-[#111111]" />
          </div>

          {/* Heading */}
          <div className="mb-5">
            <h2 className="text-[24px] font-bold text-[#111111] tracking-tight">
              Your plan is ready next
            </h2>
            <p className="text-[13px] text-[#9A9A9A] mt-1">
              Select where you train and calibrate your biometrics.
            </p>
          </div>

          {/* Where Will You Train Most? (#02, #03) */}
          <div className="mb-5">
            <label className="block text-[14px] font-semibold text-slate-800 mb-3">
              Where Will You Train Most?
            </label>
            <div className="grid grid-cols-2 gap-3.5">
              {/* Park / Calisthenics Bars Tile */}
              <div
                onClick={() => {
                  setTrainLocation('Park / Bars');
                  audioEngine.playTone(320, 0.08, 'sine');
                }}
                className={`h-[150px] rounded-[24px] p-4 flex flex-col items-center justify-between transition-all cursor-pointer border ${
                  trainLocation === 'Park / Bars'
                    ? 'bg-[#111111] text-white border-[#111111] shadow-md scale-[1.01]'
                    : 'bg-white text-slate-800 border-[#E5E5E5] hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className="w-full flex justify-end">
                  {trainLocation === 'Park / Bars' && (
                    <div className="w-5 h-5 rounded-full bg-[#ED1C24] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white stroke-[3]" />
                    </div>
                  )}
                </div>
                <div className="text-4xl my-auto">🌳</div>
                <span className={`text-[14px] font-bold ${trainLocation === 'Park / Bars' ? 'text-white' : 'text-slate-700'}`}>
                  Park / Bars
                </span>
              </div>

              {/* Home Workout Tile */}
              <div
                onClick={() => {
                  setTrainLocation('Home Workout');
                  audioEngine.playTone(320, 0.08, 'sine');
                }}
                className={`h-[150px] rounded-[24px] p-4 flex flex-col items-center justify-between transition-all cursor-pointer border ${
                  trainLocation === 'Home Workout'
                    ? 'bg-[#111111] text-white border-[#111111] shadow-md scale-[1.01]'
                    : 'bg-white text-slate-800 border-[#E5E5E5] hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className="w-full flex justify-end">
                  {trainLocation === 'Home Workout' && (
                    <div className="w-5 h-5 rounded-full bg-[#ED1C24] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white stroke-[3]" />
                    </div>
                  )}
                </div>
                <div className="text-4xl my-auto">🏠</div>
                <span className={`text-[14px] font-bold ${trainLocation === 'Home Workout' ? 'text-white' : 'text-slate-700'}`}>
                  Home Workout
                </span>
              </div>
            </div>
          </div>

          {/* SLIDE-IN EQUIPMENT ROW (#03, #04) */}
          {trainLocation === 'Home Workout' && (
            <div className="mb-5 animate-in fade-in slide-in-from-top-2 duration-200">
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <span>Do you have any workout equipment?</span>
              </label>

              <div
                onClick={() => setIsEquipmentOpen(true)}
                className="w-full p-4 rounded-[20px] bg-white border border-[#E5E5E5] hover:border-slate-300 flex items-center justify-between transition-all cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-lg">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[14px] font-bold text-[#111111]">
                      Add your equipment ({equipmentList.length})
                    </div>
                    <div className="text-[12px] text-[#9A9A9A]">
                      We'll personalise your workouts around it
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </div>
            </div>
          )}

          {/* Biometrics Dropdowns Opening Wheel Pickers (#02, #05, #06, #07) */}
          <div className="space-y-3.5 mb-6">
            
            {/* Weight Dropdown */}
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                Weight
              </label>
              <div
                onClick={() => setActivePicker('weight')}
                className="w-full h-[52px] px-4 rounded-[16px] bg-white border border-[#E5E5E5] hover:border-slate-300 flex items-center justify-between cursor-pointer shadow-xs"
              >
                <span className="text-sm font-bold text-[#111111]">
                  {weight} kg <span className="text-xs font-normal text-slate-400">({(weight * 2.20462).toFixed(1)} lbs)</span>
                </span>
                <ChevronDown className="w-5 h-5 text-slate-400" />
              </div>
            </div>

            {/* Height Dropdown */}
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                Height
              </label>
              <div
                onClick={() => setActivePicker('height')}
                className="w-full h-[52px] px-4 rounded-[16px] bg-white border border-[#E5E5E5] hover:border-slate-300 flex items-center justify-between cursor-pointer shadow-xs"
              >
                <span className="text-sm font-bold text-[#111111]">
                  {height} cm <span className="text-xs font-normal text-slate-400">({Math.floor(height / 30.48)}' {Math.round((height % 30.48) / 2.54)}")</span>
                </span>
                <ChevronDown className="w-5 h-5 text-slate-400" />
              </div>
            </div>

            {/* Age Dropdown */}
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                Age
              </label>
              <div
                onClick={() => setActivePicker('age')}
                className="w-full h-[52px] px-4 rounded-[16px] bg-white border border-[#E5E5E5] hover:border-slate-300 flex items-center justify-between cursor-pointer shadow-xs"
              >
                <span className="text-sm font-bold text-[#111111]">
                  {age} Years
                </span>
                <ChevronDown className="w-5 h-5 text-slate-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Pinned Black "Finish Setup" Button (#02, #03) */}
        <div className="pt-4 pb-2">
          <button
            type="button"
            onClick={() => {
              setStep(3); // Go to S4 Setting-up Experience
            }}
            className="w-full h-[56px] rounded-[20px] bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[17px] font-semibold shadow-md flex items-center justify-center transition-all cursor-pointer"
          >
            Finish Setup
          </button>
        </div>

        {/* WHEEL PICKER MODALS (#05, #06, #07) */}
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

        {/* EQUIPMENT SELECTION BOTTOM SHEET */}
        {isEquipmentOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
            <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
              <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mb-4" />
              
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-[#111111]">
                  Select Calisthenics Equipment
                </h3>
                <button
                  type="button"
                  onClick={() => setIsEquipmentOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 mb-6 max-h-[260px] overflow-y-auto pr-1">
                {[
                  'Pull-Up Bar',
                  'Parallettes / Dip Handles',
                  'Gymnastic Rings',
                  'Resistance Bands',
                  'Dip Station',
                  'Floor / Zero Equipment',
                ].map((item) => {
                  const isChecked = equipmentList.includes(item);
                  return (
                    <div
                      key={item}
                      onClick={() => toggleEquipment(item)}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                        isChecked
                          ? 'border-[#ED1C24] bg-red-50/60'
                          : 'border-[#E5E5E5] bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="text-sm font-bold text-[#111111]">{item}</span>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          isChecked ? 'bg-[#ED1C24] text-white' : 'border border-slate-300'
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsEquipmentOpen(false)}
                className="w-full h-[52px] rounded-[18px] bg-[#111111] text-white text-[16px] font-semibold cursor-pointer"
              >
                Save Equipment
              </button>
            </div>
          </div>
        )}

      </div>
    );
  }

  // =========================================================================
  // S4: SETTING-UP EXPERIENCE SCREEN (#08)
  // =========================================================================
  if (step === 3) {
    return (
      <div className="min-h-screen w-full bg-white text-[#111111] flex flex-col justify-between p-6 max-w-[430px] mx-auto font-sans select-none animate-in fade-in">
        
        <div className="text-center pt-8">
          <h2 className="text-[24px] font-bold text-[#111111] leading-tight">
            We're setting up your<br />
            <span className="text-[#ED1C24]">KAI Mastery experience</span>
          </h2>
          <p className="text-[13px] text-[#9A9A9A] mt-2 px-3">
            We'll personalize everything based on your goals so you get the best results.
          </p>

          {/* Concentric Faint Red Rings & Heartbeat Centerpiece (#08) */}
          <div className="relative my-10 flex items-center justify-center">
            {/* Outer Ring */}
            <div className="w-56 h-56 rounded-full border border-red-100 flex items-center justify-center relative">
              {/* Animated Progress Arc */}
              <div className="w-44 h-44 rounded-full border-4 border-[#ED1C24] border-t-transparent animate-spin duration-1000 flex items-center justify-center">
                {/* Inner Ring with Heartbeat */}
                <div className="w-32 h-32 rounded-full border border-red-200/60 flex items-center justify-center bg-red-50/40 shadow-xs">
                  <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-[#ED1C24]">
                    <Heart className="w-6 h-6 fill-[#ED1C24] animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Row White Checklist Card (#08) */}
          <div className="bg-white rounded-[24px] p-5 border border-[#E5E5E5] shadow-xs space-y-4 text-left">
            {[
              { title: 'Account created', sub: 'Welcome to KAI Mastery' },
              { title: 'Personalizing workouts', sub: 'Based on your goal & skill level' },
              { title: 'Building custom routine', sub: 'Form cues, sets and rest timers' },
              { title: 'Almost ready', sub: 'Finalizing your plan' },
            ].map((item, idx) => {
              const isDone = loadingTicks[idx];
              return (
                <div key={item.title} className="flex items-center gap-3.5 transition-all">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      isDone
                        ? 'bg-[#ED1C24] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-slate-300" />
                    )}
                  </div>
                  <div>
                    <div className="text-[14px] font-bold text-[#111111] leading-tight">
                      {item.title}
                    </div>
                    <div className="text-[12px] text-[#9A9A9A]">
                      {item.sub}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Loading Progress Bar */}
        <div className="pb-6 pt-4 text-center">
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-2.5">
            <div
              className="bg-[#ED1C24] h-full transition-all duration-700 rounded-full"
              style={{
                width: `${(loadingTicks.filter(Boolean).length / 4) * 100}%`,
              }}
            />
          </div>
          <span className="text-[11px] font-bold text-[#9A9A9A] uppercase tracking-wider">
            Preparing Calisthenics Mastery Engine...
          </span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // S5: FIRST-RUN GOAL MODAL (#09, #10)
  // =========================================================================
  if (step === 4) {
    const diff = targetWeight - weight;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in select-none">
        <div className="w-full max-w-[400px] bg-white rounded-[28px] p-6 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
          
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#ED1C24] flex items-center justify-center mx-auto mb-4">
            <Target className="w-6 h-6 stroke-[2.2]" />
          </div>

          <h3 className="text-[22px] font-bold text-[#111111] text-center tracking-tight">
            Set Your Target Weight
          </h3>
          <p className="text-[13px] text-[#9A9A9A] text-center mt-1 mb-5">
            Optimal strength-to-weight ratio for calisthenics levers.
          </p>

          {/* Target Weight Slider / Stepper (#09, #10) */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 mb-5 text-center">
            <div className="text-3xl font-black text-[#111111]">
              {targetWeight} kg
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-1">
              Current: {weight} kg •{' '}
              <span className={diff > 0 ? 'text-amber-600 font-bold' : diff < 0 ? 'text-emerald-600 font-bold' : 'text-slate-600'}>
                {diff > 0 ? `+${diff} kg (Lean Bulk)` : diff < 0 ? `${diff} kg (Cut)` : 'Maintain Weight'}
              </span>
            </div>

            <input
              type="range"
              min={45}
              max={110}
              value={targetWeight}
              onChange={(e) => setTargetWeight(Number(e.target.value))}
              className="w-full mt-4 accent-[#ED1C24] cursor-pointer"
            />
          </div>

          {/* Primary Calisthenics Skill Selection */}
          <div className="mb-6">
            <label className="block text-[13px] font-semibold text-slate-700 mb-2">
              Primary Skill Milestone
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: 'Planche', icon: '🤸' },
                { name: 'Front Lever', icon: '🧗' },
                { name: 'Handstand', icon: '🖐️' },
                { name: 'Muscle-Up', icon: '⚡' },
              ].map((skill) => (
                <button
                  key={skill.name}
                  type="button"
                  onClick={() => setPrimarySkill(skill.name)}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                    primarySkill === skill.name
                      ? 'border-[#ED1C24] bg-red-50/70 text-[#ED1C24]'
                      : 'border-[#E5E5E5] bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span>{skill.icon}</span>
                  <span>{skill.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Black "Set Goal" Button (#09) */}
          <button
            type="button"
            onClick={() => {
              audioEngine.playTone(400, 0.1, 'sine');
              setStep(5); // Go to S6 Daily Ready Modal
            }}
            className="w-full h-[56px] rounded-[20px] bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[17px] font-semibold shadow-md flex items-center justify-center transition-all cursor-pointer"
          >
            Set Goal
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // S6: DAILY READY TO TRAIN MODAL (#11)
  // =========================================================================
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in select-none">
      <div className="w-full max-w-[400px] bg-white rounded-[28px] p-6 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
        
        {/* Mascot / Athlete Graphic */}
        <div className="w-20 h-20 rounded-3xl bg-red-50 text-[#ED1C24] flex items-center justify-center mx-auto mb-4 text-4xl shadow-xs border border-red-100">
          🥋
        </div>

        <h3 className="text-[22px] font-bold text-[#111111] text-center tracking-tight">
          Ready to train today?
        </h3>
        <p className="text-[13px] text-[#9A9A9A] text-center mt-1 mb-6">
          Your Day 1 calibration workout is prepared.
        </p>

        {/* Warm-Up Toggle Switch (#11) */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
            <div>
              <div className="text-[14px] font-bold text-[#111111]">
                Include Warm-Up
              </div>
              <div className="text-[12px] text-[#9A9A9A]">
                Wrist & shoulder mobility primer (4 min)
              </div>
            </div>
          </div>

          {/* Toggle Pill */}
          <button
            type="button"
            onClick={() => setWarmUpEnabled(!warmUpEnabled)}
            className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
              warmUpEnabled ? 'bg-[#ED1C24]' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                warmUpEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Black "Let's Start" CTA (#11) */}
        <button
          type="button"
          onClick={handleFinishAll}
          className="w-full h-[56px] rounded-[20px] bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[17px] font-semibold shadow-md flex items-center justify-center transition-all cursor-pointer"
        >
          Let's Start
        </button>
      </div>
    </div>
  );
};
