import React, { useState, useEffect } from 'react';
import type { User } from '../types';
import { Home, Dumbbell, Utensils, Users, User as UserIcon, LogOut, Flame, Award, Settings, ChevronRight } from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';
import { logWorkoutApi, getWorkoutHistoryApi } from '../api';

// Gym Faction Style Redesigned Screens
import { FactionHomeScreen } from './FactionHomeScreen';
import { FactionWorkoutView } from './FactionWorkoutView';
import { FactionDietView } from './FactionDietView';
import { FactionCommunityView } from './FactionCommunityView';
import { FactionOnboardingFlow } from './FactionOnboardingFlow';
import { UpgradeProModal } from './FactionModals';

interface DashboardScreenProps {
  user: User;
  onLogout: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ user: initialUser, onLogout }) => {
  const [user, setUser] = useState<User>(initialUser);
  const [activeTab, setActiveTab] = useState<'home' | 'workouts' | 'diet' | 'community' | 'profile'>('home');
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  const token = localStorage.getItem('kai_auth_token') || '';

  // Load history from API
  useEffect(() => {
    if (token) {
      getWorkoutHistoryApi(token)
        .then((res) => {
          if (res.history) setHistory(res.history);
        })
        .catch(() => {});
    }
  }, [token]);

  const handleWorkoutComplete = () => {
    audioEngine.playSuccessFanfare();
    if (token) {
      logWorkoutApi(token, {
        skillId: user.active_skill_id || 'push_up',
        stageId: user.active_skill_id || 'push_up',
        templateName: 'Calisthenics Foundation Routine',
        durationSeconds: 1800,
        setsCompleted: 8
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
      <FactionOnboardingFlow
        initialName={user.name || 'Snehith'}
        onComplete={(data) => {
          setUser({
            ...user,
            fitness_level: data.skillLevel,
            fitness_goal: data.primaryGoal
          });
          setIsOnboardingOpen(false);
          audioEngine.playSuccessFanfare();
        }}
        onBack={() => setIsOnboardingOpen(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-red-100 selection:text-red-900 overflow-x-hidden">
      
      {/* ---------------------------------------------------- */}
      {/* MAIN TAB CONTENT VIEW */}
      {/* ---------------------------------------------------- */}
      <main className="w-full">
        {activeTab === 'home' && (
          <FactionHomeScreen
            user={user}
            onGoToWorkouts={() => setActiveTab('workouts')}
            onGoToDiet={() => setActiveTab('diet')}
            onOpenUpgradeModal={() => setIsUpgradeOpen(true)}
          />
        )}

        {activeTab === 'workouts' && (
          <FactionWorkoutView
            user={user}
            onBack={() => setActiveTab('home')}
            onWorkoutComplete={handleWorkoutComplete}
          />
        )}

        {activeTab === 'diet' && (
          <FactionDietView onBack={() => setActiveTab('home')} />
        )}

        {activeTab === 'community' && (
          <FactionCommunityView
            user={user}
            onOpenUpgradeModal={() => setIsUpgradeOpen(true)}
          />
        )}

        {activeTab === 'profile' && (
          <div className="w-full max-w-md mx-auto p-5 pb-28 font-sans select-none">
            {/* Top Profile Header */}
            <div className="flex items-center justify-between mb-6 pt-2">
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Athlete Profile
              </h1>
              <button
                type="button"
                onClick={onLogout}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            {/* User Card */}
            <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200/90 shadow-sm flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-slate-950 text-white flex items-center justify-center text-2xl font-black shadow-md border-2 border-red-500">
                🥋
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-slate-900 leading-tight">
                    {user.name || 'Snehith'}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-red-100 text-[#DC2626] text-[10px] font-black uppercase">
                    PRO
                  </span>
                </div>
                <div className="text-xs text-slate-400 font-semibold mt-0.5">
                  {user.email}
                </div>
                <div className="flex items-center gap-2 mt-2 text-xs font-bold text-slate-700">
                  <span className="flex items-center gap-1 text-amber-500 font-black">
                    <Flame className="w-3.5 h-3.5 fill-amber-500" />
                    <span>{user.streak_days || 12} Day Streak</span>
                  </span>
                  <span>•</span>
                  <span>Level 3 Hunter</span>
                </div>
              </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200/80 text-center">
                <div className="text-xs font-bold text-slate-400">Total Workouts</div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {history.length || 8}
                </div>
              </div>
              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200/80 text-center">
                <div className="text-xs font-bold text-slate-400">Skills Mastered</div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  3 / 17
                </div>
              </div>
            </div>

            {/* Actions List */}
            <div className="space-y-2 mb-6">
              <button
                type="button"
                onClick={() => setIsOnboardingOpen(true)}
                className="w-full p-4 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 flex items-center justify-between transition-all cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                    <Settings className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-black text-slate-900">
                    Recalibrate Biometrics & Gear
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => setIsUpgradeOpen(true)}
                className="w-full p-4 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 flex items-center justify-between transition-all cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-black text-slate-900">
                    KAI Mastery Vault Subscription
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            {/* Logout Button */}
            <button
              type="button"
              onClick={onLogout}
              className="w-full py-3.5 rounded-2xl bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 font-black text-xs uppercase tracking-wider transition-all cursor-pointer"
            >
              Sign Out from KAI Mastery
            </button>
          </div>
        )}
      </main>

      {/* ---------------------------------------------------- */}
      {/* MOBILE BOTTOM NAVIGATION BAR - SYMBOLS ONLY */}
      {/* Exact Gym Faction Layout: 5 Tabs */}
      {/* ---------------------------------------------------- */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 py-3 px-4 shadow-xl select-none">
        <div className="max-w-md mx-auto flex items-center justify-around">
          
          {/* Tab 1: Home */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('home');
              audioEngine.playChime();
            }}
            title="Home"
            aria-label="Home"
            className={`p-2.5 rounded-2xl transition-all cursor-pointer flex items-center justify-center ${
              activeTab === 'home'
                ? 'bg-red-50 text-[#DC2626] shadow-xs scale-105'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Home className="w-5 h-5 stroke-[2.2]" />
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
            className={`p-2.5 rounded-2xl transition-all cursor-pointer flex items-center justify-center ${
              activeTab === 'workouts'
                ? 'bg-red-50 text-[#DC2626] shadow-xs scale-105'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Dumbbell className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* Tab 3: Diet */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('diet');
              audioEngine.playChime();
            }}
            title="Diet"
            aria-label="Diet"
            className={`p-2.5 rounded-2xl transition-all cursor-pointer flex items-center justify-center ${
              activeTab === 'diet'
                ? 'bg-red-50 text-[#DC2626] shadow-xs scale-105'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Utensils className="w-5 h-5 stroke-[2.2]" />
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
            className={`p-2.5 rounded-2xl transition-all cursor-pointer flex items-center justify-center ${
              activeTab === 'community'
                ? 'bg-red-50 text-[#DC2626] shadow-xs scale-105'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <Users className="w-5 h-5 stroke-[2.2]" />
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
            className={`p-2.5 rounded-2xl transition-all cursor-pointer flex items-center justify-center ${
              activeTab === 'profile'
                ? 'bg-red-50 text-[#DC2626] shadow-xs scale-105'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <UserIcon className="w-5 h-5 stroke-[2.2]" />
          </button>

        </div>
      </nav>

      {/* ---------------------------------------------------- */}
      {/* GLOBAL KAI MASTERY PRO MODAL */}
      {/* ---------------------------------------------------- */}
      <UpgradeProModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        userName={user.name || 'Snehith'}
      />

    </div>
  );
};
