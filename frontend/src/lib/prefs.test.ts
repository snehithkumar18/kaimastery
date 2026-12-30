import { describe, expect, it, vi, afterEach } from 'vitest';
import {
  acceptDisclaimer,
  DISCLAIMER_STORAGE_KEY,
  getHideNumbersPref,
  HIDE_NUMBERS_STORAGE_KEY,
  isDisclaimerAccepted,
  setHideNumbersPref,
} from './prefs';

describe('Health & Wellbeing Preferences (Item 16)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('stores and reads medical disclaimer acceptance', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {});
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    });

    expect(isDisclaimerAccepted(null)).toBe(false);
    acceptDisclaimer();
    expect(store.get(DISCLAIMER_STORAGE_KEY)).toBe('accepted');
    expect(isDisclaimerAccepted(null)).toBe(true);
  });

  it('stores and reads hideNumbers preference', async () => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', { dispatchEvent: vi.fn() });
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    });

    expect(getHideNumbersPref(null)).toBe(false);
    await setHideNumbersPref(true);
    expect(store.get(HIDE_NUMBERS_STORAGE_KEY)).toBe('true');
    expect(getHideNumbersPref(null)).toBe(true);
    expect(getHideNumbersPref({ prefs: { hideNumbers: false } } as any)).toBe(false);
  });
});
