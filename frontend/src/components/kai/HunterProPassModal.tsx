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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-[480px] my-auto bg-[#0B0F19] rounded-[2.5rem] border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.15)] overflow-hidden text-slate-100 flex flex-col max-h-[92vh]">
        
        {/* Glow Auras */}
        <div className="absolute top-0 -left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[90px] pointer-events-none" />
        <div className="absolute top-1/3 -right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-[90px] pointer-events-none" />

        {/* Modal Header */}
        <div className="relative p-5 sm:p-6 pb-3 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 p-0.5 shadow-md shadow-amber-500/20">
              <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center text-amber-400">
                <Crown className="w-5 h-5" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-black text-cyan-400 tracking-widest uppercase">
                  SYSTEM DIRECTIVE
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <h3 className="text-base font-black text-white tracking-tight">
                Hunter Pro Awakening Pass
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="relative p-5 sm:p-6 overflow-y-auto space-y-4">
          
          {/* Awakening Launch Offer Urgency Banner */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-purple-500/20 border border-amber-500/40 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400 animate-pulse flex-shrink-0" />
                <span className="text-xs font-black text-amber-300 tracking-wide uppercase">
                  Awakening Launch Offer • {priceInfo.savingsPercent}% OFF
                </span>
              </div>
              <span className="text-[10px] font-mono font-black bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full animate-pulse shadow-sm">
                {LAUNCH_OFFER.remainingSlots} SLOTS LEFT
              </span>
            </div>

            <p className="text-xs font-black text-white leading-snug">
              {region === 'IN' ? LAUNCH_OFFER.headline : LAUNCH_OFFER.headlineIntl}
            </p>

            <div className="flex items-center justify-between text-[10px] text-slate-300 pt-1 border-t border-white/10 font-medium">
              <span>{LAUNCH_OFFER.revertWarning}</span>
              <span className="font-mono text-amber-400 font-bold">
                {LAUNCH_OFFER.claimedSlots}/{LAUNCH_OFFER.totalSlots} Claimed
              </span>
            </div>

            {/* Visual slots progress bar */}
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-orange-500"
                style={{ width: `${(LAUNCH_OFFER.claimedSlots / LAUNCH_OFFER.totalSlots) * 100}%` }}
              />
            </div>
          </div>

          {/* Region / Currency Switcher (Dual Engine) */}
          <div className="p-1 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-1">
            <button
              onClick={() => {
                setRegion('IN');
                audioEngine.playChime();
              }}
              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                region === 'IN'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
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
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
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
                  className={`relative p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-400/80 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  {tier.badge && (
                    <span
                      className={`absolute -top-2 left-3 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                        tier.popular
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {tier.badge}
                    </span>
                  )}
                  <div>
                    <h4 className="text-xs font-extrabold text-white mt-1">
                      {tier.title}
                    </h4>
                    <span className="inline-block mt-0.5 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-900/60 text-cyan-300 border border-cyan-500/30">
                      {tier.durationLabel}
                    </span>
                    <p className="text-[10px] text-slate-400 line-clamp-1 mt-1">
                      {region === 'IN' ? tier.dailyCostLabel.IN : tier.dailyCostLabel.INTL}
                    </p>
                  </div>

                  <div className="mt-2.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xl font-black text-white">
                        {p.symbol}{p.discounted}
                      </span>
                      <span className="text-xs text-slate-500 line-through">
                        {p.symbol}{p.original}
                      </span>
                    </div>
                    <span className="text-[9px] font-bold text-emerald-400 block">
                      Save {p.savingsPercent}% Upfront
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* What's Unlocked Checklist */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
              PRO HUNTER PRIVILEGES INCLUDED:
            </span>
            {currentPlan.features.map((feature, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span>{feature}</span>
              </div>
            ))}
          </div>

          {/* Gateway Routing Notice */}
          <div className="p-3 rounded-xl bg-slate-900/80 border border-white/5 flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              {region === 'IN' ? (
                <>
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span>
                    Powered by <strong className="text-white">Cashfree Payments</strong> (1-Tap UPI)
                  </span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 text-cyan-400" />
                  <span>
                    Powered by <strong className="text-white">Dodo Payments</strong> (Apple Pay / Global)
                  </span>
                </>
              )}
            </div>
            <span className="text-[10px] font-mono text-emerald-400 font-bold">
              {region === 'IN' ? '0% CONVENIENCE FEE' : '100% VAT INCLUDED'}
            </span>
          </div>

          {/* Success Notification Animation */}
          {successCelebration && (
            <div className="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 text-center animate-bounce">
              <span className="text-sm font-black text-emerald-300 block">
                🎉 HUNTER AWAKENED! PRO PASS ACTIVATED!
              </span>
              <span className="text-xs text-emerald-200 mt-1 block">
                Loading all 10 mastery tiers & voice engine...
              </span>
            </div>
          )}

          {/* Primary Action Button */}
          <button
            onClick={handleCheckout}
            disabled={isProcessing || successCelebration}
            className={`w-full py-4 px-6 rounded-2xl font-black text-sm tracking-wide uppercase transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer ${
              region === 'IN'
                ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 shadow-emerald-500/25 hover:brightness-110 active:scale-[0.98]'
                : 'bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 text-white shadow-cyan-500/25 hover:brightness-110 active:scale-[0.98]'
            } disabled:opacity-60 disabled:cursor-not-allowed`}
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border-2 border-slate-900 border-t-transparent animate-spin" />
                <span>Opening Secure Checkout...</span>
              </div>
            ) : region === 'IN' ? (
              <>
                <Zap className="w-4 h-4 fill-current" />
                <span>
                  Pay {priceInfo.symbol}{priceInfo.discounted} ({currentPlan.durationLabel}) with UPI
                </span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 fill-current" />
                <span>
                  Pay {priceInfo.symbol}{priceInfo.discounted} ({currentPlan.durationLabel}) with Apple Pay
                </span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </button>

          {/* Sandbox Instant Unlock Button (for rapid live testing) */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] text-slate-500 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              30-Day Solo Mastery Guarantee
            </span>

            <button
              onClick={handleSandboxInstantUnlock}
              type="button"
              className="text-[10px] text-cyan-400/80 hover:text-cyan-300 underline font-mono cursor-pointer"
            >
              [Test Sandbox Unlock]
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
