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
  Dumbbell,
  Star,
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

// Red dot component for required fields
const RequiredIndicator: React.FC = () => (
  <span className="inline-flex items-center gap-1 ml-1" title="Required field">
    <span className="w-2 h-2 rounded-full bg-rose-500 inline-block shadow-sm shadow-rose-500/50" />
    <span className="text-rose-500 font-black text-xs">*</span>
  </span>
);

export const MasterGuideLandingPage: React.FC<MasterGuideLandingPageProps> = ({
  onGoToApp
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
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

  // Real-time phone validation
  const phoneValidation = useMemo(() => {
    return validatePhoneNumber(contactNumber, selectedCountry);
  }, [contactNumber, selectedCountry]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setPhoneTouched(true);

    if (!name.trim()) {
      setErrorMessage('Please enter your full name');
      return;
    }
    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      setErrorMessage('Please enter a valid email address');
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
        email: email.trim().toLowerCase(),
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
      
      {/* Top Floating Header - Note: Sign In button intentionally removed as requested */}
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
              100% Free Guide Available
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
      <section className="relative px-4 pt-8 pb-12 sm:pt-14 sm:pb-16 max-w-5xl mx-auto flex flex-col items-center text-center">
        
        {/* Glow backdrop circles */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-40 left-1/3 w-64 h-64 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none -z-10" />

        {/* Instagram Athlete Exclusive Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-purple-100 to-indigo-100 border border-purple-200/80 mb-4 shadow-sm animate-pulse">
          <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
          <span className="text-[11px] font-black uppercase tracking-wider text-[#6D28D9]">
            Instagram Athlete Exclusive • Free Access
          </span>
        </div>

        {/* Main Punchy Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.1] max-w-4xl">
          THE BEST SKILL BASED CALISTHENICS WORKOUT GUIDE IN THE WORLD.
        </h1>

        <p className="mt-4 text-sm sm:text-base md:text-lg text-slate-600 font-medium max-w-2xl leading-relaxed">
          The <span className="font-extrabold text-[#7C3AED]">Master Skill-Based Guide</span> will be delivered directly to your email. Transform step-by-step from beginner push-ups to the elbow lever, muscle-up, and full planche.
        </p>

        {/* Live Delivery Counter Pill */}
        <div className="mt-4 flex items-center gap-2 text-xs font-bold text-slate-500">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <span>24,812 Guides Delivered Worldwide • 100% Free</span>
        </div>

        {/* Dual Column Layout: Form + Kai Hero Visual */}
        <div className="mt-8 sm:mt-12 w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-start text-left">
          
          {/* Left Column: High-Converting Lead Form */}
          <div className="md:col-span-7 bg-white rounded-[2.5rem] p-6 sm:p-8 shadow-[0_25px_60px_-15px_rgba(109,40,217,0.15)] border border-purple-100 relative">
            
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                  Instant Email Delivery
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-0.5">
                  Get The Master Guide
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                FREE ($0)
              </span>
            </div>

            {!isSubmitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Error Banner */}
                {errorMessage && (
                  <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Field 1: Full Name */}
                <div>
                  <label className="text-xs font-extrabold text-slate-700 flex items-center mb-1.5">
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
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Field 2: Email Address */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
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
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:bg-white transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">
                    The complete Master PDF, routine schedules & form cues will arrive here.
                  </p>
                </div>

                {/* Field 3: Country Code & Mobile Number */}
                <div ref={pickerRef} className="relative">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-extrabold text-slate-700 flex items-center">
                      <span>Country Code & Mobile Number</span>
                      <RequiredIndicator />
                    </label>
                    <span className="text-[10px] font-semibold text-slate-400">
                      Format verified in real time
                    </span>
                  </div>

                  <div className="flex gap-2">
                    
                    {/* Country Selector Button */}
                    <button
                      type="button"
                      onClick={() => setIsCountryPickerOpen(!isCountryPickerOpen)}
                      className="flex-shrink-0 w-36 px-3 py-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100 text-xs font-bold text-slate-800 flex items-center justify-between hover:bg-white hover:border-purple-300 transition-all cursor-pointer"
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
                        className={`w-full pl-11 pr-10 py-3.5 rounded-2xl bg-[#F8F7FD] border text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white transition-all ${
                          phoneTouched && contactNumber.trim()
                            ? phoneValidation.isValid
                              ? 'border-emerald-400 ring-2 ring-emerald-200'
                              : 'border-rose-400 ring-2 ring-rose-200'
                            : 'border-purple-100 focus:ring-2 focus:ring-[#7C3AED]'
                        }`}
                      />
                      {/* Status Icon inside input */}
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

                  {/* Real-time Phone Validation Feedback Message */}
                  <div className="mt-1.5 min-h-[18px]">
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
                        <span>
                          {selectedCountry.flag} {selectedCountry.name} format: <strong>{selectedCountry.example}</strong> ({selectedCountry.digits ? `${selectedCountry.digits} digits` : '7-15 digits'})
                        </span>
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
                          placeholder="Search country or code (+1, India...)"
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
                            No country found for "{countrySearch}"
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
                  className="w-full mt-2 py-4 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#6D28D9] to-[#8B5CF6] text-white font-black text-sm tracking-wide shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 transition-all hover:opacity-95 active:scale-[0.98] cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <>
                      <span>SEND ME THE MASTER GUIDE FREE</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Guarantee & Privacy Footnote */}
                <div className="flex items-center justify-center gap-4 pt-2 text-[10px] text-slate-400 font-semibold">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Zero Spam Guarantee
                  </span>
                  <span>•</span>
                  <span>100% Free Forever</span>
                  <span>•</span>
                  <span>Instant Delivery</span>
                </div>

              </form>
            ) : (
              /* Success / Delivery Confirmation State */
              <div className="text-center py-4 space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-7 h-7" />
                </div>

                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500 text-white inline-block mb-1">
                    Details Received & Saved to CSV
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-1">
                    Welcome to Kai Mastery, {name}!
                  </h3>
                </div>

                {/* The Required Exact Message */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 border border-purple-200/90 text-center shadow-sm">
                  <p className="text-sm font-extrabold text-[#6D28D9] leading-snug">
                    Full guide will be sent to you via email soon.
                  </p>
                  <p className="text-xs font-bold text-slate-600 mt-1">
                    Catch our upcoming updates below:
                  </p>
                </div>

                {/* Direct YouTube Channel & Instagram Page Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  
                  {/* YouTube Channel Button */}
                  <a
                    href="https://www.youtube.com/@kaimastery"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-2xl bg-gradient-to-br from-red-600 to-red-700 text-white flex flex-col justify-between shadow-lg shadow-red-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                        <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                        </svg>
                      </div>
                      <ExternalLink className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
                    </div>
                    <div className="text-left">
                      <span className="text-xs font-black block tracking-tight">YouTube Channel</span>
                      <span className="text-[10px] text-white/80 block mt-0.5">Subscribe for Slow-Mo Biomechanics Cues & New Shorts</span>
                    </div>
                    <div className="mt-3 py-1.5 px-3 rounded-full bg-white text-red-600 text-[11px] font-black text-center shadow-sm">
                      Subscribe on YouTube ▶
                    </div>
                  </a>

                  {/* Instagram Page Button */}
                  <a
                    href="https://www.instagram.com/kaimastery"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-2xl bg-gradient-to-tr from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white flex flex-col justify-between shadow-lg shadow-pink-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                        <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                        </svg>
                      </div>
                      <ExternalLink className="w-4 h-4 text-white/70 group-hover:text-white transition-colors" />
                    </div>
                    <div className="text-left">
                      <span className="text-xs font-black block tracking-tight">Instagram Page</span>
                      <span className="text-[10px] text-white/80 block mt-0.5">Follow for Daily Calisthenics Reels, Form Cues & Updates</span>
                    </div>
                    <div className="mt-3 py-1.5 px-3 rounded-full bg-white text-slate-900 text-[11px] font-black text-center shadow-sm">
                      Follow @kaimastery 📷
                    </div>
                  </a>

                </div>

                {/* Confirmation Details Card */}
                <div className="p-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100 text-left space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Athlete:</span>
                    <span className="font-bold text-slate-800">{name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Delivery Email:</span>
                    <span className="font-bold text-[#7C3AED]">{email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Contact Number:</span>
                    <span className="font-bold text-slate-800">{selectedCountry.code} {contactNumber}</span>
                  </div>
                  <div className="pt-1.5 border-t border-purple-100/60 flex items-center justify-between text-[10px] text-emerald-700 font-bold">
                    <span>✓ Stored to local project CSV file</span>
                    <span className="font-mono text-slate-400">leads.csv</span>
                  </div>
                </div>

                {onGoToApp && (
                  <div className="pt-1">
                    <button
                      onClick={onGoToApp}
                      className="w-full py-3.5 rounded-full bg-[#111827] text-white font-extrabold text-xs shadow-xl flex items-center justify-center gap-2 hover:bg-black transition-all cursor-pointer"
                    >
                      <Dumbbell className="w-4 h-4 text-emerald-400" />
                      <span>Take Live Calisthenics Diagnostic Test Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Right Column: Kai Visual Preview & Master Guide Feature Cards */}
          <div className="md:col-span-5 space-y-4">
            
            {/* Visual Guide Card with Kai Pose */}
            <div className="rounded-[2.5rem] bg-gradient-to-br from-[#111827] via-[#1E1B4B] to-[#111827] p-6 text-white shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  10-Level Calisthenics Codex
                </span>
                <span className="flex items-center text-amber-400 text-xs font-bold gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  5.0 Rated
                </span>
              </div>

              <h4 className="text-lg font-black tracking-tight">
                What's Inside The Master Guide:
              </h4>

              {/* Kai Character Cutout */}
              <div className="my-3 rounded-2xl bg-white/5 border border-white/10 p-2 flex items-center justify-center">
                <img
                  src="/poses/elbow_lever.png"
                  alt="Kai Sensei Elbow Lever"
                  className="h-32 object-contain drop-shadow-[0_10px_20px_rgba(124,58,237,0.4)]"
                />
              </div>

              <ul className="space-y-2 text-xs text-purple-100/90 font-medium">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span><strong>Phase 1 Foundation Protocols:</strong> Specific tendon & joint conditioning so you never get wrist or elbow pain.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span><strong>The 10-Skill Progression Ladder:</strong> Push-ups &rarr; Squats &rarr; Pull-ups &rarr; Dips &rarr; Elbow Lever &rarr; L-Sit &rarr; Handstand &rarr; Muscle-Up &rarr; Front Lever &rarr; Planche.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span><strong>0.5x Slow-Motion Biomechanics Cues:</strong> Exact hand angles, scapular protraction, and pelvic tilts.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span><strong>Deterministic Gating System:</strong> Clear exit criteria before attempting the next skill.</span>
                </li>
              </ul>
            </div>

            {/* Testimonial Quote */}
            <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm">
              <div className="flex items-center gap-1 text-amber-400 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-700 italic font-medium leading-relaxed">
                "I was stuck on 2 messy pull-ups for a whole year. Following Kai's foundation tendon protocols, I unlocked a 10s Elbow Lever and strict Muscle-Ups without any elbow flare."
              </p>
              <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-slate-500">
                <span className="text-slate-900 font-extrabold">— Marcus T., Calisthenics Athlete</span>
                <span className="text-[#7C3AED]">Verified Guide Reader</span>
              </div>
            </div>

          </div>

        </div>

      </section>

      {/* The 10-Skill Ladder Interactive Preview Section */}
      <section className="bg-white py-12 px-4 border-t border-purple-100">
        <div className="max-w-5xl mx-auto">
          
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED] block mb-1">
              Scientific Progression Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              The 10-Level Gated Skill Ladder
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              Every skill requires mastering the foundation first. Zero guesswork, zero injuries.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { level: 1, name: 'Push-up Foundation', badge: 'Level 1', color: 'from-blue-500 to-indigo-600' },
              { level: 2, name: 'Calisthenics Squat', badge: 'Level 2', color: 'from-blue-500 to-indigo-600' },
              { level: 3, name: 'Strict Pull-up', badge: 'Level 3', color: 'from-indigo-500 to-purple-600' },
              { level: 4, name: 'Parallel Bar Dip', badge: 'Level 4', color: 'from-indigo-500 to-purple-600' },
              { level: 5, name: 'Elbow Lever Balance', badge: 'Level 5', color: 'from-purple-500 to-pink-600' },
              { level: 6, name: 'Strict L-Sit Hold', badge: 'Level 6', color: 'from-purple-500 to-pink-600' },
              { level: 7, name: 'Wall Handstand', badge: 'Level 7', color: 'from-pink-500 to-rose-600' },
              { level: 8, name: 'Bar Muscle-Up', badge: 'Level 8', color: 'from-rose-500 to-amber-600' },
              { level: 9, name: 'Front Lever Static', badge: 'Level 9', color: 'from-amber-500 to-orange-600' },
              { level: 10, name: 'Full Planche', badge: 'God Tier', color: 'from-purple-600 via-pink-600 to-amber-500' }
            ].map((skill) => (
              <div
                key={skill.level}
                className="p-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100 flex flex-col justify-between hover:border-purple-300 transition-all group"
              >
                <div>
                  <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-gradient-to-r ${skill.color} text-white inline-block mb-1.5`}>
                    {skill.badge}
                  </span>
                  <h5 className="text-xs font-black text-slate-800 leading-snug group-hover:text-[#7C3AED] transition-colors">
                    {skill.name}
                  </h5>
                </div>
                <div className="mt-2 text-[10px] text-slate-400 font-bold flex items-center gap-1">
                  <span>Gated Check</span>
                  <ArrowRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Social Community Bar at Bottom */}
      <footer className="bg-[#111827] text-white py-8 px-4 border-t border-purple-900/50">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#6D28D9] to-[#8B5CF6] flex items-center justify-center font-black text-white text-xs">
              K
            </div>
            <span className="font-extrabold text-xs tracking-tight">KAI MASTERY &bull; Calisthenics Academy</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
            <a
              href="https://www.youtube.com/@kaimastery"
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
