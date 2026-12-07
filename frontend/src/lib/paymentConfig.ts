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

export const LAUNCH_OFFER = {
  totalSlots: 500,
  claimedSlots: 418,
  get remainingSlots() {
    return this.totalSlots - this.claimedSlots;
  },
  headline: 'Launch Offer: First 500 Athletes get 1 Full Year for ₹499 (75% OFF)',
  headlineIntl: 'Launch Offer: First 500 Athletes get 1 Full Year for $19.99 (67% OFF)',
  revertWarning: 'Price returns to ₹1,999 ($59.99) once 500 slots are filled.',
};

export const PRO_TIERS: PricingPlan[] = [
  {
    id: 'hunter_pass',
    title: 'KAI Pro (1-Year Pass)',
    tagline: 'Full 365-Day Access to all 10 Calisthenics Mastery Tiers & Brian Voice',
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
      'Unlock all 17 Calisthenics Progression Levels (Foundation to Elite)',
      '17-Track Official Brian Neural AI Voicepack Coach in real-time sets',
      'Interactive 3D Biomechanics & Muscle Activation Radar',
      'Unlimited Calorie & Nutrient Scanner with Clean Whole-Food Swaps',
      'Active 45-Min Tendon Hydration Audio Reminders',
      '28-Day Consistency Matrix Heatmap & Performance Analytics',
      'Official Certificate of Calisthenics Mastery',
    ],
  },
  {
    id: 'monarch_lifetime',
    title: 'Lifetime All-Access',
    tagline: 'Permanent lifetime access to all future skills, AI updates & VIP status',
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
      'Permanent S-Rank VIP Badge on Hunter Status Sheet',
      'Direct priority calibration queue with Kai Sensei Engine',
      'Early access to all upcoming Calisthenics Combo Tracks',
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

export function isUserPro(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(LOCAL_STORAGE_PRO_KEY) === 'true';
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
