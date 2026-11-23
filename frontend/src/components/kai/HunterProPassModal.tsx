import React, { useState } from 'react';
import {
  X,
  Zap,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Flame,
  Smartphone,
  CreditCard,
  Crown
} from 'lucide-react';
import {
  PRO_TIERS,
  LAUNCH_OFFER,
  detectUserRegion,
  setUserProStatus,
  launchCashfreeCheckout,
  launchDodoCheckout,
} from '../../lib/paymentConfig';
import type { PaymentRegion, ProTier } from '../../lib/paymentConfig';
import { audioEngine } from '../../lib/audioEngine';

interface HunterProPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlockSuccess?: () => void;
  customerName?: string;
  customerEmail?: string;
}

export const HunterProPassModal: React.FC<HunterProPassModalProps> = ({
  isOpen,
  onClose,
  onUnlockSuccess,
  customerName = 'Hunter',
  customerEmail = '',
}) => {
  const [region, setRegion] = useState<PaymentRegion>(() => detectUserRegion());
  const [selectedTier, setSelectedTier] = useState<ProTier>('hunter_pass');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successCelebration, setSuccessCelebration] = useState(false);

  if (!isOpen) return null;

  const currentPlan = PRO_TIERS.find((p) => p.id === selectedTier) || PRO_TIERS[0];
  const priceInfo = region === 'IN' ? currentPlan.price.IN : currentPlan.price.INTL;

  const handleCheckout = async () => {
    setIsProcessing(true);
    audioEngine.playChime();

    try {
      if (region === 'IN') {
        // Cashfree for India
        await launchCashfreeCheckout({
          tier: selectedTier,
          customerName,
          customerEmail,
          onSuccess: () => {
            setSuccessCelebration(true);
            audioEngine.playRankUpFanfare();
            setTimeout(() => {
              if (onUnlockSuccess) onUnlockSuccess();
              onClose();
            }, 2000);
          },
        });
      } else {
        // Dodo Payments for International (Apple Pay / Global Cards)
        await launchDodoCheckout({
          tier: selectedTier,
          customerEmail,
          onSuccess: () => {
            setSuccessCelebration(true);
            audioEngine.playRankUpFanfare();
            setTimeout(() => {
              if (onUnlockSuccess) onUnlockSuccess();
              onClose();
            }, 2000);
          },
        });
      }
    } catch (err) {
      console.error('Payment checkout failed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSandboxInstantUnlock = () => {
    setUserProStatus(true, selectedTier);
    audioEngine.playRankUpFanfare();
    setSuccessCelebration(true);
    setTimeout(() => {
      if (onUnlockSuccess) onUnlockSuccess();
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-[480px] my-auto bg-white rounded-[2.5rem] border-2 border-purple-200/90 shadow-[0_20px_60px_-15px_rgba(109,40,217,0.25)] overflow-hidden text-slate-900 flex flex-col max-h-[92vh]">
        
        {/* Ambient Subtle Glow */}
        <div className="absolute top-0 -left-1/4 w-80 h-80 bg-purple-200/40 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute top-1/3 -right-1/4 w-80 h-80 bg-amber-100/50 rounded-full blur-[80px] pointer-events-none" />

        {/* Modal Header */}
        <div className="relative p-5 sm:p-6 pb-3 border-b border-purple-100 flex items-center justify-between bg-gradient-to-r from-purple-50/70 via-white to-purple-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 p-0.5 shadow-md shadow-amber-500/20">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center text-amber-500">
                <Crown className="w-5 h-5 fill-current" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-black text-[#7C3AED] tracking-widest uppercase">
                  SYSTEM DIRECTIVE
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                Hunter Pro Awakening Pass
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-purple-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="relative p-5 sm:p-6 overflow-y-auto space-y-4">
          
          {/* Awakening Launch Offer Urgency Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-purple-50 border-2 border-amber-300 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-600 fill-amber-600 animate-pulse flex-shrink-0" />
                <span className="text-xs font-black text-amber-800 tracking-wide uppercase">
                  Awakening Launch Offer • {priceInfo.savingsPercent}% OFF
                </span>
              </div>
              <span className="text-[10px] font-mono font-black bg-amber-500 text-slate-950 px-2.5 py-0.5 rounded-full animate-pulse shadow-sm">
                {LAUNCH_OFFER.remainingSlots} SLOTS LEFT
              </span>
            </div>

            <p className="text-xs font-black text-slate-900 leading-snug">
              {region === 'IN' ? LAUNCH_OFFER.headline : LAUNCH_OFFER.headlineIntl}
            </p>

            <div className="flex items-center justify-between text-[10px] text-slate-600 pt-1 border-t border-amber-200/80 font-medium">
              <span>{LAUNCH_OFFER.revertWarning}</span>
              <span className="font-mono text-amber-700 font-extrabold">
                {LAUNCH_OFFER.claimedSlots}/{LAUNCH_OFFER.totalSlots} Claimed
              </span>
            </div>

            {/* Visual slots progress bar */}
            <div className="w-full h-2 rounded-full bg-amber-100 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                style={{ width: `${(LAUNCH_OFFER.claimedSlots / LAUNCH_OFFER.totalSlots) * 100}%` }}
              />
            </div>
          </div>

          {/* Region / Currency Switcher (Dual Engine) */}
          <div className="p-1 rounded-2xl bg-purple-50/80 border border-purple-200 flex items-center gap-1">
            <button
              onClick={() => {
                setRegion('IN');
                audioEngine.playChime();
              }}
              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                region === 'IN'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>🇮🇳</span>
              <span>India (UPI / GPay)</span>
            </button>
            <button
              onClick={() => {
                setRegion('INTL');
                audioEngine.playChime();
              }}
              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                region === 'INTL'
                  ? 'bg-[#7C3AED] text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>🌍</span>
              <span>International (Apple Pay)</span>
            </button>
          </div>

          {/* Pricing Tiers Selection */}
          <div className="grid grid-cols-2 gap-2.5">
            {PRO_TIERS.map((tier) => {
              const p = region === 'IN' ? tier.price.IN : tier.price.INTL;
              const isSelected = selectedTier === tier.id;

              return (
                <div
                  key={tier.id}
                  onClick={() => {
                    setSelectedTier(tier.id);
                    audioEngine.playChime();
                  }}
                  className={`relative p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-purple-50/90 border-[#7C3AED] shadow-md shadow-purple-500/10'
                      : 'bg-white border-purple-100 hover:border-purple-300 hover:bg-slate-50'
                  }`}
                >
                  {tier.badge && (
                    <span
                      className={`absolute -top-2 left-3 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                        tier.popular
                          ? 'bg-[#7C3AED] text-white shadow-sm'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {tier.badge}
                    </span>
                  )}
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900 mt-1">
                      {tier.title}
                    </h4>
                    <span className="inline-block mt-0.5 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
                      {tier.durationLabel}
                    </span>
                    <p className="text-[10px] text-slate-500 line-clamp-1 mt-1 font-medium">
                      {region === 'IN' ? tier.dailyCostLabel.IN : tier.dailyCostLabel.INTL}
                    </p>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-purple-100">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-black text-slate-900">
                        {p.symbol}{p.discounted}
                      </span>
                      <span className="text-xs text-slate-400 line-through">
                        {p.symbol}{p.original}
                      </span>
                    </div>
                    <span className="text-[9px] font-extrabold text-emerald-600 block">
                      Save {p.savingsPercent}% Upfront
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* What's Unlocked Checklist */}
          <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-2.5">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block mb-1">
              PRO HUNTER PRIVILEGES INCLUDED:
            </span>
            {currentPlan.features.map((feature, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{feature}</span>
              </div>
            ))}
          </div>

          {/* Gateway Routing Notice */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
            <div className="flex items-center gap-2">
              {region === 'IN' ? (
                <>
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                  <span>
                    Powered by <strong className="text-slate-900">Cashfree Payments</strong> (1-Tap UPI)
                  </span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 text-[#7C3AED]" />
                  <span>
                    Powered by <strong className="text-slate-900">Dodo Payments</strong> (Apple Pay / Global)
                  </span>
                </>
              )}
            </div>
            <span className="text-[10px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              {region === 'IN' ? '0% CONVENIENCE FEE' : '100% VAT INCLUDED'}
            </span>
          </div>

          {/* Success Notification Animation */}
          {successCelebration && (
            <div className="p-4 rounded-2xl bg-emerald-100 border border-emerald-300 text-center animate-bounce">
              <span className="text-sm font-black text-emerald-800 block">
                🎉 HUNTER AWAKENED! PRO PASS ACTIVATED!
              </span>
              <span className="text-xs text-emerald-700 mt-1 block">
                Loading all mastery tiers & voice engine...
              </span>
            </div>
          )}

          {/* Primary Action Button */}
          <button
            onClick={handleCheckout}
            disabled={isProcessing || successCelebration}
            className={`w-full py-4 px-6 rounded-2xl font-black text-sm tracking-wide uppercase transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer ${
              region === 'IN'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-emerald-500/25 hover:brightness-105 active:scale-[0.98]'
                : 'bg-gradient-to-r from-[#7C3AED] to-indigo-600 text-white shadow-purple-500/25 hover:brightness-105 active:scale-[0.98]'
            } disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Opening Secure Checkout...</span>
              </div>
            ) : region === 'IN' ? (
              <>
                <Zap className="w-4 h-4 fill-current text-amber-300" />
                <span>
                  Pay {priceInfo.symbol}{priceInfo.discounted} ({currentPlan.durationLabel}) with UPI
                </span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 fill-current text-amber-300" />
                <span>
                  Pay {priceInfo.symbol}{priceInfo.discounted} ({currentPlan.durationLabel}) with Apple Pay
                </span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </button>

          {/* Sandbox Instant Unlock Button (for rapid live testing) */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] text-slate-500 flex items-center gap-1 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              30-Day Solo Mastery Guarantee
            </span>

            <button
              onClick={handleSandboxInstantUnlock}
              type="button"
              className="text-[10px] text-[#7C3AED] hover:text-purple-800 underline font-mono cursor-pointer font-bold"
            >
              [Test Sandbox Unlock]
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
