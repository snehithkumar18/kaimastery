import { useState, useEffect, lazy, Suspense } from 'react';
import type { User } from './types';
import { getMeApi } from './api';
import { hasClerk, ClerkListener } from './components/ClerkAuthComponents';

// React Lazy Loading for rapid initial bundle download and optimized code splitting
const AuthScreen = lazy(() =>
  import('./components/AuthScreen').then((module) => ({ default: module.AuthScreen }))
);
const DashboardScreen = lazy(() =>
  import('./components/DashboardScreen').then((module) => ({ default: module.DashboardScreen }))
);
const MasterGuideLandingPage = lazy(() =>
  import('./components/MasterGuideLandingPage').then((module) => ({ default: module.MasterGuideLandingPage }))
);
const LogoIntroShowcase = lazy(() =>
  import('./components/LogoIntroShowcase').then((module) => ({ default: module.LogoIntroShowcase }))
);

function ScreenFallback() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 select-none">
      <div className="w-10 h-10 rounded-full border-3 border-white/10 border-t-[#FF6B00] animate-spin mb-3 shadow-md shadow-[#FF6B00]/20" />
      <span className="text-[11px] font-black uppercase tracking-[0.3em] text-[#FF6B00]">
        KAI MASTERY
      </span>
    </div>
  );
}

export function App() {
  const isIntroRequested =
    typeof window !== 'undefined' &&
    (window.location.search.includes('intro') ||
      window.location.search.includes('logo'));

  const isAppExplicitlyRequested =
    typeof window !== 'undefined' &&
    (window.location.search.includes('app') ||
      window.location.search.includes('auth') ||
      window.location.search.includes('login') ||
      window.location.hash.includes('app') ||
      window.location.hash.includes('auth'));

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(isAppExplicitlyRequested);

  useEffect(() => {
    if (!isAppExplicitlyRequested) return;

    // Check if token exists in localStorage
    const savedToken = localStorage.getItem('kai_auth_token');
    if (savedToken) {
      getMeApi(savedToken)
        .then((res) => {
          setCurrentUser(res.user);
        })
        .catch(() => {
          localStorage.removeItem('kai_auth_token');
          setCurrentUser(null);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, [isAppExplicitlyRequested]);

  const handleAuthSuccess = (user: User, token: string) => {
    localStorage.setItem('kai_auth_token', token);
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('kai_auth_token');
    setCurrentUser(null);
  };

  // If intro lab is requested, preview animated logo intro splash screen
  if (isIntroRequested) {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <LogoIntroShowcase onExit={() => { window.location.href = '/'; }} />
      </Suspense>
    );
  }

  // If app is not explicitly requested, render ONLY the Master Guide Landing Page (zero contact with the app)
  if (!isAppExplicitlyRequested) {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <MasterGuideLandingPage />
      </Suspense>
    );
  }

  if (isLoading) {
    return <ScreenFallback />;
  }

  return (
    <Suspense fallback={<ScreenFallback />}>
      {hasClerk && (
        <ClerkListener
          hasUser={Boolean(currentUser)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}
      {currentUser ? (
        <DashboardScreen user={currentUser} onLogout={handleLogout} />
      ) : (
        <AuthScreen
          onAuthSuccess={handleAuthSuccess}
          onBackToLanding={() => {
            window.location.href = '/';
          }}
        />
      )}
    </Suspense>
  );
}

export default App;
