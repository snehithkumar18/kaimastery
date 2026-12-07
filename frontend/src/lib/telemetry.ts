import * as Sentry from '@sentry/react';
import posthog from 'posthog-js';
import React from 'react';

let sentryReady = false;
let posthogReady = false;

export function initTelemetry(): void {
  if (typeof window === 'undefined') return;

  const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
  if (sentryDsn && !sentryReady) {
    Sentry.init({
      dsn: sentryDsn,
      environment: import.meta.env.MODE,
      tracesSampleRate: 0.1,
    });
    sentryReady = true;
  }

  const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
  const posthogHost = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com';
  if (posthogKey && !posthogReady) {
    posthog.init(posthogKey, {
      api_host: posthogHost,
      capture_pageview: true,
      persistence: 'localStorage',
    });
    posthogReady = true;
  }
}

export function trackEvent(eventName: string, properties?: Record<string, unknown>): void {
  try {
    if (posthogReady) {
      posthog.capture(eventName, properties);
    }
  } catch {
    // Never break UX on analytics failure
  }
}

export function captureError(error: unknown, context?: Record<string, unknown>): void {
  try {
    if (sentryReady) {
      Sentry.captureException(error, context ? { extra: context } : undefined);
    }
  } catch {
    // Ignore telemetry error
  }
}

export const TelemetryErrorBoundary: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return React.createElement(
    Sentry.ErrorBoundary,
    {
      fallback: React.createElement(
        'div',
        { className: 'min-h-screen flex flex-col items-center justify-center p-6 text-center bg-white text-slate-900' },
        React.createElement('h1', { className: 'text-xl font-black mb-2' }, 'Something went wrong'),
        React.createElement('p', { className: 'text-sm text-slate-500 mb-4' }, 'Please refresh the app to continue your training.'),
        React.createElement(
          'button',
          {
            onClick: () => window.location.reload(),
            className: 'px-5 py-2.5 rounded-xl bg-[#ED1C24] text-white text-sm font-bold cursor-pointer',
          },
          'Reload App'
        )
      ),
    },
    children
  );
};
