import React, { useState, useEffect, lazy, Suspense } from 'react';
import type { User } from '../types';
import { Home, Dumbbell, Activity, Utensils, Users, User as UserIcon, ChevronRight, Crown } from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';
import { logWorkoutApi, getWorkoutHistoryApi } from '../api';
import { trackEvent } from '../lib/telemetry';
import { LevelUpExplainerModal } from './kai/LevelUpExplainerModal';

// React Lazy Loading for rapid initial bundle download & instant tab switching
const FactionHomeScreen = lazy(() =>
  import('./FactionHomeScreen').then((m) => ({ default: m.FactionHomeScreen }))
);
const FactionWorkoutView = lazy(() =>
  import('./FactionWorkoutView').then((m) => ({ default: m.FactionWorkoutView }))
);
const FactionActivityView = lazy(() =>
  import('./FactionActivityView').then((m) => ({ default: m.FactionActivityView }))
);
const FactionDietView = lazy(() =>
  import('./FactionDietView').then((m) => ({ default: m.FactionDietView }))
);
const FactionCommunityView = lazy(() =>
  import('./FactionCommunityView').then((m) => ({ default: m.FactionCommunityView }))
);
const FactionOnboardingFlow = lazy(() =>
  import('./FactionOnboardingFlow').then((m) => ({ default: m.FactionOnboardingFlow }))
);
const UpgradeProModal = lazy(() =>
  import('./FactionModals').then((m) => ({ default: m.UpgradeProModal }))
);
const NotificationSettingsModal = lazy(() =>
  import('./FactionModals').then((m) => ({ default: m.NotificationSettingsModal }))
);
const LanguageSelectModal = lazy(() =>
  import('./FactionModals').then((m) => ({ default: m.LanguageSelectModal }))
);
const FactionProfileView = lazy(() =>
  import('./FactionProfileView').then((m) => ({ default: m.FactionProfileView }))
);

function TabSkeleton() {
  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-4 animate-pulse">
      <div className="h-44 bg-slate-100 rounded-3xl" />
      <div className="h-16 bg-slate-100 rounded-2xl" />
      <div className="h-56 bg-slate-100 rounded-3xl" />
    </div>
  );
}

import { ALL_24_LEVEL_WORKOUTS, loadAthleteProfile, mapSkillToRecommendedLevel } from '../lib/personalizedWorkoutEngine';
import { isLevelUnlocked, isUserPro } from '../lib/paymentConfig';

interface DashboardScreenProps {
  user: User;
  onLogout: () => void;
  initialSelectedLevel?: number;
  initialTab?: 'home' | 'workouts' | 'activity' | 'diet' | 'community' | 'profile';
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  user: initialUser,
  onLogout,
  initialSelectedLevel,
  initialTab = 'home'
}) => {
  const [user, setUser] = useState<User>(initialUser);
  const [activeTab, setActiveTab] = useState<'home' | 'workouts' | 'activity' | 'diet' | 'community' | 'profile'>(initialTab);
  const [selectedLevel, setSelectedLevel] = useState<number>(() => {
    if (initialSelectedLevel) return initialSelectedLevel;
    const prof = loadAthleteProfile(initialUser);
    return mapSkillToRecommendedLevel(prof.skillLevel, prof.primarySkill);
  });
  const [profileVersion, setProfileVersion] = useState(0);
  const [directWorkoutLevel, setDirectWorkoutLevel] = useState<number | null>(null);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [history, setHistory] = useState<any[]>([]);
  const [isLevelUpExplainerOpen, setIsLevelUpExplainerOpen] = useState(false);

  const token = localStorage.getItem('kai_auth_token') || '';
  const hasValidJwt = token.split('.').length === 3;
  const hasProAccess = isUserPro(user.is_pro);

  const openLevelOrUpgrade = (lvl: number, directLaunch = false) => {
    if (!isLevelUnlocked(lvl, Boolean(user.is_pro))) {
      audioEngine.playChime();
      setIsUpgradeOpen(true);
      return;
    }
    setSelectedLevel(lvl);
    if (directLaunch) {
      setDirectWorkoutLevel(lvl);
    } else {
      setActiveTab('workouts');
    }
  };

  // Load history from API
  useEffect(() => {
    if (hasValidJwt) {
      getWorkoutHistoryApi(token)
        .then((res) => {
          if (res.history) setHistory(res.history);
        })
        .catch(() => {});
    }
  }, [token, hasValidJwt]);

  const handleWorkoutComplete = () => {
    audioEngine.playSuccessFanfare();
    trackEvent('workout_completed', { skillId: user.active_skill_id || 'push_up' });
    setIsLevelUpExplainerOpen(true);

    const lvlMeta = ALL_24_LEVEL_WORKOUTS.find((l) => l.level === selectedLevel);
    const completedEntry = {
      id: `${Date.now()}`,
      level: selectedLevel,
      title: lvlMeta ? `Level ${lvlMeta.level}: ${lvlMeta.shortTitle}` : `Level ${selectedLevel} Workout`,
      date: new Date().toISOString(),
      durationMinutes: 20,
      setsCompleted: lvlMeta?.exercises.length || 5,
    };

    try {
      const raw = localStorage.getItem('kai_mastery_workout_history');
      const existing = raw ? JSON.parse(raw) : [];
      const updated = [completedEntry, ...(Array.isArray(existing) ? existing : [])];
      localStorage.setItem('kai_mastery_workout_history', JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
    setHistory((prev) => [completedEntry, ...prev]);

    if (hasValidJwt) {
      logWorkoutApi(token, {
        skillId: user.active_skill_id || 'push_up',
        stageId: user.active_skill_id || 'push_up',
        templateName: completedEntry.title,
        durationSeconds: 1200,
        setsCompleted: completedEntry.setsCompleted,
      })
        .then(() => {
          getWorkoutHistoryApi(token).then((res) => {
            if (res.history) setHistory(res.history);
          });
        })
        .catch(() => {});
    }
  };

  // If user triggers setup flow
  if (isOnboardingOpen) {
    return (
      <Suspense fallback={<TabSkeleton />}>
        <FactionOnboardingFlow
          initialName={user.name || 'Snehith'}
          onComplete={(data) => {
            try {
              localStorage.setItem('kai_user_profile', JSON.stringify(data));
              localStorage.setItem('kai_onboarding_completed', 'true');
            } catch {
              // ignore storage error
            }
            const nextLevel = mapSkillToRecommendedLevel(data.skillLevel, data.primarySkill || data.primaryGoal);
            setSelectedLevel(nextLevel);
            setProfileVersion((v) => v + 1);
            setUser({
              ...user,
              name: data.name || user.name,
              fitness_level: data.skillLevel,
              fitness_goal: data.primarySkill || data.primaryGoal || user.fitness_goal,
            });
            setIsOnboardingOpen(false);
            setActiveTab('workouts');
            audioEngine.playSuccessFanfare();
          }}
          onBack={() => setIsOnboardingOpen(false)}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-red-100 selection:text-red-900 overflow-x-hidden">
      {/* Direct Full-Screen Workout Simulation (Warm-Up -> Exercises) launched from Home */}
      {directWorkoutLevel !== null && (
        <Suspense fallback={<TabSkeleton />}>
          <FactionWorkoutView
            user={user}
            selectedLevel={directWorkoutLevel}
            profileVersion={profileVersion}
            autoStartMode="warmup"
            onSelectLevel={(lvl) => setSelectedLevel(lvl)}
            onOpenOnboarding={() => {
              setDirectWorkoutLevel(null);
              setIsOnboardingOpen(true);
            }}
            onBack={() => setDirectWorkoutLevel(null)}
            onWorkoutComplete={() => {
              setDirectWorkoutLevel(null);
              handleWorkoutComplete();
            }}
          />
        </Suspense>
      )}

      {/* ---------------------------------------------------- */}
      {/* MAIN TAB CONTENT VIEW WITH LAZY LOADING SUSPENSE */}
      {/* ---------------------------------------------------- */}
      <main className="w-full nav-bottom-spacer">
        <Suspense fallback={<TabSkeleton />}>
          {activeTab === 'home' && (
            <FactionHomeScreen
              user={user}
              profileVersion={profileVersion}
              onGoToWorkouts={(lvl?: number) => {
                if (lvl) {
                  openLevelOrUpgrade(lvl, false);
                } else {
                  setActiveTab('workouts');
                }
              }}
              onStartWorkout={(lvl?: number) => {
                const targetLvl = lvl || selectedLevel;
                openLevelOrUpgrade(targetLvl, true);
              }}
              onGoToActivity={() => setActiveTab('activity')}
              onGoToDiet={() => setActiveTab('diet')}
              onOpenUpgradeModal={() => setIsUpgradeOpen(true)}
              onOpenOnboarding={() => setIsOnboardingOpen(true)}
            />
          )}

          {activeTab === 'workouts' && (
            <FactionWorkoutView
              user={user}
              selectedLevel={selectedLevel}
              profileVersion={profileVersion}
              onSelectLevel={(lvl) => openLevelOrUpgrade(lvl, false)}
              onOpenUpgradeModal={() => setIsUpgradeOpen(true)}
              onOpenOnboarding={() => setIsOnboardingOpen(true)}
              onBack={() => setActiveTab('home')}
              onWorkoutComplete={handleWorkoutComplete}
            />
          )}

          {activeTab === 'activity' && (
            <FactionActivityView
              user={user}
              profileVersion={profileVersion}
              workoutHistory={history}
              onBack={() => setActiveTab('home')}
            />
          )}

          {activeTab === 'diet' && (
            <FactionDietView
              user={user}
              onBack={() => setActiveTab('home')}
              onOpenUpgradeModal={() => setIsUpgradeOpen(true)}
            />
          )}

          {activeTab === 'community' && (
            <FactionCommunityView
              user={user}
              onOpenUpgradeModal={() => setIsUpgradeOpen(true)}
            />
          )}

          {activeTab === 'profile' && (
            <FactionProfileView
              user={user}
              workoutCount={history.length > 0 ? history.length : undefined}
              onOpenUpgradeModal={() => setIsUpgradeOpen(true)}
              onOpenNotificationsModal={() => setIsNotificationsOpen(true)}
              onOpenLanguageModal={() => setIsLanguageOpen(true)}
              onOpenOnboarding={() => setIsOnboardingOpen(true)}
              onLogout={onLogout}
            />
          )}
        </Suspense>
      </main>

      {/* ---------------------------------------------------- */}
      {/* FLOATING "UNLOCK FULL ACCESS" PILL (#17-#20, #27-#29) */}
      {/* Floats above tab bar, bottom-right, on Home & Community */}
      {/* ---------------------------------------------------- */}
      {['home', 'community'].includes(activeTab) && !hasProAccess && (
        <aside
          role="complementary"
          aria-label="Unlock full access promotion"
          onClick={() => {
            setIsUpgradeOpen(true);
            audioEngine.playChime();
          }}
          className="fixed bottom-[calc(4.8rem+env(safe-area-inset-bottom,16px))] right-4 z-40 bg-[#111111] text-white pl-2.5 pr-3 py-1.5 rounded-full shadow-2xl border border-white/10 flex items-center gap-2.5 cursor-pointer hover:scale-[1.02] active:scale-95 transition-all select-none"
        >
          {/* Gold crown in dark circle */}
          <div className="w-7 h-7 rounded-full bg-[#222222] flex items-center justify-center shrink-0">
            <Crown className="w-4 h-4 fill-[#FFD600] text-[#FFD600]" />
          </div>
          {/* Two lines */}
          <div className="flex flex-col text-left">
            <span className="text-[12px] font-bold text-white leading-tight">
              Unlock Full Access
            </span>
            <span className="text-[10px] text-gray-400 font-medium leading-tight">
              Only ₹2/ Day
            </span>
          </div>
          {/* Chevron */}
          <ChevronRight className="w-4 h-4 text-gray-400 shrink-0 ml-0.5" />
        </aside>
      )}

      {/* ---------------------------------------------------- */}
      {/* PERSISTENT SOLID RED BOTTOM TAB BAR (#17 ONWARD)     */}
      {/* Solid red #ED1C24, 5 tabs: Home, Workouts, Diet, Community, Profile */}
      {/* White line icons + 12px white labels; active icon filled */}
      {/* ---------------------------------------------------- */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#ED1C24] pt-2 pb-[max(12px,env(safe-area-inset-bottom,16px))] px-1.5 shadow-2xl select-none">
        <div className="max-w-md mx-auto grid grid-cols-6 items-center">
          
          {/* Tab 1: Home */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('home');
              audioEngine.playChime();
            }}
            title="Home"
            aria-label="Home"
            className="flex flex-col items-center justify-center py-1 transition-all cursor-pointer group"
          >
            <Home
              className={`w-5 h-5 text-white transition-transform ${
                activeTab === 'home' ? 'fill-white stroke-white scale-110' : 'stroke-white opacity-85 group-hover:opacity-100'
              }`}
            />
            <span
              className={`text-[12px] text-white mt-1 leading-none ${
                activeTab === 'home' ? 'font-bold' : 'font-normal opacity-90'
              }`}
            >
              Home
            </span>
          </button>

          {/* Tab 2: Workouts */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('workouts');
              audioEngine.playChime();
            }}
            title="Workouts"
            aria-label="Workouts"
            className="flex flex-col items-center justify-center py-1 transition-all cursor-pointer group"
          >
            <Dumbbell
              className={`w-5 h-5 text-white transition-transform ${
                activeTab === 'workouts' ? 'fill-white stroke-white scale-110' : 'stroke-white opacity-85 group-hover:opacity-100'
              }`}
            />
            <span
              className={`text-[12px] text-white mt-1 leading-none ${
                activeTab === 'workouts' ? 'font-bold' : 'font-normal opacity-90'
              }`}
            >
              Workouts
            </span>
          </button>

          {/* Tab 3: Activity */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('activity');
              audioEngine.playChime();
            }}
            title="Activity"
            aria-label="Activity"
            className="flex flex-col items-center justify-center py-1 transition-all cursor-pointer group"
          >
            <Activity
              className={`w-5 h-5 text-white transition-transform ${
                activeTab === 'activity' ? 'scale-110 stroke-[2.5]' : 'stroke-white opacity-85 group-hover:opacity-100'
              }`}
            />
            <span
              className={`text-[11px] text-white mt-1 leading-none ${
                activeTab === 'activity' ? 'font-bold' : 'font-normal opacity-90'
              }`}
            >
              Activity
            </span>
          </button>

          {/* Tab 4: Diet */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('diet');
              audioEngine.playChime();
            }}
            title="Diet"
            aria-label="Diet"
            className="flex flex-col items-center justify-center py-1 transition-all cursor-pointer group"
          >
            <Utensils
              className={`w-5 h-5 text-white transition-transform ${
                activeTab === 'diet' ? 'fill-white stroke-white scale-110' : 'stroke-white opacity-85 group-hover:opacity-100'
              }`}
            />
            <span
              className={`text-[12px] text-white mt-1 leading-none ${
                activeTab === 'diet' ? 'font-bold' : 'font-normal opacity-90'
              }`}
            >
              Diet
            </span>
          </button>

          {/* Tab 4: Community */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('community');
              audioEngine.playChime();
            }}
            title="Community"
            aria-label="Community"
            className="flex flex-col items-center justify-center py-1 transition-all cursor-pointer group"
          >
            <Users
              className={`w-5 h-5 text-white transition-transform ${
                activeTab === 'community' ? 'fill-white stroke-white scale-110' : 'stroke-white opacity-85 group-hover:opacity-100'
              }`}
            />
            <span
              className={`text-[12px] text-white mt-1 leading-none ${
                activeTab === 'community' ? 'font-bold' : 'font-normal opacity-90'
              }`}
            >
              Community
            </span>
          </button>

          {/* Tab 5: Profile */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('profile');
              audioEngine.playChime();
            }}
            title="Profile"
            aria-label="Profile"
            className="flex flex-col items-center justify-center py-1 transition-all cursor-pointer group"
          >
            <UserIcon
              className={`w-5 h-5 text-white transition-transform ${
                activeTab === 'profile' ? 'fill-white stroke-white scale-110' : 'stroke-white opacity-85 group-hover:opacity-100'
              }`}
            />
            <span
              className={`text-[12px] text-white mt-1 leading-none ${
                activeTab === 'profile' ? 'font-bold' : 'font-normal opacity-90'
              }`}
            >
              Profile
            </span>
          </button>

        </div>
      </nav>

      {/* ---------------------------------------------------- */}
      {/* LAZY LOADED KAI MASTERY PRO MODAL (#41-#43)          */}
      {/* ---------------------------------------------------- */}
      {isUpgradeOpen && (
        <Suspense fallback={null}>
          <UpgradeProModal
            isOpen={isUpgradeOpen}
            onClose={() => setIsUpgradeOpen(false)}
            userName={user.name || 'Athlete'}
          />
        </Suspense>
      )}

      {/* ---------------------------------------------------- */}
      {/* NOTIFICATION SETTINGS MODAL (#45)                    */}
      {/* ---------------------------------------------------- */}
      {isNotificationsOpen && (
        <Suspense fallback={null}>
          <NotificationSettingsModal
            isOpen={isNotificationsOpen}
            onClose={() => setIsNotificationsOpen(false)}
            userName={user.name || 'Athlete'}
          />
        </Suspense>
      )}

      {/* ---------------------------------------------------- */}
      {/* LANGUAGE SELECT MODAL (#44)                          */}
      {/* ---------------------------------------------------- */}
      {isLanguageOpen && (
        <Suspense fallback={null}>
          <LanguageSelectModal
            isOpen={isLanguageOpen}
            onClose={() => setIsLanguageOpen(false)}
            currentLanguage={selectedLanguage}
            onSelectLanguage={(lang) => setSelectedLanguage(lang)}
          />
        </Suspense>
      )}

      <LevelUpExplainerModal
        isOpen={isLevelUpExplainerOpen}
        onClose={() => setIsLevelUpExplainerOpen(false)}
        skillName={user.active_skill_id || 'Strict Push-Up'}
        historyCount={history.length + 1}
        streakDays={user.streak_days || 1}
        userIsPro={hasProAccess}
        onOpenUpgradeModal={() => setIsUpgradeOpen(true)}
      />

    </div>
  );
};
