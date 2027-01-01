import { useState, useEffect, lazy, Suspense } from 'react';
import type { User } from './types';
import { getMeApi, syncLocalLeadsApi } from './api';
import { setUserProStatus } from './lib/paymentConfig';
import { hasClerk, ClerkListener } from './components/ClerkAuthComponents';
import { MedicalDisclaimer } from './components/kai/MedicalDisclaimer';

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
      <span className="text-xs font-semibold text-slate-500 mt-1.5">
        Your skills are on the way...
      </span>
    </div>
  );
}

export function App() {
  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const levelParamRaw = urlParams ? Number(urlParams.get('level')) : NaN;
  const requestedLevel =
    Number.isFinite(levelParamRaw) && levelParamRaw >= 1 && levelParamRaw <= 24
      ? Math.round(levelParamRaw)
      : undefined;

  const isLandingRequested =
    typeof window !== 'undefined' &&
    (window.location.pathname === '/start' ||
      window.location.pathname === '/free' ||
      window.location.pathname === '/landing' ||
      window.location.search.includes('guide=true') ||
      window.location.hostname.startsWith('guide.'));

  const isIntroRequested =
    typeof window !== 'undefined' &&
    (window.location.search.includes('intro') ||
      window.location.search.includes('logo'));

  const isAppExplicitlyRequested = !isLandingRequested;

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
      document.documentElement.classList.remove('dark');
      localStorage.setItem('kai_theme', 'light');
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

  // Short link Landing Page route (/start, /free, ?guide=true, or guide.* subdomain)
  if (isLandingRequested) {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <MasterGuideLandingPage />
      </Suspense>
    );
  }

  if (isLoading) {
    return <ScreenFallback />;
  }

  // 1. PHASE 1: OPENING INTRO ANIMATION (only if user hasn't signed in yet)
  if (!currentUser && appPhase === 'intro') {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <OpeningScreen onComplete={() => setAppPhase('auth')} />
      </Suspense>
    );
  }

  // 2. PHASE 2: SIGN UP / LOGIN (always allow users to register & sign in)
  if (!currentUser) {
    return (
      <Suspense fallback={<ScreenFallback />}>
        {hasClerk && (
          <ClerkListener
            hasUser={Boolean(currentUser)}
            onAuthSuccess={handleAuthSuccess}
          />
        )}
        <AuthScreen
          onAuthSuccess={handleAuthSuccess}
          onBackToIntro={() => setAppPhase('intro')}
        />
      </Suspense>
    );
  }

  // Maintenance gate disabled by default so Play Store / production users access the full app
  const IS_MAINTENANCE_MODE = import.meta.env.VITE_MAINTENANCE_MODE === 'true';

  // 3. MAINTENANCE / EARLY ACCESS GATE (do not grant dashboard/workout access yet)
  if (IS_MAINTENANCE_MODE) {
    return (
      <div className="min-h-screen bg-[#090D16] text-white flex flex-col items-center justify-center p-6 text-center select-none font-sans">
        <div className="w-full max-w-md rounded-3xl bg-[#111827] border border-slate-800 p-7 shadow-2xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-extrabold uppercase tracking-wider">
            Scheduled Maintenance • Early Access
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Your Skills Are On The Way
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed">
            Welcome, <span className="font-bold text-white">{currentUser.name || 'Athlete'}</span>! Your account (
            <span className="text-slate-200 font-semibold">{currentUser.email}</span>) is registered and saved.
            We&apos;re calibrating the 17-level training system for launch—your skills will unlock here soon.
          </p>

          <div className="pt-2 space-y-2.5">
            <a
              href="/guide/index.html"
              className="w-full py-3 px-5 rounded-2xl bg-[#ED1C24] hover:bg-red-600 text-white text-sm font-extrabold flex items-center justify-center transition-colors shadow-lg shadow-red-600/20"
            >
              Read Free 7-Skill Master Guide →
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2.5 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
            >
              Sign Out / Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (appPhase === 'onboarding') {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <FactionOnboardingFlow
          initialName={currentUser.name || 'Warrior'}
          onComplete={handleOnboardingComplete}
          onBack={() => setAppPhase('auth')}
        />
      </Suspense>
    );
  }

  return (
    <>
      <MedicalDisclaimer user={currentUser} />
      <Suspense fallback={<ScreenFallback />}>
        <DashboardScreen
          user={currentUser}
          onLogout={handleLogout}
          initialSelectedLevel={requestedLevel}
          initialTab={requestedLevel ? 'workouts' : undefined}
        />
      </Suspense>
    </>
  );
}

export default App;
