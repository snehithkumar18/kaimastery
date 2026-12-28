import React from 'react';
import { Crown } from 'lucide-react';
import { isUserPro } from '../../lib/paymentConfig';

interface AdBannerSlotProps {
  /** Logical placement key for analytics/targeting (e.g. 'home_footer', 'post_workout'). */
  placement: 'home_footer' | 'community_feed' | 'post_workout';
  userIsPro?: boolean;
  onUpgradeClick?: () => void;
}

/**
 * Lightweight, non-intrusive ad container for the Free tier.
 * - Automatically hidden for KAI Pro users (zero ads).
 * - Renders nothing in production until VITE_AD_CLIENT_ID is configured,
 *   avoiding empty/broken boxes before your AdSense/AdMob account is live.
 * - Never mount inside active workout sets or live timers.
 */
export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({
  placement,
  userIsPro,
  onUpgradeClick,
}) => {
  const hasPro = Boolean(userIsPro) || isUserPro();
  if (hasPro) return null;

  const adClientId = import.meta.env.VITE_AD_CLIENT_ID || '';
  if (!adClientId) return null;

  return (
    <div
      data-ad-placement={placement}
      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between gap-3"
    >
      <div className="min-w-0">
        <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">
          Sponsored
        </span>
        {/* Replace inner slot with <ins className="adsbygoogle" ... /> or AdMob banner bridge */}
        <span className="text-[11px] text-slate-500 font-medium truncate block">
          Partner ad slot ({placement})
        </span>
      </div>
      {onUpgradeClick && (
        <button
          type="button"
          onClick={onUpgradeClick}
          className="shrink-0 px-2.5 py-1 rounded-full bg-[#111111] text-amber-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer hover:bg-black transition-colors"
        >
          <Crown className="w-3 h-3 fill-amber-300 text-amber-300" />
          <span>Go Ad-Free</span>
        </button>
      )}
    </div>
  );
};
