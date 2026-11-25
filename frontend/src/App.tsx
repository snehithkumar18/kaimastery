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

function ScreenFallback() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <div className="w-12 h-12 rounded-full border-4 border-purple-200 border-t-[#7C3AED] animate-spin mb-3 shadow-md" />
      <span className="text-xs font-extrabold uppercase tracking-wider text-[#6D28D9]">
        Loading Kai Mastery...
      </span>
    </div>
  );
}

export function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [unauthView, setUnauthView] = useState<'landing' | 'auth'>(() => {
    // If URL has ?auth=true or ?login=true or #auth, open auth directly
    if (
      window.location.search.includes('auth') ||
      window.location.search.includes('login') ||
      window.location.hash.includes('auth')
    ) {
      return 'auth';
    }
    return 'landing';
  });

  useEffect(() => {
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
  }, []);

  const handleAuthSuccess = (user: User, token: string) => {
    localStorage.setItem('kai_auth_token', token);
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('kai_auth_token');
    setCurrentUser(null);
  };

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
      ) : unauthView === 'landing' ? (
        <MasterGuideLandingPage
          onGoToLogin={() => setUnauthView('auth')}
          onGoToApp={() => setUnauthView('auth')}
        />
      ) : (
        <AuthScreen
          onAuthSuccess={handleAuthSuccess}
          onBackToLanding={() => setUnauthView('landing')}
        />
      )}
    </Suspense>
  );
}

export default App;
