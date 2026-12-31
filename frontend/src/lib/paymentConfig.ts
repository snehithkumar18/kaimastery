/**
 * KAI MASTERY - Unified Payment & Paywall Configuration
 * Dual-Engine Architecture:
 * - India: Cashfree Payments (0% UPI fee, 1-tap PhonePe/GPay, 15-min INR settlement)
 * - International: Dodo Payments (1-tap Apple Pay/Face ID, 150+ currencies, 100% global VAT/tax handled)
 */

export type PaymentRegion = 'IN' | 'INTL';
export type ProTier = 'hunter_pass' | 'monarch_lifetime';

export interface PricingPlan {
  id: ProTier;
  title: string;
  tagline: string;
  durationLabel: string;
  dailyCostLabel: {
    IN: string;
    INTL: string;
  };
  badge?: string;
  popular?: boolean;
  price: {
    IN: {
      currency: 'INR';
      symbol: '₹';
      original: number;
      discounted: number;
      savingsPercent: number;
    };
    INTL: {
      currency: 'USD';
      symbol: '$';
      original: number;
      discounted: number;
      savingsPercent: number;
    };
  };
  features: string[];
}

export const FREE_DAILY_FOOD_SCANS = 1;
export const PRO_DAILY_FOOD_SCANS = 50;

export const LAUNCH_OFFER = {
  headline: 'Launch Offer: 1 Full Year for ₹499 (75% OFF)',
  headlineIntl: 'Launch Offer: 1 Full Year for $19.99 (67% OFF)',
  revertWarning: 'Standard annual price is ₹1,999 ($59.99).',
};

export const PRO_TIERS: PricingPlan[] = [
  {
    id: 'hunter_pass',
    title: 'KAI Pro (1-Year Pass)',
    tagline: 'Full 365-Day Access to all 17 Calisthenics Mastery Levels & AI Voice Coaching',
    durationLabel: '1 Year (365 Days)',
    dailyCostLabel: {
      IN: 'Just ₹1.36 / day',
      INTL: 'Just $0.05 / day',
    },
    badge: '75% OFF • LAUNCH',
    popular: true,
    price: {
      IN: {
        currency: 'INR',
        symbol: '₹',
        original: 1999,
        discounted: 499,
        savingsPercent: 75,
      },
      INTL: {
        currency: 'USD',
        symbol: '$',
        original: 59.99,
        discounted: 19.99,
        savingsPercent: 67,
      },
    },
    features: [
      'Full 1-Year Access (365 Days) — Zero auto-renewal traps',
      'Unlock Levels 6–17 (L-Sit, Back Lever, Handstand, Muscle-Up, Planche & Iron Cross)',
      'Ad-Free Experience across all workouts & screens (free tier includes banner & rewarded ads)',
      '17-Track Neural AI Voice Coach in real-time sets',
      'Interactive 3D Biomechanics & Muscle Activation Radar',
      `Up to ${PRO_DAILY_FOOD_SCANS} daily AI food scans (vs ${FREE_DAILY_FOOD_SCANS} ad-supported scan on free tier)`,
      'Active 45-Min Tendon Hydration Audio Reminders',
      '28-Day Consistency Matrix Heatmap & Performance Analytics',
    ],
  },
  {
    id: 'monarch_lifetime',
    title: 'Lifetime All-Access',
    tagline: 'Permanent lifetime access to all 17 skill levels and future curriculum updates (planned)',
    durationLabel: 'Lifetime Access',
    dailyCostLabel: {
      IN: 'Permanent Access',
      INTL: 'Permanent Access',
    },
    badge: 'BEST VALUE',
    popular: false,
    price: {
      IN: {
        currency: 'INR',
        symbol: '₹',
        original: 5999,
        discounted: 1499,
        savingsPercent: 75,
      },
      INTL: {
        currency: 'USD',
        symbol: '$',
        original: 149.99,
        discounted: 49.99,
        savingsPercent: 67,
      },
    },
    features: [
      'Permanent Lifetime Access (Never pay again)',
      'Everything in KAI Pro Pass included forever',
      'Lifetime Pro status on your Athlete Profile (VIP badge planned)',
      'Priority access to new Calisthenics Combo Tracks (planned)',
    ],
  },
];

/**
 * Auto-detect user region based on browser timezone and locale
 */
export function detectUserRegion(): PaymentRegion {
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (
      timeZone === 'Asia/Kolkata' ||
      timeZone === 'Asia/Calcutta' ||
      timeZone.startsWith('Asia/Colombo')
    ) {
      return 'IN';
    }

    const languages = navigator.languages || [navigator.language];
    for (const lang of languages) {
      if (lang.endsWith('-IN') || lang === 'hi' || lang === 'te' || lang === 'ta') {
        return 'IN';
      }
    }
  } catch (_) {
    // fallback to India default if unable to inspect
  }

  // Default to IN if unsure, or INTL for non-Indian timezones
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (tz.includes('Europe') || tz.includes('America') || tz.includes('London') || tz.includes('Amsterdam')) {
    return 'INTL';
  }

  return 'IN';
}

const LOCAL_STORAGE_PRO_KEY = 'kai_hunter_pro_pass';
const LOCAL_STORAGE_PRO_TIER_KEY = 'kai_hunter_pro_tier';

/**
 * Freemium Tier Gate:
 * Foundation Levels 1–4 PLUS Level 5 (The Elbow Lever — a real calisthenics skill)
 * are 100% free so athletes build real trust before upgrading.
 * Levels 6–17 require KAI Pro.
 */
export const FREE_MAX_LEVEL = 5;

export function isLevelUnlocked(level: number, userIsPro?: boolean | number): boolean {
  if (level <= FREE_MAX_LEVEL) return true;
  return Boolean(userIsPro);
}

export function isUserPro(userIsPro?: boolean | number | { is_pro?: boolean | number | null } | null): boolean {
  if (typeof userIsPro === 'object' && userIsPro !== null) {
    return Boolean(userIsPro.is_pro);
  }
  return Boolean(userIsPro);
}

export type RewardedFeature = 'food_scan' | 'macro_breakdown' | 'streak_freeze';

const rewardedKey = (feature: RewardedFeature) => `kai_rewarded_pass_${feature}`;

export function getRewardedPasses(feature: RewardedFeature): number {
  if (typeof window === 'undefined') return 0;
  const val = Number(localStorage.getItem(rewardedKey(feature)) || '0');
  return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

export function grantRewardedPass(feature: RewardedFeature, count = 1): void {
  if (typeof window === 'undefined') return;
  const next = getRewardedPasses(feature) + count;
  localStorage.setItem(rewardedKey(feature), String(next));
}

export function consumeRewardedPass(feature: RewardedFeature): boolean {
  if (typeof window === 'undefined') return false;
  const current = getRewardedPasses(feature);
  if (current <= 0) return false;
  localStorage.setItem(rewardedKey(feature), String(current - 1));
  return true;
}

/**
 * Triggers an optional rewarded video ad so free users can try a Pro feature.
 * In dev/preview (or before AdMob/AdSense Rewarded SDK is attached), grants the
 * pass cleanly after a brief simulated watch delay so the UX is testable end-to-end.
 */
export async function watchRewardedAd(feature: RewardedFeature): Promise<boolean> {
  // Hook for future native AdMob / TWA rewarded ad bridge:
  const bridge = typeof window !== 'undefined' ? (window as any).kaiShowRewardedAd : null;
  if (typeof bridge === 'function') {
    const ok = await bridge(feature);
    if (ok) grantRewardedPass(feature, 1);
    return Boolean(ok);
  }
  await new Promise((r) => setTimeout(r, 1500));
  grantRewardedPass(feature, 1);
  return true;
}

export function getUserProTier(): ProTier | null {
  if (typeof window === 'undefined') return null;
  return (localStorage.getItem(LOCAL_STORAGE_PRO_TIER_KEY) as ProTier) || null;
}

export function setUserProStatus(isPro: boolean, tier: ProTier = 'hunter_pass'): void {
  if (typeof window === 'undefined') return;
  if (isPro) {
    localStorage.setItem(LOCAL_STORAGE_PRO_KEY, 'true');
    localStorage.setItem(LOCAL_STORAGE_PRO_TIER_KEY, tier);
  } else {
    localStorage.removeItem(LOCAL_STORAGE_PRO_KEY);
    localStorage.removeItem(LOCAL_STORAGE_PRO_TIER_KEY);
  }
}

export function isPlayStoreTwa(): boolean {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.VITE_PLAY_STORE_BUILD === 'true') return true;
  if (typeof document !== 'undefined' && document.referrer.startsWith('android-app://')) return true;
  return 'getDigitalGoodsService' in window;
}

export async function launchPlayStoreBilling(tier: ProTier): Promise<boolean> {
  if (typeof window === 'undefined' || !('getDigitalGoodsService' in window)) {
    return false;
  }
  try {
    const service = await (window as any).getDigitalGoodsService('https://play.google.com/billing');
    const sku = tier === 'monarch_lifetime' ? 'kai_monarch_lifetime' : 'kai_hunter_pass_1yr';
    const details = await service.getDetails([sku]);
    if (!details || details.length === 0) return false;
    const request = new PaymentRequest(
      [{ supportedMethods: 'https://play.google.com/billing', data: { sku } }],
      { total: { label: details[0].title, amount: details[0].price } }
    );
    const response = await request.show();
    await response.complete('success');
    return true;
  } catch {
    return false;
  }
}

/**
 * Cashfree configuration & checkout launcher
 */
export interface CashfreeCheckoutOptions {
  tier: ProTier;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  onSuccess?: () => void;
  onFailure?: (error: any) => void;
}

export async function launchCashfreeCheckout(options: CashfreeCheckoutOptions): Promise<void> {
  if (isPlayStoreTwa()) {
    const ok = await launchPlayStoreBilling(options.tier);
    if (ok) {
      if (options.onSuccess) options.onSuccess();
      return;
    }
    const playErr = new Error('In-app purchases in the Android app use Google Play Billing.');
    if (options.onFailure) options.onFailure(playErr);
    throw playErr;
  }

  const plan = PRO_TIERS.find((p) => p.id === options.tier) || PRO_TIERS[0];
  const amount = plan.price.IN.discounted;

  // Custom Cashfree Payment Link or API endpoint
  const cashfreePaymentLink = import.meta.env.VITE_CASHFREE_PAYMENT_LINK || '';

  if (cashfreePaymentLink) {
    // If a payment link is provided in environment variables, redirect to it
    const url = new URL(cashfreePaymentLink);
    url.searchParams.set('customer_name', options.customerName);
    url.searchParams.set('customer_email', options.customerEmail);
    url.searchParams.set('amount', amount.toString());
    window.location.href = url.toString();
    return;
  }

  if (import.meta.env.DEV) {
    // Dev-only sandbox simulator (never active in production builds)
    return new Promise((resolve) => {
      setTimeout(() => {
        setUserProStatus(true, options.tier);
        if (options.onSuccess) options.onSuccess();
        resolve();
      }, 1200);
    });
  }

  const err = new Error('Cashfree payment link is not configured.');
  if (options.onFailure) options.onFailure(err);
  throw err;
}

/**
 * Dodo Payments configuration & checkout launcher
 */
export interface DodoCheckoutOptions {
  tier: ProTier;
  customerEmail?: string;
  onSuccess?: () => void;
  onFailure?: (error: any) => void;
}

export async function launchDodoCheckout(options: DodoCheckoutOptions): Promise<void> {
  if (isPlayStoreTwa()) {
    const ok = await launchPlayStoreBilling(options.tier);
    if (ok) {
      if (options.onSuccess) options.onSuccess();
      return;
    }
    const playErr = new Error('In-app purchases in the Android app use Google Play Billing.');
    if (options.onFailure) options.onFailure(playErr);
    throw playErr;
  }

  const plan = PRO_TIERS.find((p) => p.id === options.tier) || PRO_TIERS[0];
  const dodoCheckoutUrl = import.meta.env.VITE_DODO_PAYMENTS_URL || '';

  if (dodoCheckoutUrl) {
    const url = new URL(dodoCheckoutUrl);
    if (options.customerEmail) {
      url.searchParams.set('email', options.customerEmail);
    }
    url.searchParams.set('tier', plan.id);
    window.location.href = url.toString();
    return;
  }

  if (import.meta.env.DEV) {
    // Dev-only sandbox simulator (never active in production builds)
    return new Promise((resolve) => {
      setTimeout(() => {
        setUserProStatus(true, options.tier);
        if (options.onSuccess) options.onSuccess();
        resolve();
      }, 1200);
    });
  }

  const err = new Error('Dodo checkout URL is not configured.');
  if (options.onFailure) options.onFailure(err);
  throw err;
}
