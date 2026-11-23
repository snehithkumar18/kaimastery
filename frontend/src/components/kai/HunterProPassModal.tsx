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
  customerName = 'Athlete',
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-[480px] my-auto bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden text-slate-900 flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="relative p-5 pb-3 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Crown className="w-4 h-4 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-semibold text-[#7C3AED] tracking-wider uppercase">
                  PRO MEMBERSHIP
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                KAI Pro Athlete Pass
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="relative p-5 overflow-y-auto space-y-4 bg-white">
          
          {/* Awakening Launch Offer Urgency Banner */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-600 fill-amber-600 flex-shrink-0" />
                <span className="text-xs font-bold text-amber-800 tracking-wide uppercase">
                  Launch Offer • {priceInfo.savingsPercent}% OFF
                </span>
              </div>
              <span className="text-[10px] font-semibold bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full">
                {LAUNCH_OFFER.remainingSlots} SLOTS LEFT
              </span>
            </div>

            <p className="text-xs font-semibold text-slate-900 leading-snug">
              {region === 'IN' ? LAUNCH_OFFER.headline : LAUNCH_OFFER.headlineIntl}
            </p>

            <div className="flex items-center justify-between text-[10px] text-slate-600 pt-1 border-t border-amber-200/60 font-medium">
              <span>{LAUNCH_OFFER.revertWarning}</span>
              <span className="text-amber-800 font-bold">
                {LAUNCH_OFFER.claimedSlots}/{LAUNCH_OFFER.totalSlots} Claimed
              </span>
            </div>

            {/* Visual slots progress bar */}
            <div className="w-full h-1.5 rounded-full bg-amber-200/80 overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full"
                style={{ width: `${(LAUNCH_OFFER.claimedSlots / LAUNCH_OFFER.totalSlots) * 100}%` }}
              />
            </div>
          </div>

          {/* Region / Currency Switcher (Dual Engine) */}
          <div className="p-1 rounded-xl bg-slate-100 border border-slate-200 flex items-center gap-1">
            <button
              onClick={() => {
                setRegion('IN');
                audioEngine.playChime();
              }}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                region === 'IN'
                  ? 'bg-emerald-600 text-white shadow-sm'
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
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                region === 'INTL'
                  ? 'bg-[#7C3AED] text-white shadow-sm'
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
                  className={`relative p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-purple-50/50 border-2 border-[#7C3AED] shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {tier.badge && (
                    <span
                      className={`absolute -top-2 left-3 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        tier.popular
                          ? 'bg-[#7C3AED] text-white'
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}
                    >
                      {tier.badge}
                    </span>
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 mt-0.5">
                      {tier.title}
                    </h4>
                    <span className="inline-block mt-0.5 text-[9px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {tier.durationLabel}
                    </span>
                    <p className="text-[10px] text-slate-500 line-clamp-1 mt-1">
                      {region === 'IN' ? tier.dailyCostLabel.IN : tier.dailyCostLabel.INTL}
                    </p>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-slate-100">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-bold text-slate-900">
                        {p.symbol}{p.discounted}
                      </span>
                      <span className="text-xs text-slate-400 line-through">
                        {p.symbol}{p.original}
                      </span>
                    </div>
                    <span className="text-[9px] font-semibold text-emerald-600 block">
                      Save {p.savingsPercent}% Upfront
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* What's Unlocked Checklist */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              PRO MEMBERSHIP PRIVILEGES INCLUDED:
            </span>
            {currentPlan.features.map((feature, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{feature}</span>
              </div>
            ))}
          </div>

          {/* Gateway Routing Notice */}
          <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-[11px] text-slate-600">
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
            <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              {region === 'IN' ? '0% CONVENIENCE FEE' : '100% VAT INCLUDED'}
            </span>
          </div>

          {/* Success Notification Animation */}
          {successCelebration && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <span className="text-sm font-bold text-emerald-800 block">
                KAI PRO ACTIVATED!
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
            className={`w-full py-3.5 px-5 rounded-xl font-bold text-sm tracking-wide transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
              region === 'IN'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white'
            } disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Opening Secure Checkout...</span>
              </div>
            ) : region === 'IN' ? (
              <>
                <Zap className="w-4 h-4 fill-current text-white" />
                <span>
                  Pay {priceInfo.symbol}{priceInfo.discounted} ({currentPlan.durationLabel}) with UPI
                </span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 fill-current text-white" />
                <span>
                  Pay {priceInfo.symbol}{priceInfo.discounted} ({currentPlan.durationLabel}) with Apple Pay
                </span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </button>

          {/* Sandbox Instant Unlock Button */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] text-slate-500 flex items-center gap-1 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              30-Day Solo Mastery Guarantee
            </span>

            <button
              onClick={handleSandboxInstantUnlock}
              type="button"
              className="text-[10px] text-[#7C3AED] hover:text-purple-800 underline font-mono cursor-pointer font-semibold"
            >
              [Test Sandbox Unlock]
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
