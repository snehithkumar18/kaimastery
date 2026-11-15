import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Sparkles,
  Mail,
  User,
  Phone,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Flame,
  ChevronDown,
  ExternalLink,
  Search,
  AlertCircle,
  X,
  Globe
} from 'lucide-react';
import { captureLeadApi } from '../api';
import { audioEngine } from '../lib/audioEngine';
import { ALL_COUNTRIES, validatePhoneNumber } from '../content/countryData';
import type { CountryInfo } from '../content/countryData';

interface MasterGuideLandingPageProps {
  onGoToApp?: () => void;
  onGoToLogin?: () => void;
}

// Clean small red asterisk for required fields
const RequiredIndicator: React.FC = () => (
  <span className="text-rose-500 font-bold ml-1 text-sm leading-none" title="Required">*</span>
);

// Comprehensive Email Verification Engine (gmail, yahoo, outlook, icloud, and all valid providers)
export function validateEmailAddress(rawEmail: string): {
  isValid: boolean;
  message: string;
  cleaned: string;
} {
  const trimmed = rawEmail.trim().toLowerCase();
  if (!trimmed) {
    return { isValid: false, message: 'Email address is required', cleaned: '' };
  }

  // Standard RFC 5322 compliant regex
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

  if (!trimmed.includes('@')) {
    return { isValid: false, message: 'Missing "@" (e.g. name@gmail.com)', cleaned: trimmed };
  }

  const parts = trimmed.split('@');
  if (parts.length !== 2 || !parts[0]) {
    return { isValid: false, message: 'Please enter username before "@"', cleaned: trimmed };
  }

  const domain = parts[1];
  if (!domain) {
    return { isValid: false, message: 'Enter domain (e.g. gmail.com, yahoo.com)', cleaned: trimmed };
  }

  if (!domain.includes('.')) {
    return { isValid: false, message: `Incomplete domain. Add extension (e.g. @${domain}.com)`, cleaned: trimmed };
  }

  const domainParts = domain.split('.');
  const tld = domainParts[domainParts.length - 1];
  if (!tld || tld.length < 2) {
    return { isValid: false, message: 'Domain extension must be at least 2 letters (e.g. .com, .in)', cleaned: trimmed };
  }

  if (!emailRegex.test(trimmed)) {
    return { isValid: false, message: 'Please enter a valid email format (e.g. name@gmail.com)', cleaned: trimmed };
  }

  return { isValid: true, message: 'Valid email address ✓', cleaned: trimmed };
}

// Common fast-tap domain chips
const COMMON_DOMAINS = ['@gmail.com', '@yahoo.com', '@outlook.com', '@icloud.com'];

// The Complete 10 Gated Skills with all Kai Poses
const TEN_SKILLS = [
  { level: 1, name: 'Push-up Foundation', badge: 'LEVEL 1', badgeBg: 'bg-blue-600', img: '/poses/push_up.png', cue: 'Core Tendon Prep' },
  { level: 2, name: 'Calisthenics Squat', badge: 'LEVEL 2', badgeBg: 'bg-blue-600', img: '/poses/squat.png', cue: 'Leg & Ankle Drive' },
  { level: 3, name: 'Strict Pull-up', badge: 'LEVEL 3', badgeBg: 'bg-indigo-600', img: '/poses/pull_up.png', cue: 'Lats & Grip Strength' },
  { level: 4, name: 'Parallel Bar Dip', badge: 'LEVEL 4', badgeBg: 'bg-indigo-600', img: '/poses/dips.png', cue: 'Triceps & Chest Drive' },
  { level: 5, name: 'Elbow Lever Balance', badge: 'LEVEL 5', badgeBg: 'bg-purple-600', img: '/poses/elbow_lever.png', cue: 'Core Horizontal Static' },
  { level: 6, name: 'Strict L-Sit Hold', badge: 'LEVEL 6', badgeBg: 'bg-purple-600', img: '/poses/l_sit.png', cue: 'Scapular Depression' },
  { level: 7, name: 'Wall Handstand', badge: 'LEVEL 7', badgeBg: 'bg-pink-600', img: '/poses/handstand.png', cue: 'Vertical Balance Line' },
  { level: 8, name: 'Bar Muscle-Up', badge: 'LEVEL 8', badgeBg: 'bg-rose-600', img: '/poses/muscle_up.png', cue: 'Explosive Pull-to-Dip' },
  { level: 9, name: 'Front Lever Static', badge: 'LEVEL 9', badgeBg: 'bg-amber-600', img: '/poses/front_lever.png', cue: 'Latissimus Isometric' },
  { level: 10, name: 'Full Planche', badge: 'GOD TIER', badgeBg: 'bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500', img: '/poses/planche.png', cue: 'Apex Calisthenics Static' }
];

export const MasterGuideLandingPage: React.FC<MasterGuideLandingPageProps> = ({
  onGoToApp
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<CountryInfo>(ALL_COUNTRIES[0]); // Default: India (+91)
  const [contactNumber, setContactNumber] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [isCountryPickerOpen, setIsCountryPickerOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pickerRef = useRef<HTMLDivElement>(null);

  // Close country dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsCountryPickerOpen(false);
      }
    }
    if (isCountryPickerOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isCountryPickerOpen]);

  // Filtered countries for search
  const filteredCountries = useMemo(() => {
    if (!countrySearch.trim()) return ALL_COUNTRIES;
    const q = countrySearch.toLowerCase().trim();
    return ALL_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.includes(q) ||
        c.iso.toLowerCase().includes(q)
    );
  }, [countrySearch]);

  // Real-time email validation
  const emailValidation = useMemo(() => {
    return validateEmailAddress(email);
  }, [email]);

  // Real-time phone validation
  const phoneValidation = useMemo(() => {
    return validatePhoneNumber(contactNumber, selectedCountry);
  }, [contactNumber, selectedCountry]);

  // Handle fast-tap domain chips
  const handleDomainChipClick = (domain: string) => {
    const atIndex = email.indexOf('@');
    if (atIndex !== -1) {
      setEmail(email.substring(0, atIndex) + domain);
    } else {
      setEmail(email.trim() + domain);
    }
    setEmailTouched(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setEmailTouched(true);
    setPhoneTouched(true);

    if (!name.trim()) {
      setErrorMessage('Please enter your full name');
      return;
    }

    if (!emailValidation.isValid) {
      setErrorMessage(emailValidation.message || 'Please enter a valid email address');
      return;
    }

    if (!phoneValidation.isValid) {
      setErrorMessage(phoneValidation.message || 'Please enter a valid mobile number format');
      return;
    }

    setIsSubmitting(true);

    try {
      await captureLeadApi({
        name: name.trim(),
        email: emailValidation.cleaned,
        countryCode: selectedCountry.code,
        contactNumber: phoneValidation.cleaned,
        source: 'instagram'
      });

      setIsSubmitted(true);
      audioEngine.playSuccessFanfare();
      audioEngine.speakKai('Master guide scheduled for delivery. Welcome to the elite calisthenics brotherhood.');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F3F9] text-slate-900 font-sans selection:bg-purple-200 selection:text-purple-900 overflow-x-hidden">
      
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-purple-100/80 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#6D28D9] to-[#8B5CF6] p-0.5 shadow-md shadow-purple-500/20">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center font-black text-[#6D28D9] text-sm">
                KAI
              </div>
            </div>
            <div>
              <span className="font-black text-slate-900 text-sm tracking-tight block">KAI MASTERY</span>
              <span className="text-[9px] text-[#7C3AED] font-extrabold uppercase tracking-wider block">Calisthenics System</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10px] font-black text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Free Master Guide
            </span>
            {onGoToApp && (
              <button
                onClick={onGoToApp}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-black bg-[#111827] text-white px-3.5 py-1.5 rounded-full shadow-md hover:bg-black transition-all cursor-pointer"
              >
                <span>Live App</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-4 pt-6 pb-10 sm:pt-10 sm:pb-14 max-w-5xl mx-auto flex flex-col items-center text-center">
        
        {/* Glow backdrop circles */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-40 left-1/3 w-64 h-64 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none -z-10" />

        {/* Exclusive Athlete Badge */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-purple-100 to-indigo-100 border border-purple-200/80 mb-3 shadow-sm">
          <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
          <span className="text-[10px] font-black uppercase tracking-wider text-[#6D28D9]">
            Instagram Athlete Exclusive • Free Access
          </span>
        </div>

        {/* Main Punchy Headline */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.15] max-w-4xl">
          THE BEST SKILL BASED CALISTHENICS WORKOUT GUIDE IN THE WORLD.
        </h1>

        <p className="mt-2 text-xs sm:text-sm text-slate-600 font-semibold max-w-xl">
          Master the elbow lever, muscle-up, and full planche. Complete guide delivered to your email.
        </p>

        {/* Dual Column Layout: Form + Visual Hero Preview */}
        <div className="mt-6 sm:mt-8 w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-start text-left">
          
          {/* Left Column: Form Card with Real-Time Validation */}
          <div className="md:col-span-7 bg-white rounded-[2rem] p-5 sm:p-7 shadow-[0_20px_50px_-15px_rgba(109,40,217,0.12)] border border-purple-100 relative">
            
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                  Instant Email Delivery
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">
                  Get The Master Guide
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                FREE ($0)
              </span>
            </div>

            {!isSubmitted ? (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                
                {/* Error Banner */}
                {errorMessage && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Field 1: Full Name */}
                <div>
                  <label className="text-xs font-extrabold text-slate-700 flex items-center mb-1">
                    <span>Your Full Name</span>
                    <RequiredIndicator />
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Mercer"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#F8F7FD] border border-purple-100 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Field 2: Email Address with Live Verification */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-extrabold text-slate-700 flex items-center">
                      <span>Email Address</span>
                      <RequiredIndicator />
                    </label>
                    <span className="text-[10px] font-bold text-[#7C3AED]">
                      Guide sent here 📬
                    </span>
                  </div>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="e.g. alex@gmail.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (!emailTouched) setEmailTouched(true);
                      }}
                      onBlur={() => setEmailTouched(true)}
                      className={`w-full pl-11 pr-10 py-3 rounded-xl bg-[#F8F7FD] border text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white transition-all ${
                        emailTouched && email.trim()
                          ? emailValidation.isValid
                            ? 'border-emerald-400 ring-2 ring-emerald-200'
                            : 'border-rose-400 ring-2 ring-rose-200'
                          : 'border-purple-100 focus:ring-2 focus:ring-[#7C3AED]'
                      }`}
                    />
                    {/* Live Email Status Icon */}
                    {emailTouched && email.trim() && (
                      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                        {emailValidation.isValid ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-500" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Real-time Email Validation Status Feedback */}
                  <div className="mt-1 min-h-[16px]">
                    {emailTouched && email.trim() ? (
                      emailValidation.isValid ? (
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                          <span>Valid email format ✓</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600">
                          <AlertCircle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                          <span>{emailValidation.message}</span>
                        </div>
                      )
                    ) : (
                      /* Quick 1-tap domain helper chips */
                      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                        <span className="text-[10px] text-slate-400 font-semibold">Quick tap:</span>
                        {COMMON_DOMAINS.map((domain) => (
                          <button
                            key={domain}
                            type="button"
                            onClick={() => handleDomainChipClick(domain)}
                            className="text-[10px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-0.5 rounded-md border border-purple-200/60 transition-colors cursor-pointer"
                          >
                            {domain}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Field 3: Country Code & Mobile Number with Live Verification */}
                <div ref={pickerRef} className="relative">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-extrabold text-slate-700 flex items-center">
                      <span>Country Code & Mobile Number</span>
                      <RequiredIndicator />
                    </label>
                    <span className="text-[10px] font-semibold text-slate-400">
                      Format verified
                    </span>
                  </div>

                  <div className="flex gap-2">
                    
                    {/* Country Selector Button */}
                    <button
                      type="button"
                      onClick={() => setIsCountryPickerOpen(!isCountryPickerOpen)}
                      className="flex-shrink-0 w-32 px-3 py-3 rounded-xl bg-[#F8F7FD] border border-purple-100 text-xs font-bold text-slate-800 flex items-center justify-between hover:bg-white hover:border-purple-300 transition-all cursor-pointer"
                      title="Select Country Code"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span className="text-base leading-none">{selectedCountry.flag}</span>
                        <span className="font-mono text-xs">{selectedCountry.code}</span>
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isCountryPickerOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Mobile Number Input */}
                    <div className="relative flex-1">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        placeholder={`e.g. ${selectedCountry.example}`}
                        value={contactNumber}
                        onChange={(e) => {
                          setContactNumber(e.target.value);
                          if (!phoneTouched) setPhoneTouched(true);
                        }}
                        onBlur={() => setPhoneTouched(true)}
                        className={`w-full pl-11 pr-10 py-3 rounded-xl bg-[#F8F7FD] border text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white transition-all ${
                          phoneTouched && contactNumber.trim()
                            ? phoneValidation.isValid
                              ? 'border-emerald-400 ring-2 ring-emerald-200'
                              : 'border-rose-400 ring-2 ring-rose-200'
                            : 'border-purple-100 focus:ring-2 focus:ring-[#7C3AED]'
                        }`}
                      />
                      {/* Live Phone Status Icon */}
                      {phoneTouched && contactNumber.trim() && (
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                          {phoneValidation.isValid ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-rose-500" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Real-time Phone Validation Feedback */}
                  <div className="mt-1 min-h-[16px]">
                    {phoneTouched && contactNumber.trim() ? (
                      phoneValidation.isValid ? (
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                          <span>Valid {selectedCountry.name} mobile number ✓</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600">
                          <AlertCircle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                          <span>{phoneValidation.message}</span>
                        </div>
                      )
                    ) : (
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                        <Globe className="w-3 h-3 text-slate-400" />
                        <span>Format: {selectedCountry.example}</span>
                      </div>
                    )}
                  </div>

                  {/* Searchable Country Picker Dropdown Menu */}
                  {isCountryPickerOpen && (
                    <div className="absolute left-0 top-full mt-2 w-full sm:w-80 bg-white rounded-2xl shadow-2xl border border-purple-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                      
                      {/* Search Bar */}
                      <div className="relative mb-2">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search country (+1, India...)"
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          autoFocus
                          className="w-full pl-8 pr-7 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:bg-white"
                        />
                        {countrySearch && (
                          <button
                            type="button"
                            onClick={() => setCountrySearch('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Countries Scroll List */}
                      <div className="max-h-56 overflow-y-auto space-y-0.5 pr-1 divide-y divide-slate-50">
                        {filteredCountries.length > 0 ? (
                          filteredCountries.map((country) => {
                            const isSelected = selectedCountry.iso === country.iso && selectedCountry.code === country.code;
                            return (
                              <button
                                key={`${country.iso}-${country.code}-${country.name}`}
                                type="button"
                                onClick={() => {
                                  setSelectedCountry(country);
                                  setIsCountryPickerOpen(false);
                                  setCountrySearch('');
                                }}
                                className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center justify-between text-xs transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-purple-100 text-[#6D28D9] font-black'
                                    : 'hover:bg-slate-50 text-slate-700 font-medium'
                                }`}
                              >
                                <span className="flex items-center gap-2 truncate">
                                  <span className="text-base">{country.flag}</span>
                                  <span className="truncate">{country.name}</span>
                                </span>
                                <span className="font-mono text-[11px] font-bold text-slate-500 ml-2">
                                  {country.code}
                                </span>
                              </button>
                            );
                          })
                        ) : (
                          <div className="py-4 text-center text-xs text-slate-400 font-medium">
                            No country found
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                </div>

                {/* Primary CTA Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 py-3.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#6D28D9] to-[#8B5CF6] text-white font-black text-xs sm:text-sm tracking-wide shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 transition-all hover:opacity-95 active:scale-[0.98] cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <>
                      <span>SEND ME THE MASTER GUIDE FREE</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Guarantee Footnote */}
                <div className="flex items-center justify-center gap-2 pt-1 text-[10px] text-slate-400 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>100% Free Forever • Instant Email Delivery</span>
                </div>

              </form>
            ) : (
              /* Success / Delivery Confirmation State */
              <div className="text-center py-4 space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-6 h-6" />
                </div>

                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500 text-white inline-block mb-1">
                    Details Received
                  </span>
                  <h3 className="text-lg font-black text-slate-900">
                    Welcome to Kai Mastery, {name}!
                  </h3>
                </div>

                {/* Exact Required Message */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 border border-purple-200/90 text-center shadow-sm">
                  <p className="text-xs sm:text-sm font-extrabold text-[#6D28D9] leading-snug">
                    Full guide will be sent to you via email soon.
                  </p>
                  <p className="text-[11px] font-bold text-slate-600 mt-1">
                    Catch our upcoming updates below:
                  </p>
                </div>

                {/* Direct Social Links */}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  
                  {/* YouTube Link */}
                  <a
                    href="https://www.youtube.com/@kai_mastery"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-[#CC0000] text-white flex flex-col items-center justify-center text-center shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    <svg className="w-5 h-5 fill-white mb-1" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                    <span className="text-[11px] font-black">YouTube Channel ▶</span>
                  </a>

                  {/* Instagram Link */}
                  <a
                    href="https://www.instagram.com/kaimastery"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-gradient-to-tr from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white flex flex-col items-center justify-center text-center shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    <svg className="w-5 h-5 fill-white mb-1" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                    <span className="text-[11px] font-black">Instagram Page 📷</span>
                  </a>

                </div>

                {/* Stored confirmation */}
                <div className="pt-2 text-[10px] text-emerald-700 font-bold flex items-center justify-center gap-1">
                  <span>✓ Contact details securely saved to leads.csv</span>
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Visual Codex Card */}
          <div className="md:col-span-5 space-y-4">
            
            {/* Visual Master Codex Card */}
            <div className="rounded-[2rem] bg-gradient-to-br from-[#111827] via-[#1E1B4B] to-[#111827] p-5 text-white shadow-xl relative overflow-hidden border border-purple-900/40">
              
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  Calisthenics Codex
                </span>
                <span className="text-[10px] font-black text-amber-400">
                  100% Free Guide
                </span>
              </div>

              {/* Big Kai Pose Visual */}
              <div className="my-3 rounded-2xl bg-white/5 border border-white/10 p-3 flex flex-col items-center justify-center relative">
                <img
                  src="/poses/elbow_lever.png"
                  alt="Kai Elbow Lever"
                  className="h-36 sm:h-40 object-contain drop-shadow-[0_12px_24px_rgba(124,58,237,0.5)]"
                />
                <span className="mt-2 text-[11px] font-black text-purple-200 tracking-wide">
                  Master the Elbow Lever Balance
                </span>
              </div>

              {/* Visual Skill Pills Grid */}
              <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-xs font-bold text-slate-200">Zero Wrist Pain</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-purple-400" />
                  <span className="text-xs font-bold text-slate-200">Strict Muscle-Up</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-pink-400" />
                  <span className="text-xs font-bold text-slate-200">Handstand Balance</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400" />
                  <span className="text-xs font-bold text-slate-200">Full Planche Hold</span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* The 10-Level Gated Skill Ladder with ALL KAI POSES (100% Responsive: Mobile, iPad & Laptops) */}
      <section className="bg-white py-12 px-4 border-t border-purple-100">
        <div className="max-w-6xl mx-auto">
          
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED] block mb-1">
              Scientific Progression Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              The 10-Level Gated Skill Ladder
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
              Every skill requires mastering the foundation first. Zero guesswork, zero injuries.
            </p>
          </div>

          {/* 10-Skill Grid: 2 cols on mobile, 3 on sm, 4 on md (iPad), 5 on lg/laptop */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {TEN_SKILLS.map((skill) => (
              <div
                key={skill.level}
                className="p-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100/90 flex flex-col items-center text-center justify-between hover:border-purple-300 hover:shadow-xl hover:shadow-purple-500/10 hover:bg-white transition-all group"
              >
                {/* Level Badge Header */}
                <div className="w-full flex items-center justify-between mb-1">
                  <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-white ${skill.badgeBg} shadow-sm`}>
                    {skill.badge}
                  </span>
                  <span className="text-[9px] font-extrabold text-slate-400">
                    Lvl {skill.level}
                  </span>
                </div>

                {/* Kai Pose Image - High Impact Visual */}
                <div className="w-full h-24 sm:h-28 md:h-32 flex items-center justify-center my-2 p-1 relative">
                  <div className="absolute inset-2 bg-purple-200/20 rounded-full blur-xl group-hover:bg-purple-300/30 transition-all pointer-events-none" />
                  <img
                    src={skill.img}
                    alt={`Kai Sensei ${skill.name}`}
                    className="max-h-full max-w-full object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-300 relative z-10"
                    loading="lazy"
                  />
                </div>

                {/* Skill Name & Gated Check */}
                <div className="w-full pt-2 border-t border-slate-100">
                  <h4 className="text-xs sm:text-sm font-black text-slate-900 leading-tight group-hover:text-[#7C3AED] transition-colors line-clamp-1">
                    {skill.name}
                  </h4>
                  <div className="mt-1 text-[10px] text-slate-400 font-bold flex items-center justify-center gap-1 group-hover:text-[#7C3AED] transition-colors">
                    <span>Gated Check</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#111827] text-white py-6 px-4 border-t border-purple-900/50">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#6D28D9] to-[#8B5CF6] flex items-center justify-center font-black text-white text-xs">
              K
            </div>
            <span className="font-extrabold tracking-tight">KAI MASTERY</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400 font-semibold">
            <a
              href="https://www.youtube.com/@kai_mastery"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-red-400 flex items-center gap-1 transition-colors"
            >
              <span>YouTube</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span>&bull;</span>
            <a
              href="https://www.instagram.com/kaimastery"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-pink-400 flex items-center gap-1 transition-colors"
            >
              <span>Instagram</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <span className="text-[10px] text-slate-500 font-medium">
            &copy; {new Date().getFullYear()} Kai Mastery. All rights reserved.
          </span>
        </div>
      </footer>

    </div>
  );
};

export default MasterGuideLandingPage;
