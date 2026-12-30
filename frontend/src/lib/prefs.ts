import type { User } from '../types';

export const DISCLAIMER_STORAGE_KEY = 'kai_disclaimer_v1';
export const HIDE_NUMBERS_STORAGE_KEY = 'kai_hide_numbers_pref';
const PREFS_CHANGE_EVENT = 'kai:prefs-change';

export function isDisclaimerAccepted(user?: User | null): boolean {
  if (user?.prefs?.disclaimerAccepted) return true;
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(DISCLAIMER_STORAGE_KEY) === 'accepted';
  } catch {
    return false;
  }
}

export function acceptDisclaimer(token?: string | null): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(DISCLAIMER_STORAGE_KEY, 'accepted');
    } catch {
      // ignore storage errors
    }
  }
  const authToken = token || (typeof window !== 'undefined' ? localStorage.getItem('kai_auth_token') : null);
  if (authToken) {
    fetch('/api/auth/prefs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ disclaimerAccepted: true }),
    }).catch(() => {});
  }
}

export function getHideNumbersPref(user?: User | null): boolean {
  if (typeof user?.prefs?.hideNumbers === 'boolean') {
    return user.prefs.hideNumbers;
  }
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(HIDE_NUMBERS_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export async function setHideNumbersPref(hideNumbers: boolean, token?: string | null): Promise<void> {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(HIDE_NUMBERS_STORAGE_KEY, hideNumbers ? 'true' : 'false');
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent<boolean>(PREFS_CHANGE_EVENT, { detail: hideNumbers }));
  }
  const authToken = token || (typeof window !== 'undefined' ? localStorage.getItem('kai_auth_token') : null);
  if (authToken) {
    await fetch('/api/auth/prefs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ hideNumbers }),
    }).catch(() => {});
  }
}

export function subscribeHideNumbersPref(cb: (hideNumbers: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    cb(Boolean((e as CustomEvent<boolean>).detail));
  };
  window.addEventListener(PREFS_CHANGE_EVENT, handler);
  return () => window.removeEventListener(PREFS_CHANGE_EVENT, handler);
}
