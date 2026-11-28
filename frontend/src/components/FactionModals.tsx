import React, { useState } from 'react';
import { X, Timer, Crown, Check, CheckCircle2, ChevronRight, Award, ShieldCheck, Flame } from 'lucide-react';

// ==========================================
// 1. GENERIC WHEEL PICKER MODAL
// ==========================================
interface WheelPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  unitType?: 'weight' | 'height' | 'age';
  currentValue: number;
  onSelect: (val: number, unit?: string) => void;
}

export const WheelPickerModal: React.FC<WheelPickerModalProps> = ({
  isOpen,
  onClose,
  title,
  unitType = 'weight',
  currentValue,
  onSelect,
}) => {
  const [selectedUnit, setSelectedUnit] = useState<'kg' | 'lbs' | 'cm' | 'ft'>(
    unitType === 'weight' ? 'kg' : unitType === 'height' ? 'cm' : 'kg'
  );
  const [activeVal, setActiveVal] = useState<number>(currentValue || (unitType === 'weight' ? 75 : unitType === 'height' ? 170 : 23));

  if (!isOpen) return null;

  // Generate range of 5 visible values around activeVal
  const minVal = unitType === 'age' ? 14 : unitType === 'weight' ? 40 : 130;
  const maxVal = unitType === 'age' ? 80 : unitType === 'weight' ? 150 : 220;

  const getSubtext = () => {
    if (unitType === 'weight') {
      return selectedUnit === 'kg' 
        ? `${(activeVal * 2.20462).toFixed(1)} lbs` 
        : `${(activeVal / 2.20462).toFixed(1)} kg`;
    }
    if (unitType === 'height') {
      const totalInches = Math.round(activeVal / 2.54);
      const feet = Math.floor(totalInches / 12);
      const inches = totalInches % 12;
      return `${feet} ft ${inches} in`;
    }
    return '';
  };

  const handleDone = () => {
    onSelect(activeVal, selectedUnit);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div 
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 pb-8 shadow-2xl border border-slate-100 flex flex-col items-center animate-in slide-in-from-bottom duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Grabber Handle */}
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mb-4" />

        {/* Header Row */}
        <div className="w-full flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900 text-lg tracking-tight">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {unitType === 'weight' && (
              <div className="flex bg-slate-100 rounded-xl p-0.5 border border-slate-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setSelectedUnit('kg')}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    selectedUnit === 'kg' ? 'bg-[#DC2626] text-white shadow-sm' : 'text-slate-500'
                  }`}
                >
                  kg
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedUnit('lbs')}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    selectedUnit === 'lbs' ? 'bg-[#DC2626] text-white shadow-sm' : 'text-slate-500'
                  }`}
                >
                  lbs
                </button>
              </div>
            )}

            {unitType === 'height' && (
              <div className="flex bg-slate-100 rounded-xl p-0.5 border border-slate-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setSelectedUnit('cm')}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    selectedUnit === 'cm' ? 'bg-[#DC2626] text-white shadow-sm' : 'text-slate-500'
                  }`}
                >
                  cm
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedUnit('ft')}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    selectedUnit === 'ft' ? 'bg-[#DC2626] text-white shadow-sm' : 'text-slate-500'
                  }`}
                >
                  ft
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Big Display Value */}
        <div className="w-full text-left pl-2 mb-2 flex items-baseline justify-between relative">
          <div>
            <div className="text-4xl font-black text-slate-900 tracking-tight">
              {activeVal} {unitType === 'age' ? 'yrs' : selectedUnit}
            </div>
            {getSubtext() && (
              <div className="text-xs font-semibold text-slate-400 mt-0.5">
                {getSubtext()}
              </div>
            )}
          </div>
          {/* Red indicator bar on right matching gym faction */}
          <div className="w-1.5 h-10 bg-[#DC2626] rounded-full mr-2" />
        </div>

        {/* Wheel Roller Simulator */}
        <div className="w-full my-4 py-2 flex flex-col items-center gap-1 select-none">
          {[-2, -1, 0, 1, 2].map((offset) => {
            const val = activeVal + offset;
            if (val < minVal || val > maxVal) return null;
            const isCenter = offset === 0;

            return (
              <button
                key={val}
                type="button"
                onClick={() => setActiveVal(val)}
                className={`w-full py-2.5 rounded-2xl text-center font-extrabold transition-all ${
                  isCenter
                    ? 'bg-slate-100 text-slate-900 text-xl shadow-xs border border-slate-200/80 scale-102'
                    : 'text-slate-400 text-sm hover:text-slate-600'
                }`}
              >
                {val} {unitType === 'age' ? 'yrs' : unitType === 'height' ? 'cm' : 'kg'}
              </button>
            );
          })}
        </div>

        {/* Quick Stepper Controls */}
        <div className="w-full flex justify-between gap-3 mb-5 px-2">
          <button
            type="button"
            onClick={() => setActiveVal((prev) => Math.max(minVal, prev - 1))}
            className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold transition-all"
          >
            - 1
          </button>
          <button
            type="button"
            onClick={() => setActiveVal((prev) => Math.min(maxVal, prev + 1))}
            className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold transition-all"
          >
            + 1
          </button>
        </div>

        {/* Done Button */}
        <button
          type="button"
          onClick={handleDone}
          className="w-full py-4 rounded-2xl bg-black hover:bg-slate-900 active:scale-98 text-white font-black text-sm tracking-wide shadow-lg transition-all"
        >
          Done
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 2. REST TIME MODAL
// ==========================================
interface RestTimeModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSeconds: number;
  onSelect: (sec: number) => void;
}

export const RestTimeModal: React.FC<RestTimeModalProps> = ({
  isOpen,
  onClose,
  selectedSeconds,
  onSelect,
}) => {
  const [current, setCurrent] = useState<number>(selectedSeconds || 45);

  if (!isOpen) return null;

  const options = [
    { label: '15', sub: 'sec', sec: 15 },
    { label: '30', sub: 'sec', sec: 30 },
    { label: '45', sub: 'sec', sec: 45, recommended: true },
    { label: '1', sub: 'min', sec: 60 },
    { label: '2', sub: 'mins', sec: 120 },
    { label: '3', sub: 'mins', sec: 180 },
  ];

  const handleContinue = () => {
    onSelect(current);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div 
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-8 shadow-2xl border border-slate-100 flex flex-col items-center animate-in slide-in-from-bottom duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Grabber Handle */}
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mb-4" />

        {/* Top Header */}
        <div className="w-full flex items-start justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/25">
              <Timer className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg leading-tight">
                Select Rest Time
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Rest between sets for this workout
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Grid of Options (#37, #38) */}
        <div className="w-full grid grid-cols-3 gap-3 mb-6">
          {options.map((opt) => {
            const isSelected = current === opt.sec;
            return (
              <button
                key={opt.sec}
                type="button"
                onClick={() => setCurrent(opt.sec)}
                className={`relative py-4 px-3 rounded-2xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#2563EB] bg-[#EFF6FF] shadow-sm'
                    : 'border-slate-200/90 bg-slate-50/70 hover:bg-slate-100'
                }`}
              >
                {opt.recommended && (
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#2563EB] text-[9px] font-black uppercase text-white tracking-wider whitespace-nowrap shadow-xs">
                    Recommended
                  </span>
                )}
                {isSelected && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#2563EB] flex items-center justify-center text-white">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}
                <span className="text-2xl font-black text-slate-900 tracking-tight">
                  {opt.label}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {opt.sub}
                </span>
              </button>
            );
          })}
        </div>

        {/* Blue Gradient Continue Button (#37, #38) */}
        <button
          type="button"
          onClick={handleContinue}
          className="w-full h-14 rounded-[20px] bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:opacity-95 active:scale-[0.99] text-white font-semibold text-[15px] shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <span>Continue</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 2.5. INJURY CHECK BOTTOM SHEET (#35)
// ==========================================
interface InjuryCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: (selectedInjuries: string[]) => void;
}

export const InjuryCheckModal: React.FC<InjuryCheckModalProps> = ({
  isOpen,
  onClose,
  onContinue,
}) => {
  const [selected, setSelected] = useState<string[]>(['No Injuries']);

  if (!isOpen) return null;

  const injuryOptions = [
    { id: 'No Injuries', label: 'No Injuries', isDefault: true },
    { id: 'Back pain', label: 'Back pain' },
    { id: 'Ankle injury', label: 'Ankle injury' },
    { id: 'Hip injury', label: 'Hip injury' },
    { id: 'Elbow injury', label: 'Elbow injury' },
    { id: 'Neck pain', label: 'Neck pain' },
    { id: 'Knee injury', label: 'Knee injury' },
    { id: 'Shoulder injury', label: 'Shoulder injury' },
    { id: 'Wrist injury', label: 'Wrist injury' },
  ];

  const toggleInjury = (id: string) => {
    if (id === 'No Injuries') {
      setSelected(['No Injuries']);
      return;
    }
    setSelected((prev) => {
      const filtered = prev.filter((i) => i !== 'No Injuries');
      const next = filtered.includes(id)
        ? filtered.filter((i) => i !== id)
        : [...filtered, id];
      return next.length === 0 ? ['No Injuries'] : next;
    });
  };

  const hasSpecificInjuries = selected.some((s) => s !== 'No Injuries');

  const handleFinish = () => {
    onContinue(selected);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in select-none">
      <div
        className="w-full max-w-[430px] bg-white rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl border border-slate-100 flex flex-col items-center animate-in slide-in-from-bottom duration-300 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Grabber Handle */}
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mb-4" />

        {/* Top Header (#35) */}
        <div className="w-full flex items-start justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#EBF5FF] text-[#2563EB] flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="font-bold text-[#111111] text-lg leading-tight">
                Any injuries or conditions?
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body (#35) */}
        <p className="w-full text-xs text-[#9A9A9A] font-medium leading-relaxed mb-4">
          We'll warn you before exercises that could aggravate them. Select all that apply, or continue if none do.
        </p>

        {/* 2-Column Grid (#35) */}
        <div className="w-full grid grid-cols-2 gap-2.5 mb-5">
          {injuryOptions.map((item) => {
            const isChecked = selected.includes(item.id);
            const isNoInjuries = item.id === 'No Injuries';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleInjury(item.id)}
                className={`p-3.5 rounded-[18px] border text-left flex items-center justify-between transition-all cursor-pointer ${
                  isChecked
                    ? isNoInjuries
                      ? 'border-[#111111] bg-slate-50 text-[#111111] font-bold shadow-xs'
                      : 'border-[#ED1C24] bg-red-50/70 text-[#ED1C24] font-bold shadow-xs'
                    : 'border-[#E5E5E5] bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isNoInjuries && (
                    <ShieldCheck className={`w-4 h-4 ${isChecked ? 'text-[#111111]' : 'text-slate-400'}`} />
                  )}
                  <span className="text-[13px]">{item.label}</span>
                </div>
                {isChecked && (
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${isNoInjuries ? 'bg-[#111111] text-white' : 'bg-[#ED1C24] text-white'}`}>
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Tendon warning if specific injury is selected */}
        {hasSpecificInjuries && (
          <div className="w-full p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold mb-4 flex items-center gap-2 animate-in fade-in">
            <Flame className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Tendon-Safe Guard: Exercises stressing {selected.join(', ')} will be auto-flagged and regressed.</span>
          </div>
        )}

        {/* Action Button (#35) */}
        <button
          type="button"
          onClick={handleFinish}
          className="w-full h-14 rounded-[20px] bg-[#111111] hover:bg-black text-white font-semibold text-[15px] shadow-lg shadow-black/10 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          {hasSpecificInjuries
            ? `Continue (${selected.length} Selected)`
            : 'None of these — Continue'}
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 3. KAI MASTERY PRO UPGRADE MODAL
// ==========================================
interface UpgradeProModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
}

export const UpgradeProModal: React.FC<UpgradeProModalProps> = ({
  isOpen,
  onClose,
  userName = 'Warrior',
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('annual');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm transition-opacity animate-in fade-in overflow-y-auto p-0 sm:p-4">
      <div 
        className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-28 sm:pb-8 shadow-2xl border border-slate-100 flex flex-col items-center animate-in slide-in-from-bottom duration-300 relative my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Back / Close Button */}
        <div className="w-full flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-black">
            <Crown className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>KAI MASTERY PRO</span>
          </div>
        </div>

        {/* Hero Title & Subtitle */}
        <div className="w-full text-left mb-4">
          <h2 className="text-2xl font-black text-slate-900 leading-tight">
            {userName.toUpperCase()}, Ready to Master <span className="text-[#DC2626]">Elite Calisthenics</span> in 60–90 Days?
          </h2>
          <div className="space-y-1.5 mt-3 text-xs font-semibold text-slate-600">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Proven 17-Skill Tier Ladders calibrated to your tendons</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>10,000+ Calisthenics reps logged with Audio Biomechanics</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Full Anatomical Muscle Lab with dynamic 3D activation</span>
            </div>
          </div>
        </div>

        {/* Feature Ticker Horizontal Row */}
        <div className="w-full flex items-center gap-2 overflow-x-auto no-scrollbar py-2 border-y border-slate-100 mb-5">
          {[
            'Full Skill Plans',
            'Tendon Armor',
            'Ad-Free Vault',
            'Personalized Overload',
            'Biomechanics 3D'
          ].map((feat) => (
            <span
              key={feat}
              className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold whitespace-nowrap"
            >
              • {feat}
            </span>
          ))}
        </div>

        {/* Pricing Cards */}
        <div className="w-full space-y-3 mb-5">
          {/* Annual Plan (Best Value) */}
          <div
            onClick={() => setSelectedPlan('annual')}
            className={`relative p-5 rounded-2xl border-2 transition-all cursor-pointer ${
              selectedPlan === 'annual'
                ? 'border-[#DC2626] bg-red-50/20 shadow-md'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="absolute -top-3 left-4 px-3 py-0.5 rounded-full bg-[#DC2626] text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm">
              <Award className="w-3 h-3" />
              <span>Best Value</span>
            </div>

            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-black text-slate-900 text-base">
                  Premium Annual Access
                </h4>
                <p className="text-xs text-slate-400 font-semibold mb-2">
                  12 Months Unlimited Vault & Skill Coaching
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-[#DC2626]">₹599</span>
                  <span className="text-xs font-bold text-slate-500">/ Year</span>
                  <span className="text-[11px] text-slate-400 font-medium">(₹11.52 / Week)</span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  selectedPlan === 'annual' ? 'border-[#DC2626] bg-[#DC2626]' : 'border-slate-300'
                }`}>
                  {selectedPlan === 'annual' && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-black">
                  SAVE 70%
                </span>
              </div>
            </div>
          </div>

          {/* Monthly Plan */}
          <div
            onClick={() => setSelectedPlan('monthly')}
            className={`p-5 rounded-2xl border-2 transition-all cursor-pointer ${
              selectedPlan === 'monthly'
                ? 'border-[#DC2626] bg-red-50/20 shadow-md'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-black text-slate-900 text-base">
                  Monthly Access
                </h4>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="text-2xl font-black text-[#DC2626]">₹199</span>
                  <span className="text-xs font-bold text-slate-500">/ Month</span>
                  <span className="text-[11px] text-slate-400 font-medium">(₹49.75 / Week)</span>
                </div>
              </div>

              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                selectedPlan === 'monthly' ? 'border-[#DC2626] bg-[#DC2626]' : 'border-slate-300'
              }`}>
                {selectedPlan === 'monthly' && <div className="w-2 h-2 rounded-full bg-white" />}
              </div>
            </div>
          </div>
        </div>

        {/* Recently Subscribed Social Proof */}
        <div className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 flex items-center justify-center text-white font-black text-xs shadow-xs">
              <Flame className="w-4 h-4 fill-white" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-slate-900">
                Pushkar • Pune, India
              </div>
              <div className="text-[11px] text-slate-400 font-medium">
                Upgraded to Premium Yearly • Joined 14h ago
              </div>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">
            PRO
          </span>
        </div>

        {/* Sticky Fixed Bottom Bar for Mobile */}
        <div className="w-full pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2 px-1">
            <span>Pay via</span>
            <span className="flex items-center gap-1 text-slate-900 font-extrabold">
              📱 PhonePe / GPay / UPI ▾
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              alert(`Kai Mastery Pro activated for ${selectedPlan === 'annual' ? '₹599/Year' : '₹199/Month'}! Welcome to the Inner Circle.`);
              onClose();
            }}
            className="w-full py-4 rounded-2xl bg-[#DC2626] hover:bg-red-700 active:scale-98 text-white font-black text-sm tracking-wide shadow-xl shadow-red-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Crown className="w-4 h-4 fill-white" />
            <span>START PRO WITH {selectedPlan === 'annual' ? '₹599' : '₹199'}</span>
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-2 text-[11px] font-semibold text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>100% Secure Payment • Cancel anytime</span>
          </div>
        </div>
      </div>
    </div>
  );
};
