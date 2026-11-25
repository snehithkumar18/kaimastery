import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, Flame, Activity, CheckCircle, ArrowRight, Dumbbell } from 'lucide-react';
import { loginApi, signupApi } from '../api';
import type { User as UserType } from '../types';
import { hasClerk, ClerkSignInButton } from './ClerkAuthComponents';

interface AuthScreenProps {
  onAuthSuccess: (user: UserType, token: string) => void;
  onBackToLanding?: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess, onBackToLanding }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fitnessGoal, setFitnessGoal] = useState('Calisthenics Mastery');
  const [fitnessLevel, setFitnessLevel] = useState('Beginner');
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const goalOptions = [
    'Calisthenics Mastery',
    'Pull-Up & Grip Beast',
    'Planche & Muscle-Up',
    'Full Body Biomechanics'
  ];

  const levelOptions = ['Beginner', 'Intermediate', 'Elite'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      if (mode === 'login') {
        const res = await loginApi(email, password);
        setSuccessMessage('Logged in successfully! Loading your warrior dashboard...');
        setTimeout(() => {
          onAuthSuccess(res.user, res.token);
        }, 600);
      } else {
        const res = await signupApi({
          name,
          email,
          password,
          fitnessGoal,
          fitnessLevel
        });
        setSuccessMessage('Account registered in local SQLite DB! Welcoming you...');
        setTimeout(() => {
          onAuthSuccess(res.user, res.token);
        }, 600);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInstantDemoHunter = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await loginApi('hunter@kaimastery.com', 'demo123');
      setSuccessMessage('Entering Kai Mastery Vault as Shadow Hunter...');
      setTimeout(() => {
        onAuthSuccess(res.user, res.token);
      }, 400);
    } catch {
      // fallback
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4 sm:p-6 lg:p-10 font-sans selection:bg-[#7C3AED] selection:text-white">
      {/* Outer Glow / Ambient Lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        <div className="w-[500px] h-[500px] bg-purple-200/40 rounded-full blur-[120px] -translate-y-24" />
        <div className="w-[400px] h-[400px] bg-indigo-100/50 rounded-full blur-[100px] translate-y-32" />
      </div>

      {/* Main Container */}
      <div className="relative w-full max-w-[440px] sm:max-w-[460px] z-10">
        
        {/* Floating Top Brand Bar */}
        <div className="flex items-center justify-between px-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#6D28D9] to-[#8B5CF6] flex items-center justify-center shadow-md shadow-purple-500/25">
              <Dumbbell className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-slate-900 text-lg">KAI</span>
              <span className="text-[#7C3AED] font-extrabold text-lg ml-1">MASTERY</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-purple-100 shadow-sm text-xs font-semibold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Turso Cloud • LibSQL</span>
          </div>
        </div>

        {/* Instagram Athletes Banner */}
        {onBackToLanding && (
          <div className="mb-3 text-center">
            <button
              onClick={onBackToLanding}
              className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-2xl bg-gradient-to-r from-purple-100 via-indigo-100 to-purple-100 border border-purple-200 text-[#6D28D9] text-xs font-black shadow-sm hover:scale-[1.01] transition-all cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
                <span>Get The Master Skill-Based Guide Free</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Central Card with iOS / Neomorphic Curves */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          
          {/* Hero Banner Header */}
          <div className="relative bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#8B5CF6] p-7 text-white overflow-hidden">
            {/* Background Pattern Elements */}
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-white/10 rounded-full blur-xl pointer-events-none" />
            <div className="absolute bottom-0 right-4 w-28 h-28 bg-black/10 rounded-full blur-md pointer-events-none" />
            
            {/* Live Visual Badges Inspired by Reference Images */}
            <div className="flex items-center justify-between mb-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/20 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-purple-100">
                <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>12 Day Streak</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white">
                <Activity className="w-3.5 h-3.5 text-emerald-300" />
                <span>78% Ready</span>
              </div>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white mb-1.5">
              {mode === 'login' ? 'Welcome Back, Warrior' : 'Begin Your Calisthenics'}
            </h1>
            <p className="text-purple-100/90 text-sm font-normal">
              {mode === 'login' 
                ? 'Resume your form calibration and progressive overload.'
                : 'Turn biomechanical form into effortless mastery.'}
            </p>
          </div>

          <div className="p-7">
            {/* Segmented Mode Switcher */}
            <div className="p-1 bg-[#F4F3FB] rounded-full flex items-center mb-6 border border-purple-100/60">
              <button
                type="button"
                onClick={() => { setMode('login'); setErrorMessage(null); }}
                className={`flex-1 py-2.5 rounded-full text-sm font-bold transition-all duration-200 cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-sm shadow-purple-900/10'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('signup'); setErrorMessage(null); }}
                className={`flex-1 py-2.5 rounded-full text-sm font-bold transition-all duration-200 cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-slate-900 shadow-sm shadow-purple-900/10'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Error Notification */}
            {errorMessage && (
              <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-700 text-xs font-medium flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-rose-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Success Notification */}
            {successMessage && (
              <div className="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-medium flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 pl-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Drake"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3.5 bg-[#F6F5FC] border border-transparent focus:border-[#7C3AED] focus:bg-white rounded-2xl text-slate-900 text-sm font-medium placeholder:text-slate-400 transition-all outline-none shadow-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 pl-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    placeholder="warrior@kaimastery.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3.5 bg-[#F6F5FC] border border-transparent focus:border-[#7C3AED] focus:bg-white rounded-2xl text-slate-900 text-sm font-medium placeholder:text-slate-400 transition-all outline-none shadow-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5 pl-1 pr-1">
                  <label className="text-xs font-semibold text-slate-600">
                    Password
                  </label>
                  {mode === 'login' && (
                    <a href="#forgot" className="text-xs font-semibold text-[#7C3AED] hover:underline">
                      Forgot?
                    </a>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-11 py-3.5 bg-[#F6F5FC] border border-transparent focus:border-[#7C3AED] focus:bg-white rounded-2xl text-slate-900 text-sm font-medium placeholder:text-slate-400 transition-all outline-none shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Extra Fitness Profile Customization for Signup */}
              {mode === 'signup' && (
                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 pl-1">
                      Target Focus Goal
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {goalOptions.map((goal) => (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => setFitnessGoal(goal)}
                          className={`px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition-all cursor-pointer ${
                            fitnessGoal === goal
                              ? 'bg-purple-100/90 text-[#6D28D9] border-2 border-[#7C3AED]'
                              : 'bg-[#F6F5FC] text-slate-600 border border-transparent hover:border-purple-200'
                          }`}
                        >
                          {goal}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 pl-1">
                      Experience Level
                    </label>
                    <div className="flex gap-2">
                      {levelOptions.map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setFitnessLevel(level)}
                          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            fitnessLevel === level
                              ? 'bg-[#7C3AED] text-white shadow-sm'
                              : 'bg-[#F6F5FC] text-slate-600 hover:bg-slate-200/60'
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Primary Call to Action Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] active:scale-[0.98] text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{mode === 'login' ? 'Sign In to Kai Vault' : 'Create My Account'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              {/* Google 1-Tap Login via Clerk */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-3 text-xs font-bold text-slate-400 uppercase tracking-wider">or sign in with</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              {hasClerk ? (
                <ClerkSignInButton>
                  <button
                    type="button"
                    className="w-full py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 active:scale-[0.98] text-slate-800 font-bold text-xs shadow-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                    </svg>
                    <span>Continue with Google</span>
                  </button>
                </ClerkSignInButton>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    alert('Clerk authentication active. Please check keys.');
                  }}
                  className="w-full py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 active:scale-[0.98] text-slate-800 font-bold text-xs shadow-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                  <span>Continue with Google</span>
                </button>
              )}

              {/* Instant Guest / Demo Hunter Divider & Button */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">or instant access</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <button
                type="button"
                onClick={handleInstantDemoHunter}
                disabled={isLoading}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 hover:from-purple-500 hover:to-indigo-500 active:scale-[0.98] text-white font-black text-xs tracking-wide shadow-md shadow-purple-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <Flame className="w-4 h-4 text-amber-300" />
                <span>Enter Instant Hunter Demo (No Password) →</span>
              </button>
            </form>

            {/* Quick Switcher Prompt */}
            <div className="mt-6 text-center">
              <p className="text-xs text-slate-500">
                {mode === 'login' ? "Don't have a Kai warrior account?" : 'Already calibrated your profile?'}
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'login' ? 'signup' : 'login');
                    setErrorMessage(null);
                  }}
                  className="ml-1.5 font-bold text-[#7C3AED] hover:underline cursor-pointer"
                >
                  {mode === 'login' ? 'Sign Up' : 'Log In'}
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Feature Micro-Cards */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 px-2">
          <div className="p-2.5 rounded-2xl bg-white/70 backdrop-blur-md border border-purple-100/60 text-center">
            <span className="text-[10px] text-slate-400 font-semibold block">ARCHIVE</span>
            <span className="text-xs font-bold text-slate-800">Local DB</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-white/70 backdrop-blur-md border border-purple-100/60 text-center">
            <span className="text-[10px] text-slate-400 font-semibold block">STYLE</span>
            <span className="text-xs font-bold text-[#7C3AED]">Violet Tech</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-white/70 backdrop-blur-md border border-purple-100/60 text-center">
            <span className="text-[10px] text-slate-400 font-semibold block">METHOD</span>
            <span className="text-xs font-bold text-slate-800">Zero-Text</span>
          </div>
        </div>
      </div>
    </div>
  );
};
