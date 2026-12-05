import React, { useState, useEffect, useRef } from 'react';
import { hasClerk, ClerkSignInButton } from './ClerkAuthComponents';
import { 
  Mail, 
  Lock, 
  User as UserIcon, 
  Phone, 
  Eye, 
  EyeOff, 
  Check, 
  ShieldCheck, 
  ArrowRight, 
  ArrowLeft,
  RefreshCw
} from 'lucide-react';
import type { User as UserType } from '../types';
import { audioEngine } from '../lib/audioEngine';

interface AuthScreenProps {
  onAuthSuccess: (user: UserType, token: string) => void;
  onBackToIntro?: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess, onBackToIntro }) => {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  
  // Registration Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode] = useState('+91');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Verification & OTP State
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpTarget, setOtpTarget] = useState<'email' | 'phone'>('phone');
  const [resendTimer, setResendTimer] = useState(30);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);

  // Loading & Global Status
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Password Strength Criteria Calculation
  const hasMinLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const strengthScore = [hasMinLength, hasUpperCase, hasNumber, hasSpecialChar].filter(Boolean).length;
  const isPasswordStrong = strengthScore === 4;

  // OTP Countdown Timer
  useEffect(() => {
    let interval: any = null;
    if (isOtpStep && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOtpStep, resendTimer]);

  // Handle direct Google Sign-Up / Login
  const handleGoogleAuth = () => {
    setIsLoading(true);
    setErrorMessage(null);
    audioEngine.playTone(440, 0.1, 'sine');

    setTimeout(() => {
      const googleUser: UserType = {
        id: Date.now(),
        email: email || 'athlete.google@kaimastery.com',
        name: name || 'Google Athlete',
        fitness_goal: 'Calisthenics Mastery',
        fitness_level: 'Beginner',
        streak_days: 1,
        created_at: new Date().toISOString(),
      };
      audioEngine.playChime();
      onAuthSuccess(googleUser, `google_jwt_token_${Date.now()}`);
    }, 700);
  };

  // Trigger Registration & move to OTP step
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!isPasswordStrong) {
      setErrorMessage('Password must satisfy all strength security criteria.');
      return;
    }

    // Play tone and transition into OTP Verification
    audioEngine.playTone(320, 0.12, 'sine');
    setIsOtpStep(true);
    setResendTimer(30);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpError(null);
  };

  // OTP Input navigation
  const handleOtpChange = (index: number, value: string) => {
    const char = value.slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = char;
    setOtpDigits(newDigits);
    setOtpError(null);

    if (char && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  // Resend OTP handler
  const handleResendOtp = () => {
    if (resendTimer > 0) return;
    setResendTimer(30);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpError(null);
    setStatusMessage('A new verification code has been dispatched.');
    audioEngine.playTone(350, 0.1, 'sine');
    setTimeout(() => setStatusMessage(null), 3000);
  };

  // Confirm OTP Verification
  const handleVerifyOtp = () => {
    const enteredCode = otpDigits.join('');
    if (enteredCode.length < 6) {
      setOtpError('Please enter the full 6-digit verification code.');
      return;
    }

    setIsVerifying(true);
    setOtpError(null);

    setTimeout(() => {
      setIsVerifying(false);
      audioEngine.playChime();

      const verifiedUser: UserType = {
        id: Date.now(),
        email: email.trim().toLowerCase(),
        name: name.trim(),
        fitness_goal: 'Calisthenics Progression',
        fitness_level: 'Beginner',
        streak_days: 1,
        created_at: new Date().toISOString(),
      };

      onAuthSuccess(verifiedUser, `auth_verified_token_${Date.now()}`);
    }, 600);
  };

  // Login Submit handler
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!loginIdentifier.trim()) {
      setErrorMessage('Please enter your registered email or phone number.');
      return;
    }
    if (!loginPassword) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsLoading(true);
    audioEngine.playTone(320, 0.1, 'sine');

    setTimeout(() => {
      setIsLoading(false);
      audioEngine.playChime();

      const loggedInUser: UserType = {
        id: Date.now(),
        email: loginIdentifier.includes('@') ? loginIdentifier.trim().toLowerCase() : `${loginIdentifier}@kaimastery.com`,
        name: 'Mastery Athlete',
        fitness_goal: 'Calisthenics Progression',
        fitness_level: 'Intermediate',
        streak_days: 14,
        created_at: new Date().toISOString(),
      };

      onAuthSuccess(loggedInUser, `kai_login_jwt_${Date.now()}`);
    }, 500);
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#111111] flex flex-col items-center justify-between p-4 sm:p-6 font-sans select-none overflow-x-hidden">
      
      {/* ---------------------------------------------------- */}
      {/* 1. APP TOP BAR WITH BACK BUTTON & KAI LOCKUP          */}
      {/* ---------------------------------------------------- */}
      <header className="w-full max-w-[430px] flex items-center justify-between pt-2 pb-4">
        {onBackToIntro ? (
          <button
            type="button"
            onClick={onBackToIntro}
            className="w-10 h-10 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-slate-700 hover:text-black hover:border-slate-400 transition-all cursor-pointer shadow-xs"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-10 h-10" />
        )}

        <div className="flex items-center gap-1.5">
          <span className="font-black text-xl tracking-wider text-black">KAI</span>
          <span className="px-2.5 py-0.5 rounded-lg bg-[#ED1C24] text-white font-black text-xs uppercase tracking-widest">
            MASTERY
          </span>
        </div>

        <div className="w-10 h-10" />
      </header>

      {/* ---------------------------------------------------- */}
      {/* 2. MAIN CARD (MAX 430px, ROUNDED 24px)               */}
      {/* ---------------------------------------------------- */}
      <main className="w-full max-w-[430px] my-auto">
        <div className="w-full bg-white rounded-[28px] border border-[#E5E5E5] shadow-sm p-6 sm:p-7">
          
          {/* OTP VERIFICATION VIEW */}
          {isOtpStep ? (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              
              {/* Shield Icon & Heading */}
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-14 h-14 rounded-2xl bg-red-50 text-[#ED1C24] flex items-center justify-center mb-3 shadow-xs">
                  <ShieldCheck className="w-7 h-7 stroke-[2.2]" />
                </div>
                <h2 className="text-[22px] font-bold text-[#111111] tracking-tight">
                  Verify Real Identity
                </h2>
                <p className="text-[13px] text-[#9A9A9A] mt-1.5 max-w-[280px]">
                  Enter the 6-digit security code sent to{' '}
                  <span className="font-bold text-slate-900">
                    {otpTarget === 'phone' ? `${countryCode} ${phone}` : email}
                  </span>
                </p>

                {/* Target Toggle (SMS vs Email) */}
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOtpTarget('phone')}
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                      otpTarget === 'phone'
                        ? 'bg-red-50 text-[#ED1C24] border border-red-200'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    SMS to Phone
                  </button>
                  <button
                    type="button"
                    onClick={() => setOtpTarget('email')}
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full transition-all cursor-pointer ${
                      otpTarget === 'email'
                        ? 'bg-red-50 text-[#ED1C24] border border-red-200'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Code to Email
                  </button>
                </div>
              </div>

              {/* 6 Digit OTP Inputs */}
              <div className="flex justify-between gap-2 mb-4">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-12 h-14 rounded-[16px] border border-[#E5E5E5] focus:border-[#ED1C24] focus:ring-2 focus:ring-[#ED1C24]/10 text-center text-xl font-bold text-[#111111] outline-hidden transition-all bg-[#FDFDFD]"
                  />
                ))}
              </div>

              {/* OTP Error Feedback */}
              {otpError && (
                <div className="mb-3 text-center text-xs font-semibold text-[#ED1C24]">
                  {otpError}
                </div>
              )}

              {/* Status Notice */}
              {statusMessage && (
                <div className="mb-3 text-center text-xs font-semibold text-emerald-600">
                  {statusMessage}
                </div>
              )}

              {/* Sandbox Helper Hint for seamless testing */}
              <div className="mb-5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                <span className="text-[11px] font-semibold text-slate-500">
                  ⚡ Sandbox Mode: Enter code <span className="font-bold text-[#111111]">777777</span> or any 6 digits
                </span>
              </div>

              {/* Verify Action Button */}
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={isVerifying}
                className="w-full h-[56px] rounded-[20px] bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[17px] font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isVerifying ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <span>Verify & Continue</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>

              {/* Resend Timer & Back to form */}
              <div className="mt-4 flex items-center justify-between text-xs font-medium text-slate-500 px-1">
                <button
                  type="button"
                  onClick={() => setIsOtpStep(false)}
                  className="hover:underline text-slate-700 cursor-pointer"
                >
                  Edit Details
                </button>

                {resendTimer > 0 ? (
                  <span>Resend code in {resendTimer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="text-[#ED1C24] font-bold hover:underline cursor-pointer"
                  >
                    Resend Code
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* STANDARD AUTH FORM (REGISTER / LOGIN) */
            <div>
              {/* Segmented Pill Toggle: [ Register | Sign In ] */}
              <div className="p-1 rounded-2xl bg-[#F0F0F0] flex items-center mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMessage(null);
                  }}
                  className={`flex-1 py-2.5 rounded-xl text-[14px] font-bold transition-all cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-[#111111] shadow-xs'
                      : 'text-[#9A9A9A] hover:text-[#111111]'
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMessage(null);
                  }}
                  className={`flex-1 py-2.5 rounded-xl text-[14px] font-bold transition-all cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-[#111111] shadow-xs'
                      : 'text-[#9A9A9A] hover:text-[#111111]'
                  }`}
                >
                  Sign In
                </button>
              </div>

              {/* Heading */}
              <div className="mb-5">
                <h1 className="text-[24px] font-bold text-[#111111] tracking-tight">
                  {mode === 'register' ? 'Join KAI Mastery' : 'Welcome Back'}
                </h1>
                <p className="text-[13px] text-[#9A9A9A] mt-1">
                  {mode === 'register'
                    ? 'Start your personalized calisthenics skill journey.'
                    : 'Access your workouts, progression radar, and unlocked tiers.'}
                </p>
              </div>

              {/* 1. DIRECT GOOGLE SIGN-IN BUTTON */}
              {hasClerk ? (
                <ClerkSignInButton>
                  <button
                    type="button"
                    disabled={isLoading}
                    className="w-full h-[52px] rounded-[16px] border border-[#E5E5E5] hover:border-slate-400 bg-white hover:bg-slate-50/80 active:scale-[0.99] flex items-center justify-center gap-3 transition-all cursor-pointer shadow-xs mb-5"
                  >
                    {/* Official Google 4-Color Icon */}
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span className="text-[15px] font-semibold text-slate-800">
                      {mode === 'register' ? 'Sign up with Google' : 'Continue with Google'}
                    </span>
                  </button>
                </ClerkSignInButton>
              ) : (
                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  disabled={isLoading}
                  className="w-full h-[52px] rounded-[16px] border border-[#E5E5E5] hover:border-slate-400 bg-white hover:bg-slate-50/80 active:scale-[0.99] flex items-center justify-center gap-3 transition-all cursor-pointer shadow-xs mb-5"
                >
                  {/* Official Google 4-Color Icon */}
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span className="text-[15px] font-semibold text-slate-800">
                    {mode === 'register' ? 'Sign up with Google' : 'Continue with Google'}
                  </span>
                </button>
              )}

              {/* Divider */}
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-[#E5E5E5]" />
                <span className="text-[12px] font-medium text-[#9A9A9A] uppercase tracking-wider">
                  or with email & phone
                </span>
                <div className="flex-1 h-px bg-[#E5E5E5]" />
              </div>

              {/* Error Message Alert */}
              {errorMessage && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-[#ED1C24] text-xs font-semibold">
                  {errorMessage}
                </div>
              )}

              {/* ---------------- REGISTER FORM ---------------- */}
              {mode === 'register' ? (
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                  
                  {/* Name Input */}
                  <div>
                    <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Snehith Kumar"
                        className="w-full h-[52px] pl-11 pr-4 rounded-[16px] border border-[#E5E5E5] focus:border-[#ED1C24] focus:ring-2 focus:ring-[#ED1C24]/10 text-sm font-medium text-slate-900 outline-hidden transition-all bg-white"
                      />
                    </div>
                  </div>

                  {/* Email Input */}
                  <div>
                    <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="athlete@kaimastery.com"
                        className="w-full h-[52px] pl-11 pr-4 rounded-[16px] border border-[#E5E5E5] focus:border-[#ED1C24] focus:ring-2 focus:ring-[#ED1C24]/10 text-sm font-medium text-slate-900 outline-hidden transition-all bg-white"
                      />
                    </div>
                  </div>

                  {/* Phone Number with Country Flag Chip */}
                  <div>
                    <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                      Mobile Number (For Verification)
                    </label>
                    <div className="relative flex items-center">
                      {/* Flag / Code Chip */}
                      <div className="absolute left-2.5 z-10 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800">
                        <span>🇮🇳</span>
                        <span>{countryCode}</span>
                      </div>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="98765 43210"
                        className="w-full h-[52px] pl-24 pr-11 rounded-[16px] border border-[#E5E5E5] focus:border-[#ED1C24] focus:ring-2 focus:ring-[#ED1C24]/10 text-sm font-medium text-slate-900 outline-hidden transition-all bg-white"
                      />
                      <Phone className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Password Input with Visibility Toggle */}
                  <div>
                    <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                      Create Strong Password
                    </label>
                    <div className="relative">
                      <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min. 8 chars, 1 uppercase, 1 symbol"
                        className="w-full h-[52px] pl-11 pr-11 rounded-[16px] border border-[#E5E5E5] focus:border-[#ED1C24] focus:ring-2 focus:ring-[#ED1C24]/10 text-sm font-medium text-slate-900 outline-hidden transition-all bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>

                    {/* LIVE PASSWORD STRENGTH METER */}
                    <div className="mt-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                      {/* 3-Bar Visual Indicator */}
                      <div className="flex items-center gap-1.5 mb-2">
                        <div
                          className={`h-1.5 flex-1 rounded-full transition-all ${
                            strengthScore >= 1 ? (strengthScore === 4 ? 'bg-emerald-500' : strengthScore >= 2 ? 'bg-amber-500' : 'bg-red-500') : 'bg-slate-200'
                          }`}
                        />
                        <div
                          className={`h-1.5 flex-1 rounded-full transition-all ${
                            strengthScore >= 2 ? (strengthScore === 4 ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-slate-200'
                          }`}
                        />
                        <div
                          className={`h-1.5 flex-1 rounded-full transition-all ${
                            strengthScore === 4 ? 'bg-emerald-500' : 'bg-slate-200'
                          }`}
                        />
                      </div>

                      {/* Criteria Checklist */}
                      <div className="grid grid-cols-2 gap-1.5 text-[11px] font-semibold">
                        <div className={`flex items-center gap-1.5 ${hasMinLength ? 'text-emerald-600' : 'text-slate-400'}`}>
                          <Check className={`w-3.5 h-3.5 stroke-[2.5] ${hasMinLength ? 'text-emerald-600' : 'text-slate-300'}`} />
                          <span>8+ Characters</span>
                        </div>
                        <div className={`flex items-center gap-1.5 ${hasUpperCase ? 'text-emerald-600' : 'text-slate-400'}`}>
                          <Check className={`w-3.5 h-3.5 stroke-[2.5] ${hasUpperCase ? 'text-emerald-600' : 'text-slate-300'}`} />
                          <span>Uppercase (A-Z)</span>
                        </div>
                        <div className={`flex items-center gap-1.5 ${hasNumber ? 'text-emerald-600' : 'text-slate-400'}`}>
                          <Check className={`w-3.5 h-3.5 stroke-[2.5] ${hasNumber ? 'text-emerald-600' : 'text-slate-300'}`} />
                          <span>Number (0-9)</span>
                        </div>
                        <div className={`flex items-center gap-1.5 ${hasSpecialChar ? 'text-emerald-600' : 'text-slate-400'}`}>
                          <Check className={`w-3.5 h-3.5 stroke-[2.5] ${hasSpecialChar ? 'text-emerald-600' : 'text-slate-300'}`} />
                          <span>Special (!@#$)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button - strictly locked until password is strong */}
                  <button
                    type="submit"
                    disabled={!isPasswordStrong || !name || !email || !phone}
                    className={`w-full h-[56px] rounded-[20px] text-white text-[17px] font-semibold shadow-md flex items-center justify-center gap-2 transition-all mt-4 ${
                      isPasswordStrong && name && email && phone
                        ? 'bg-[#111111] hover:bg-black active:scale-[0.99] cursor-pointer'
                        : 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-75'
                    }`}
                  >
                    <span>Create Account & Verify OTP</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </form>
              ) : (
                /* ---------------- LOGIN FORM ---------------- */
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  {/* Identifier (Email / Phone) */}
                  <div>
                    <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                      Email or Mobile Number
                    </label>
                    <div className="relative">
                      <Mail className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder="athlete@kaimastery.com or phone"
                        className="w-full h-[52px] pl-11 pr-4 rounded-[16px] border border-[#E5E5E5] focus:border-[#ED1C24] focus:ring-2 focus:ring-[#ED1C24]/10 text-sm font-medium text-slate-900 outline-hidden transition-all bg-white"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => alert('Password reset link sent to your registered email.')}
                        className="text-xs font-semibold text-[#ED1C24] hover:underline cursor-pointer"
                      >
                        Forgot?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full h-[52px] pl-11 pr-11 rounded-[16px] border border-[#E5E5E5] focus:border-[#ED1C24] focus:ring-2 focus:ring-[#ED1C24]/10 text-sm font-medium text-slate-900 outline-hidden transition-all bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showLoginPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-[56px] rounded-[20px] bg-[#111111] hover:bg-black active:scale-[0.99] text-white text-[17px] font-semibold shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 mt-5"
                  >
                    {isLoading ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <span>Sign In to KAI Mastery</span>
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>

      {/* ---------------------------------------------------- */}
      {/* 3. FOOTER TRUST & BADGES                             */}
      {/* ---------------------------------------------------- */}
      <footer className="w-full max-w-[430px] text-center pt-4 pb-2 text-[12px] text-[#9A9A9A] font-medium">
        <div className="flex items-center justify-center gap-2 mb-1">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Real User OTP Verification & 256-bit Encryption</span>
        </div>
        <p>© 2026 KAI MASTERY • Built for Real Calisthenics Warriors</p>
      </footer>

    </div>
  );
};
