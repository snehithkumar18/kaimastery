import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { initTelemetry, TelemetryErrorBoundary } from './lib/telemetry';

initTelemetry();

const PUBLISHABLE_KEY =
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ||
  (import.meta.env as Record<string, string | undefined>).NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

const isLandingPath =
  typeof window !== 'undefined' &&
  (window.location.pathname === '/start' ||
    window.location.pathname === '/free' ||
    window.location.pathname === '/landing' ||
    window.location.search.includes('guide=true'));

const ClerkProviderLazy = lazy(() =>
  import('@clerk/react').then((m) => ({ default: m.ClerkProvider }))
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TelemetryErrorBoundary>
      {PUBLISHABLE_KEY && !isLandingPath ? (
        <Suspense
          fallback={
            <div className="min-h-screen bg-white flex items-center justify-center">
              <div className="w-8 h-8 rounded-full border-3 border-slate-200 border-t-[#ED1C24] animate-spin" />
            </div>
          }
        >
          <ClerkProviderLazy publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
            <App />
          </ClerkProviderLazy>
        </Suspense>
      ) : (
        <App />
      )}
    </TelemetryErrorBoundary>
  </StrictMode>
);
