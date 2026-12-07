import { useState, useEffect, lazy, Suspense } from 'react';
import type { User } from './types';
import { getMeApi, syncLocalLeadsApi } from './api';
import { setUserProStatus } from './lib/paymentConfig';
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
const OpeningScreen = lazy(() =>
  import('./components/OpeningScreen').then((module) => ({ default: module.OpeningScreen }))
);
const FactionOnboardingFlow = lazy(() =>
  import('./components/FactionOnboardingFlow').then((module) => ({ default: module.FactionOnboardingFlow }))
);

function ScreenFallback() {
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col items-center justify-center p-4 select-none">
      <div className="w-10 h-10 rounded-full border-3 border-slate-200 border-t-[#ED1C24] animate-spin mb-3 shadow-md shadow-red-500/20" />
      <span className="text-[11px] font-black uppercase tracking-[0.3em] text-[#ED1C24]">
        KAI MASTERY
      </span>
    </div>
  );
}

export function App() {
  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const levelParamRaw = urlParams ? Number(urlParams.get('level')) : NaN;
  const requestedLevel =
    Number.isFinite(levelParamRaw) && levelParamRaw >= 1 && levelParamRaw <= 17
      ? Math.round(levelParamRaw)
      : undefined;

  const isIntroRequested =
    typeof window !== 'undefined' &&
    (window.location.search.includes('intro') ||
      window.location.search.includes('logo'));

  const isAppExplicitlyRequested =
    typeof window !== 'undefined' &&
    (window.location.search.includes('app') ||
      window.location.search.includes('level') ||
      window.location.search.includes('auth') ||
      window.location.search.includes('login') ||
      window.location.search.includes('onboarding') ||
      window.location.hash.includes('app') ||
      window.location.hash.includes('auth') ||
      window.matchMedia('(display-mode: standalone)').matches);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(isAppExplicitlyRequested);

  // App flow state: 'intro' -> 'auth' -> 'onboarding' -> 'dashboard'
  const [appPhase, setAppPhase] = useState<'intro' | 'auth' | 'onboarding' | 'dashboard'>(
    isIntroRequested 
      ? 'intro' 
      : (typeof window !== 'undefined' && (window.location.search.includes('onboarding') || Boolean(requestedLevel)) ? 'onboarding' : (typeof window !== 'undefined' && (window.location.search.includes('auth') || window.location.search.includes('login')) ? 'auth' : 'intro'))
  );

  useEffect(() => {
    syncLocalLeadsApi();
    try {
      if (localStorage.getItem('kai_theme') === 'dark') {
        document.documentElement.classList.add('dark');
      }
    } catch {
      // ignore storage error
    }
  }, []);

  useEffect(() => {
    if (currentUser && currentUser.is_pro !== undefined) {
      const tier = currentUser.pro_tier === 'monarch_lifetime' ? 'monarch_lifetime' : 'hunter_pass';
      setUserProStatus(Boolean(currentUser.is_pro), tier);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!isAppExplicitlyRequested && !isIntroRequested) return;

    // Check if token or completed local athlete profile exists in localStorage
    const savedToken = localStorage.getItem('kai_auth_token');
    const hasCompletedOnboarding = localStorage.getItem('kai_onboarding_completed') === 'true';
    const savedProfileRaw = localStorage.getItem('kai_user_profile');

    if (savedToken) {
      getMeApi(savedToken)
        .then((res) => {
          setCurrentUser(res.user);
          if (hasCompletedOnboarding && !window.location.search.includes('onboarding') && !isIntroRequested) {
            setAppPhase('dashboard');
          }
        })
        .catch(() => {
          localStorage.removeItem('kai_auth_token');
          if (hasCompletedOnboarding && savedProfileRaw) {
            try {
              const p = JSON.parse(savedProfileRaw);
              setCurrentUser({
                id: Date.now(),
                email: 'warrior@kaimastery.com',
                name: p.name || (p.gender === 'Female' ? 'Valkyrie' : 'Warrior'),
                fitness_goal: p.primarySkill || p.primaryGoal || 'Planche & Lever',
                fitness_level: p.skillLevel || 'Beginner',
                streak_days: 1,
                created_at: new Date().toISOString()
              });
              if (!window.location.search.includes('onboarding') && !isIntroRequested) {
                setAppPhase('dashboard');
              }
            } catch {
              setCurrentUser(null);
            }
          } else {
            setCurrentUser(null);
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else if (hasCompletedOnboarding && savedProfileRaw && !window.location.search.includes('onboarding') && !isIntroRequested) {
      try {
        const p = JSON.parse(savedProfileRaw);
        setCurrentUser({
          id: Date.now(),
          email: 'warrior@kaimastery.com',
          name: p.name || (p.gender === 'Female' ? 'Valkyrie' : 'Warrior'),
          fitness_goal: p.primarySkill || p.primaryGoal || 'Planche & Lever',
          fitness_level: p.skillLevel || 'Beginner',
          streak_days: 1,
          created_at: new Date().toISOString()
        });
        setAppPhase('dashboard');
      } catch {
        // ignore invalid local profile
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, [isAppExplicitlyRequested, isIntroRequested]);

  const handleAuthSuccess = (user: User, token: string) => {
    localStorage.setItem('kai_auth_token', token);
    setCurrentUser(user);
    // Move to Phase B: Onboarding
    setAppPhase('onboarding');
  };

  const handleLogout = () => {
    localStorage.removeItem('kai_auth_token');
    localStorage.removeItem('kai_onboarding_completed');
    setCurrentUser(null);
    setAppPhase('auth');
  };

  const handleOnboardingComplete = (data: any) => {
    try {
      localStorage.setItem('kai_user_profile', JSON.stringify(data));
      localStorage.setItem('kai_onboarding_completed', 'true');
    } catch {
      // storage quota handled
    }

    // Set or update user from onboarding biometrics so tailored workouts immediately reflect their profile
    setCurrentUser((prev) => ({
      id: prev?.id || Date.now(),
      email: prev?.email || 'warrior@kaimastery.com',
      name: data.name || prev?.name || (data.gender === 'Female' ? 'Valkyrie' : 'Warrior'),
      fitness_goal: data.primarySkill || data.primaryGoal || 'Planche & Lever',
      fitness_level: data.skillLevel || 'Beginner',
      streak_days: prev?.streak_days || 1,
      created_at: prev?.created_at || new Date().toISOString(),
    }));

    setAppPhase('dashboard');
  };

  // Default to the Lead Capture Details Page (for Instagram bio followers)
  if (!isAppExplicitlyRequested && !isIntroRequested) {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <MasterGuideLandingPage />
      </Suspense>
    );
  }

  if (isLoading) {
    return <ScreenFallback />;
  }

  // 1. PHASE 1: OPENING INTRO ANIMATION
  if (appPhase === 'intro') {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <OpeningScreen onComplete={() => setAppPhase('auth')} />
      </Suspense>
    );
  }

  // 1.5. PHASE 1.5: REGISTER & LOGIN (with Google, Phone, Strong Password, OTP Verification)
  if (appPhase === 'auth') {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <AuthScreen
          onAuthSuccess={handleAuthSuccess}
          onBackToIntro={() => setAppPhase('intro')}
        />
      </Suspense>
    );
  }

  // 2. PHASE 2 (PHASE B): ONBOARDING QUESTIONS FLOW (Male/Female, Capacity, Location, Biometrics, AI Radar)
  if (appPhase === 'onboarding') {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <FactionOnboardingFlow
          initialName={currentUser?.name || 'Warrior'}
          onComplete={handleOnboardingComplete}
          onBack={() => setAppPhase('auth')}
        />
      </Suspense>
    );
  }

  // 3. PHASE 3: AUTH / CALISTHENICS FACTION DASHBOARD
  return (
    <Suspense fallback={<ScreenFallback />}>
      {hasClerk && (
        <ClerkListener
          hasUser={Boolean(currentUser)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}
      {currentUser ? (
        <DashboardScreen
          user={currentUser}
          onLogout={handleLogout}
          initialSelectedLevel={requestedLevel}
          initialTab={requestedLevel ? 'workouts' : undefined}
        />
      ) : (
        <AuthScreen
          onAuthSuccess={handleAuthSuccess}
          onBackToIntro={() => setAppPhase('intro')}
        />
      )}
    </Suspense>
  );
}

export default App;
