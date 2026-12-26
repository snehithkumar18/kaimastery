import React from 'react';

let sentryModule: typeof import('@sentry/react') | null = null;
let posthogModule: typeof import('posthog-js').default | null = null;
let initialized = false;

export function initTelemetry(): void {
  if (typeof window === 'undefined' || initialized) return;
  initialized = true;

  const startIdle = () => {
    const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
    if (sentryDsn) {
      import('@sentry/react')
        .then((Sentry) => {
          Sentry.init({
            dsn: sentryDsn,
            environment: import.meta.env.MODE,
            tracesSampleRate: 0.1,
          });
          sentryModule = Sentry;
        })
        .catch(() => {});
    }

    const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
    const posthogHost = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com';
    if (posthogKey) {
      import('posthog-js')
        .then(({ default: posthog }) => {
          posthog.init(posthogKey, {
            api_host: posthogHost,
            capture_pageview: true,
            persistence: 'localStorage',
          });
          posthogModule = posthog;
        })
        .catch(() => {});
    }
  };

  if ('requestIdleCallback' in window) {
    (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(
      startIdle,
      { timeout: 2500 }
    );
  } else {
    setTimeout(startIdle, 1200);
  }
}

export function trackEvent(eventName: string, properties?: Record<string, unknown>): void {
  try {
    if (posthogModule) {
      posthogModule.capture(eventName, properties);
    }
  } catch {
    // Never break UX on analytics failure
  }
}

export function captureError(error: unknown, context?: Record<string, unknown>): void {
  try {
    if (sentryModule) {
      sentryModule.captureException(error, context ? { extra: context } : undefined);
    }
  } catch {
    // Ignore telemetry error
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class TelemetryErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    captureError(error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-white text-slate-900">
          <h1 className="text-xl font-black mb-2">Something went wrong</h1>
          <p className="text-sm text-slate-500 mb-4">Please refresh the app to continue your training.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl bg-[#ED1C24] text-white text-sm font-bold cursor-pointer"
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
