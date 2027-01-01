import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Timer,
  Crown,
  Check,
  CheckCircle2,
  ChevronRight,
  Award,
  ShieldCheck,
  Flame,
  ArrowLeft,
  Bell,
  Lock,
  QrCode,
  Smartphone,
  CreditCard
} from 'lucide-react';
import { TalkToFitPoseThumb } from './kai/TalkToFitPoseThumb';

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
  const minVal = unitType === 'age' ? 14 : unitType === 'weight' ? 40 : 130;
  const maxVal = unitType === 'age' ? 80 : unitType === 'weight' ? 150 : 220;
  const defaultVal = unitType === 'weight' ? 75 : unitType === 'height' ? 170 : 23;
  const initialClamped = Math.min(maxVal, Math.max(minVal, Math.round(currentValue || defaultVal)));
  const [activeVal, setActiveVal] = useState<number>(initialClamped);
  const [wasOpen, setWasOpen] = useState<boolean>(isOpen);
  const scrollRef = useRef<HTMLDivElement>(null);
  const ITEM_HEIGHT = 44;

  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setActiveVal(initialClamped);
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = (initialClamped - minVal) * ITEM_HEIGHT;
      }
    });
  }, [isOpen, initialClamped, minVal]);

  if (!isOpen) return null;

  const values = Array.from({ length: maxVal - minVal + 1 }, (_, i) => minVal + i);
  const itemUnit = unitType === 'age' ? 'yrs' : selectedUnit;

  const handleWheelScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const idx = Math.min(values.length - 1, Math.max(0, Math.round(el.scrollTop / ITEM_HEIGHT)));
    const nextVal = minVal + idx;
    if (nextVal !== activeVal) {
      setActiveVal(nextVal);
    }
  };

  const scrollToValue = (val: number) => {
    const clamped = Math.min(maxVal, Math.max(minVal, Math.round(val)));
    setActiveVal(clamped);
    scrollRef.current?.scrollTo({
      top: (clamped - minVal) * ITEM_HEIGHT,
      behavior: 'smooth',
    });
  };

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
              aria-label="Close"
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

        {/* Scrollable Wheel Picker */}
        <div className="relative w-full h-[220px] my-4 select-none overflow-hidden">
          {/* Center Selection Highlight */}
          <div className="pointer-events-none absolute inset-x-0 top-[88px] h-[44px] rounded-2xl bg-slate-100 border border-slate-200/80 shadow-xs" />

          {/* Top & Bottom Fade Overlays */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white to-transparent z-10" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white to-transparent z-10" />

          <div
            ref={scrollRef}
            onScroll={handleWheelScroll}
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            className="relative z-0 h-full w-full overflow-y-auto snap-y snap-mandatory [&::-webkit-scrollbar]:hidden"
          >
            <div className="h-[88px]" />
            {values.map((val) => {
              const dist = Math.abs(val - activeVal);
              const isCenter = dist === 0;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => scrollToValue(val)}
                  className={`w-full h-[44px] snap-center flex items-center justify-center font-extrabold transition-colors cursor-pointer ${
                    isCenter
                      ? 'text-slate-900 text-xl'
                      : dist === 1
                      ? 'text-slate-500 text-base'
                      : 'text-slate-300 text-sm'
                  }`}
                >
                  {val} {itemUnit}
                </button>
              );
            })}
            <div className="h-[88px]" />
          </div>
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
// 3. KAI MASTERY PRO UPGRADE & PAYWALL (#41, #42, #43)
// ==========================================
interface UpgradeProModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  onSuccess?: () => void;
}

export const UpgradeProModal: React.FC<UpgradeProModalProps> = ({
  isOpen,
  onClose,
  userName = 'Athlete',
  onSuccess: _onSuccess,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('annual');
  const [selectedUpiApp, setSelectedUpiApp] = useState<'PhonePe' | 'Google Pay' | 'Paytm' | 'BHIM UPI'>('PhonePe');
  const [showCheckoutDrawer, setShowCheckoutDrawer] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'qr'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);

  if (!isOpen) return null;

  const currentPrice = selectedPlan === 'annual' ? 599 : 199;
  const currentPeriod = selectedPlan === 'annual' ? '/ Year' : '/ Month';

  const reviews = [
    {
      name: 'Pushkar Sharma',
      city: 'Pune, India',
      plan: 'Premium Yearly Access',
      time: '14 hours ago',
      rating: 5,
      text: 'From struggling with 3 pull-ups to holding my first 5-second crow pose and muscle-up. The tendon-safe volume progression is 100% worth it.'
    },
    {
      name: 'Aditya Varma',
      city: 'Hyderabad, India',
      plan: 'Premium Yearly Access',
      time: '1 day ago',
      rating: 5,
      text: 'No gym fees needed. The daily cues and structured 17 tiers gave me the exact blueprint I needed to stay consistent.'
    },
    {
      name: 'Rohan Mehra',
      city: 'Bengaluru, India',
      plan: 'Premium Yearly Access',
      time: '3 days ago',
      rating: 5,
      text: 'The biomechanics cues are phenomenal. Fixed my elbow flare on dips within a week.'
    }
  ];

  const handleStartCheckout = () => {
    setShowCheckoutDrawer(true);
  };

  const handleConfirmPayment = () => {
    setIsProcessing(false);
    setCheckoutNotice('Online payments are not configured yet. Pro checkout is coming soon.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm transition-opacity animate-in fade-in overflow-y-auto p-0 sm:p-4 select-none">
      <div
        className="w-full max-w-[430px] bg-white rounded-t-[32px] sm:rounded-[32px] p-5 pb-32 sm:pb-8 shadow-2xl border border-slate-100 flex flex-col items-center animate-in slide-in-from-bottom duration-300 relative my-auto max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header (#41) */}
        <div className="w-full flex items-center justify-between mb-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
            <Crown className="w-3.5 h-3.5 fill-[#FFD600] text-amber-600" />
            <span>KAI MASTERY PRO</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Title & Red Highlights (#41) */}
        <div className="w-full text-left mb-3">
          <h2 className="text-[22px] font-black text-[#111111] leading-tight">
            {userName.toUpperCase()}, Ready to Master{' '}
            <span className="text-[#ED1C24]">Elite Calisthenics</span> in 60–90 Days?
          </h2>
        </div>

        {/* Before / After Transformation Pair (#41, #42) */}
        <div className="w-full p-3.5 rounded-[24px] bg-slate-50 border border-[#E5E5E5] mb-4">
          <div className="flex items-center justify-between gap-3">
            {/* Day 1 Card */}
            <div className="flex-1 bg-white p-3 rounded-2xl border border-slate-200 text-center shadow-2xs">
              <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider mb-2">
                DAY 1
              </span>
              <div className="w-16 h-16 mx-auto mb-1 flex items-center justify-center">
                <TalkToFitPoseThumb
                  kaiId="crow_pose"
                  alt="Day 1 Baseline"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="text-[12px] font-bold text-[#111111]">Tuck Hold</div>
              <div className="text-[10px] text-slate-400 font-medium">0s • Joint Prep</div>
            </div>

            {/* Red "»" Circular Transition Badge (#41) */}
            <div className="w-9 h-9 rounded-full bg-[#ED1C24] text-white flex items-center justify-center font-bold text-sm shadow-md shrink-0">
              »
            </div>

            {/* Day 90 Card */}
            <div className="flex-1 bg-white p-3 rounded-2xl border border-red-200 text-center shadow-2xs">
              <span className="inline-block px-2 py-0.5 rounded-full bg-red-100 text-[#ED1C24] text-[10px] font-bold uppercase tracking-wider mb-2">
                DAY 90
              </span>
              <div className="w-16 h-16 mx-auto mb-1 flex items-center justify-center">
                <TalkToFitPoseThumb
                  kaiId="planche"
                  alt="Day 90 Mastery"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="text-[12px] font-bold text-[#111111]">Full Planche</div>
              <div className="text-[10px] text-[#2563EB] font-bold">12s Hold • Iron Body</div>
            </div>
          </div>
        </div>

        {/* 3 Green-Check Bullets (#41) */}
        <div className="w-full space-y-2 mb-4 text-xs font-semibold text-slate-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2.5]" />
            <span>Proven plans used by thousands of calisthenics practitioners</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2.5]" />
            <span>10,000+ workouts completed across 17 mastery tiers</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2.5]" />
            <span>Real results, progressive overload & zero tendon pain guarantee</span>
          </div>
        </div>

        {/* "What You'll Get" Horizontal 5-Tile Row (#41) */}
        <div className="w-full mb-4">
          <span className="text-[12px] font-bold text-slate-500 uppercase tracking-wider block mb-2 px-1">
            What You'll Get
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              { icon: '⚔️', title: 'Full Workout Plans' },
              { icon: '🛡️', title: 'Tendon Armor' },
              { icon: '🚫', title: 'Ad-Free Experience' },
              { icon: '🥗', title: 'Personalized Diet' },
              { icon: '📊', title: 'Daily Progress Tracking' }
            ].map((item, idx) => (
              <div
                key={idx}
                className="py-2 px-3 rounded-[16px] bg-slate-50 border border-[#E5E5E5] shrink-0 flex items-center gap-2 shadow-2xs"
              >
                <span className="text-base">{item.icon}</span>
                <span className="text-[12px] font-semibold text-[#111111] whitespace-nowrap">
                  {item.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Plan Cards (#41, #42) */}
        <div className="w-full space-y-3 mb-4">
          {/* Annual Plan (Best Value - 70% Off) */}
          <div
            onClick={() => setSelectedPlan('annual')}
            className={`relative p-4 rounded-[22px] border-2 transition-all cursor-pointer ${
              selectedPlan === 'annual'
                ? 'border-[#ED1C24] bg-red-50/30 shadow-md'
                : 'border-[#E5E5E5] bg-white hover:border-slate-300'
            }`}
          >
            <div className="absolute -top-3 left-4 px-3 py-0.5 rounded-full bg-[#ED1C24] text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-xs">
              <Award className="w-3 h-3" />
              <span>BEST VALUE</span>
            </div>

            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-bold text-[#111111] text-[15px]">
                  Premium Annual Access
                </h4>
                <p className="text-xs text-slate-400 font-semibold mb-1.5">
                  12 Months Full Vault & Biomechanics Lab
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-[#ED1C24]">₹599</span>
                  <span className="text-xs font-bold text-slate-500">/ Year</span>
                  <span className="text-[11px] text-slate-400 font-medium">(₹11.52 / Week)</span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedPlan === 'annual'
                      ? 'border-[#ED1C24] bg-[#ED1C24]'
                      : 'border-slate-300'
                  }`}
                >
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
            className={`p-4 rounded-[22px] border-2 transition-all cursor-pointer ${
              selectedPlan === 'monthly'
                ? 'border-[#ED1C24] bg-red-50/30 shadow-md'
                : 'border-[#E5E5E5] bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-bold text-[#111111] text-[15px]">
                  Monthly Access
                </h4>
                <p className="text-xs text-slate-400 font-semibold mb-1.5">
                  1 Month Full Access to All Workout Ladders
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-[#ED1C24]">₹199</span>
                  <span className="text-xs font-bold text-slate-500">/ Month</span>
                  <span className="text-[11px] text-slate-400 font-medium">(₹49.75 / Week)</span>
                </div>
              </div>

              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  selectedPlan === 'monthly'
                    ? 'border-[#ED1C24] bg-[#ED1C24]'
                    : 'border-slate-300'
                }`}
              >
                {selectedPlan === 'monthly' && <div className="w-2 h-2 rounded-full bg-white" />}
              </div>
            </div>
          </div>
        </div>

        {/* Recently Subscribed & Real Stories Carousel (#41, #42) */}
        <div className="w-full p-3.5 rounded-[22px] bg-slate-50 border border-[#E5E5E5] mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Verified Athlete Story
            </span>
            <div className="flex items-center gap-1">
              {[0, 1, 2].map((dot) => (
                <div
                  key={dot}
                  onClick={() => setActiveStoryIdx(dot)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeStoryIdx === dot ? 'w-4 bg-[#111111]' : 'w-1.5 bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center font-bold text-xs shrink-0">
              {reviews[activeStoryIdx].name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[#111111]">
                  {reviews[activeStoryIdx].name}
                </span>
                <span className="text-[10px] text-slate-400">• {reviews[activeStoryIdx].city}</span>
              </div>
              <div className="flex items-center gap-1 my-0.5 text-amber-500">
                {'★'.repeat(reviews[activeStoryIdx].rating)}
                <span className="text-[10px] text-slate-400 ml-1">
                  {reviews[activeStoryIdx].time}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                "{reviews[activeStoryIdx].text}"
              </p>
            </div>
          </div>
        </div>

        {/* Sticky Fixed Bottom Action Bar (#43) */}
        <div className="w-full pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2 px-1">
            <span>Pay via</span>
            <button
              type="button"
              onClick={() => {
                const apps: Array<'PhonePe' | 'Google Pay' | 'Paytm' | 'BHIM UPI'> = [
                  'PhonePe',
                  'Google Pay',
                  'Paytm',
                  'BHIM UPI',
                ];
                const nextIdx = (apps.indexOf(selectedUpiApp) + 1) % apps.length;
                setSelectedUpiApp(apps[nextIdx]);
              }}
              className="flex items-center gap-1 text-slate-900 font-extrabold cursor-pointer hover:text-[#2563EB]"
            >
              <span>📱 {selectedUpiApp} ▾</span>
            </button>
          </div>

          {/* Big Red Button with Crown (#43) */}
          <button
            type="button"
            onClick={handleStartCheckout}
            className="w-full h-14 rounded-[20px] bg-[#ED1C24] hover:bg-red-700 active:scale-[0.99] text-white font-bold text-[16px] shadow-lg shadow-red-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Crown className="w-5 h-5 fill-white" />
            <span>START PRO WITH ₹{currentPrice}{currentPeriod}</span>
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-2 text-[11px] font-semibold text-slate-400">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>100% Secure Payment • Razorpay / Google Play Billing</span>
          </div>
        </div>

      </div>

      {/* ---------------------------------------------------- */}
      {/* CHECKOUT DRAWER SHEET (#43)                          */}
      {/* ---------------------------------------------------- */}
      {showCheckoutDrawer && (
        <div className="fixed inset-0 z-60 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-[430px] bg-white rounded-t-[28px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[#111111] text-[18px]">
                Complete Your Payment
              </h3>
              <button
                type="button"
                onClick={() => setShowCheckoutDrawer(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Order Summary */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 mb-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Plan Selected:</span>
                <span className="font-bold text-[#111111]">
                  {selectedPlan === 'annual' ? 'Premium Annual (12 Months)' : 'Monthly Access'}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Amount:</span>
                <span className="font-bold text-[#111111]">₹{currentPrice}.00</span>
              </div>
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Taxes & GST:</span>
                <span className="text-emerald-600 font-bold">Included</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-[#111111]">
                <span>Total Due:</span>
                <span className="text-[#ED1C24]">₹{currentPrice}.00</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2 mb-5">
              {[
                { id: 'upi', label: 'UPI Fast Apps (PhonePe, GPay, Paytm)', icon: Smartphone },
                { id: 'qr', label: 'Scan BHIM UPI QR Code', icon: QrCode },
                { id: 'card', label: 'Debit / Credit Card / Netbanking', icon: CreditCard }
              ].map((m) => {
                const isSelected = paymentMethod === m.id;
                const IconComponent = m.icon;
                return (
                  <div
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id as any)}
                    className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[#2563EB] bg-blue-50/50 shadow-xs'
                        : 'border-[#E5E5E5] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <IconComponent className={`w-4 h-4 ${isSelected ? 'text-[#2563EB]' : 'text-slate-400'}`} />
                      <span className="text-xs font-bold text-[#111111]">{m.label}</span>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        isSelected ? 'border-[#2563EB] bg-[#2563EB]' : 'border-slate-300'
                      }`}
                    >
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* QR Simulation Preview if QR selected */}
            {paymentMethod === 'qr' && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center mb-4 animate-in fade-in">
                <div className="w-24 h-24 mx-auto bg-white border border-slate-300 rounded-xl p-2 flex items-center justify-center mb-2 shadow-2xs">
                  <QrCode className="w-20 h-20 text-slate-900" />
                </div>
                <span className="text-[11px] font-semibold text-slate-500">
                  Scan with any UPI app to pay ₹{currentPrice}
                </span>
              </div>
            )}

            {checkoutNotice && (
              <div className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold text-center">
                {checkoutNotice}
              </div>
            )}

            {/* Pay Button */}
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleConfirmPayment}
              className="w-full h-14 rounded-[20px] bg-[#111111] hover:bg-black active:scale-[0.99] text-white font-bold text-[15px] shadow-lg shadow-black/10 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Pay ₹{currentPrice} & Activate PRO</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

// ==========================================
// 4. NOTIFICATION SETTINGS MODAL (#45)
// ==========================================
interface NotificationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
}

export const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  isOpen,
  onClose,
  userName = 'Athlete',
}) => {
  const [workoutReminderTime, setWorkoutReminderTime] = useState('07:00 AM');
  const [workoutReminderFreq, setWorkoutReminderFreq] = useState<'daily' | 'weekdays'>('daily');
  const [hydrationAlerts, setHydrationAlerts] = useState(true);
  const [recoveryTips, setRecoveryTips] = useState(true);
  const [communityPings, setCommunityPings] = useState(false);
  const [quietHours, setQuietHours] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    try {
      localStorage.setItem(
        'kai_notification_prefs_v1',
        JSON.stringify({
          workoutReminderTime,
          workoutReminderFreq,
          hydrationAlerts,
          recoveryTips,
          communityPings,
          quietHours,
        })
      );
    } catch {
      // ignore storage errors
    }
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in select-none">
      <div
        className="w-full max-w-[430px] bg-white rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl border border-slate-100 flex flex-col animate-in slide-in-from-bottom duration-300 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-4" />

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-[#111111] text-[17px] leading-tight">
                Notification Settings
              </h3>
              <p className="text-xs text-[#9A9A9A] font-medium">
                Personalize daily training reminders & nudges
              </p>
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

        {/* Short Friendly Nudge Preview Card (#45) */}
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-medium text-red-900 mb-4 flex items-start gap-2.5">
          <Flame className="w-4 h-4 text-[#ED1C24] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block text-[#111111] mb-0.5">
              Live Nudge Preview (#45)
            </span>
            <span>
              "Don't Quit Here! 💪 {userName}, this small step today can shape your body and build iron tendon strength."
            </span>
          </div>
        </div>

        {/* Workout Reminder */}
        <div className="space-y-3 mb-4">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-[#E5E5E5] space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[13px] font-bold text-[#111111] block">
                  Daily Workout Reminder
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  Nudge before your scheduled training session
                </span>
              </div>
              <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#2563EB]">
                {workoutReminderTime}
              </span>
            </div>

            {/* Frequency Selection */}
            <div className="flex gap-2 pt-1">
              {(['daily', 'weekdays'] as const).map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => setWorkoutReminderFreq(freq)}
                  className={`flex-1 py-1.5 rounded-xl text-[11px] font-bold capitalize transition-all cursor-pointer ${
                    workoutReminderFreq === freq
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'bg-white border border-[#E5E5E5] text-slate-600'
                  }`}
                >
                  {freq === 'daily' ? 'Every Day' : 'Weekdays Only'}
                </button>
              ))}
            </div>

            {/* Time Presets */}
            <div className="flex gap-2 pt-1">
              {['06:30 AM', '07:00 AM', '05:30 PM', '07:00 PM'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setWorkoutReminderTime(t)}
                  className={`flex-1 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                    workoutReminderTime === t
                      ? 'bg-[#111111] text-white shadow-xs'
                      : 'bg-white border border-[#E5E5E5] text-slate-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Hydration Reminder */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-[#E5E5E5] flex items-center justify-between">
            <div>
              <span className="text-[13px] font-bold text-[#111111] block">
                Hydration Alerts (+250ml)
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Pings every 2 hours to meet daily water goal
              </span>
            </div>
            <input
              type="checkbox"
              checked={hydrationAlerts}
              onChange={() => setHydrationAlerts(!hydrationAlerts)}
              className="w-5 h-5 accent-[#2563EB] cursor-pointer"
            />
          </div>

          {/* Recovery & Tendon Tips */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-[#E5E5E5] flex items-center justify-between">
            <div>
              <span className="text-[13px] font-bold text-[#111111] block">
                Rest Day Recovery Tips
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Mobility & wrist decompression guidance
              </span>
            </div>
            <input
              type="checkbox"
              checked={recoveryTips}
              onChange={() => setRecoveryTips(!recoveryTips)}
              className="w-5 h-5 accent-[#2563EB] cursor-pointer"
            />
          </div>

          {/* Community Pings */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-[#E5E5E5] flex items-center justify-between">
            <div>
              <span className="text-[13px] font-bold text-[#111111] block">
                Community Reactions & Mentions
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                When athletes cheer your progression posts
              </span>
            </div>
            <input
              type="checkbox"
              checked={communityPings}
              onChange={() => setCommunityPings(!communityPings)}
              className="w-5 h-5 accent-[#2563EB] cursor-pointer"
            />
          </div>

          {/* Quiet Hours */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-[#E5E5E5] flex items-center justify-between">
            <div>
              <span className="text-[13px] font-bold text-[#111111] block">
                Quiet Hours (10 PM – 7 AM)
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Mute all audible pings during sleep
              </span>
            </div>
            <input
              type="checkbox"
              checked={quietHours}
              onChange={() => setQuietHours(!quietHours)}
              className="w-5 h-5 accent-[#2563EB] cursor-pointer"
            />
          </div>
        </div>

        {savedNotice && (
          <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold text-center">
            Notification preferences saved on this device.
          </div>
        )}

        {/* Save Button */}
        <button
          type="button"
          onClick={handleSave}
          className="w-full h-14 rounded-[20px] bg-[#111111] hover:bg-black text-white font-semibold text-[15px] shadow-lg shadow-black/10 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Check className="w-4 h-4 stroke-[2.5]" />
          <span>Save Notification Preferences</span>
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 5. LANGUAGE SELECT MODAL (#44)
// ==========================================
interface LanguageSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguage: string;
  onSelectLanguage: (lang: string) => void;
}

export const LanguageSelectModal: React.FC<LanguageSelectModalProps> = ({
  isOpen,
  onClose,
  currentLanguage,
  onSelectLanguage,
}) => {
  if (!isOpen) return null;

  const languages = [
    { code: 'en', name: 'English', native: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
    { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪' },
    { code: 'ja', name: 'Japanese', native: '日本語', flag: '🇯🇵' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in select-none">
      <div
        className="w-full max-w-[430px] bg-white rounded-t-[28px] sm:rounded-[28px] p-6 shadow-2xl border border-slate-100 flex flex-col items-center animate-in slide-in-from-bottom duration-300 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Grabber Handle */}
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mb-4" />

        {/* Top Header */}
        <div className="w-full flex items-center justify-between mb-4">
          <h3 className="font-bold text-[#111111] text-lg leading-tight">
            Select Language
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-black cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Languages List */}
        <div className="w-full space-y-2 mb-6">
          {languages.map((lang) => {
            const isSelected = currentLanguage.toLowerCase() === lang.name.toLowerCase();
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  onSelectLanguage(lang.name);
                  onClose();
                }}
                className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#2563EB] bg-blue-50/60 shadow-xs'
                    : 'border-[#E5E5E5] bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{lang.flag}</span>
                  <div className="text-left">
                    <span className={`text-[14px] block font-bold ${isSelected ? 'text-[#2563EB]' : 'text-[#111111]'}`}>
                      {lang.name}
                    </span>
                    <span className="text-[12px] text-slate-400 font-medium">
                      {lang.native}
                    </span>
                  </div>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

