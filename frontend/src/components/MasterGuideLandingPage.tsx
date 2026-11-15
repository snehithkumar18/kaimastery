import React, { useState } from 'react';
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
  ExternalLink
} from 'lucide-react';
import { captureLeadApi } from '../api';
import { audioEngine } from '../lib/audioEngine';

interface MasterGuideLandingPageProps {
  onGoToApp?: () => void;
  onGoToLogin?: () => void;
}

const COUNTRY_CODES = [
  { code: '+1', country: 'United States / Canada', flag: '🇺🇸' },
  { code: '+91', country: 'India', flag: '🇮🇳' },
  { code: '+44', country: 'United Kingdom', flag: '🇬🇧' },
  { code: '+61', country: 'Australia', flag: '🇦🇺' },
  { code: '+971', country: 'United Arab Emirates', flag: '🇦🇪' },
  { code: '+49', country: 'Germany', flag: '🇩🇪' },
  { code: '+33', country: 'France', flag: '🇫🇷' },
  { code: '+81', country: 'Japan', flag: '🇯🇵' },
  { code: '+55', country: 'Brazil', flag: '🇧🇷' },
  { code: '+65', country: 'Singapore', flag: '🇸🇬' },
  { code: '+34', country: 'Spain', flag: '🇪🇸' },
  { code: '+39', country: 'Italy', flag: '🇮🇹' },
  { code: '+7', country: 'Russia / Kazakhstan', flag: '🇷🇺' },
  { code: '+27', country: 'South Africa', flag: '🇿🇦' },
  { code: '+234', country: 'Nigeria', flag: '🇳🇬' },
  { code: '+62', country: 'Indonesia', flag: '🇮🇩' },
  { code: '+63', country: 'Philippines', flag: '🇵🇭' },
  { code: '+92', country: 'Pakistan', flag: '🇵🇰' },
  { code: '+880', country: 'Bangladesh', flag: '🇧🇩' },
  { code: '+52', country: 'Mexico', flag: '🇲🇽' },
  { code: '+41', country: 'Switzerland', flag: '🇨🇭' },
  { code: '+31', country: 'Netherlands', flag: '🇳🇱' },
  { code: '+46', country: 'Sweden', flag: '🇸🇪' },
  { code: '+47', country: 'Norway', flag: '🇳🇴' },
  { code: '+64', country: 'New Zealand', flag: '🇳🇿' },
  { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦' }
];

export const MasterGuideLandingPage: React.FC<MasterGuideLandingPageProps> = ({
  onGoToApp,
  onGoToLogin
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [contactNumber, setContactNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage('Please enter your full name');
      return;
    }
    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      setErrorMessage('Please enter a valid email address');
      return;
    }
    if (!contactNumber.trim() || contactNumber.length < 6) {
      setErrorMessage('Please enter a valid phone number');
      return;
    }

    setIsSubmitting(true);

    try {
      await captureLeadApi({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        countryCode,
        contactNumber: contactNumber.trim(),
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

  const selectedCountry = COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];

  return (
    <div className="min-h-screen bg-[#F4F3F9] text-slate-900 font-sans selection:bg-purple-200 selection:text-purple-900 overflow-x-hidden">
      
      {/* Top Floating Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-purple-100/80 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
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

          <div className="flex items-center gap-2.5">
            {onGoToLogin && (
              <button
                onClick={onGoToLogin}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-full hover:bg-slate-100 transition-all cursor-pointer"
              >
                Sign In
              </button>
            )}
            {onGoToApp && (
              <button
                onClick={onGoToApp}
                className="text-xs font-black bg-[#111827] text-white px-3.5 py-1.5 rounded-full shadow-md hover:bg-black transition-all cursor-pointer flex items-center gap-1"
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
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.1] max-w-3xl">
          THE BEST SKILL-BASED WORKOUT IN THE WORLD.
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
                  <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                    {errorMessage}
                  </div>
                )}

                {/* Field 1: Full Name */}
                <div>
                  <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                    Your Full Name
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
                    <label className="text-xs font-extrabold text-slate-700 block">
                      Email Address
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

                {/* Field 3: Country Code & Contact Number */}
                <div>
                  <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                    Country Code & WhatsApp / Phone Number
                  </label>
                  <div className="flex gap-2">
                    
                    {/* Country Code Selector */}
                    <div className="relative w-36 flex-shrink-0">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="w-full appearance-none pl-3 pr-8 py-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:bg-white transition-all cursor-pointer"
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.flag} {c.code}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>

                    {/* Phone Number Input */}
                    <div className="relative flex-1">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        placeholder="Mobile Number"
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:bg-white transition-all"
                      />
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1">
                    Selected: {selectedCountry.flag} {selectedCountry.country} ({countryCode})
                  </span>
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

                {/* The Required Message */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 border border-purple-200/90 text-center shadow-sm">
                  <p className="text-sm font-extrabold text-[#6D28D9] leading-snug">
                    Full guide will be sent to you via email soon.
                  </p>
                  <p className="text-xs font-bold text-slate-600 mt-1">
                    Catch our upcoming updates below:
                  </p>
                </div>

                {/* Social Channel Links Below Message */}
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
                    <span className="font-bold text-slate-800">{countryCode} {contactNumber}</span>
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
                  <span><strong>The 10-Skill Progression Ladder:</strong> Push-ups $\to$ Squats $\to$ Pull-ups $\to$ Dips $\to$ Elbow Lever $\to$ L-Sit $\to$ Handstand $\to$ Muscle-Up $\to$ Front Lever $\to$ Planche.</span>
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
              { lvl: 1, name: 'Push-Up', img: '/poses/push_up.png', desc: '15 Clean Reps' },
              { lvl: 2, name: 'Deep Squat', img: '/poses/squat.png', desc: '20 Deep Reps' },
              { lvl: 3, name: 'Strict Pull-Up', img: '/poses/pull_up.png', desc: '3 Dead-Hang Reps' },
              { lvl: 4, name: 'Parallel Dips', img: '/poses/dips.png', desc: '8 Clean Dips' },
              { lvl: 5, name: 'Elbow Lever', img: '/poses/elbow_lever.png', desc: '5s Horizontal Hold' },
              { lvl: 6, name: 'L-Sit', img: '/poses/l_sit.png', desc: '10s Full Compression' },
              { lvl: 7, name: 'Handstand', img: '/poses/handstand.png', desc: '15s Freestanding' },
              { lvl: 8, name: 'Muscle-Up', img: '/poses/muscle_up.png', desc: '1 Clean Rep' },
              { lvl: 9, name: 'Front Lever', img: '/poses/front_lever.png', desc: '5s Static Hold' },
              { lvl: 10, name: 'Full Planche', img: '/poses/planche.png', desc: '3s Apex Mastery' },
            ].map((skill) => (
              <div
                key={skill.lvl}
                className="p-3.5 rounded-2xl bg-[#F8F7FD] border border-purple-100 flex flex-col items-center text-center hover:scale-105 transition-all"
              >
                <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900 text-white mb-1.5">
                  Lvl {skill.lvl}
                </span>
                <img
                  src={skill.img}
                  alt={skill.name}
                  className="h-16 w-16 object-contain my-1"
                />
                <h4 className="text-xs font-black text-slate-900 mt-1">{skill.name}</h4>
                <span className="text-[10px] text-purple-600 font-bold">{skill.desc}</span>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Why This is The Best Skill Based Workout in the World */}
      <section className="py-12 px-4 max-w-5xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-8">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED] block mb-1">
            Why It Works
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Built on Pure Calisthenics Science
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-purple-50 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-[#7C3AED] flex items-center justify-center font-bold">
              🛡️
            </div>
            <h3 className="text-sm font-black text-slate-900">Phase 1: Foundation First</h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Never attempt advanced levers without wrist, elbow, and scapular tendon conditioning. We build your armor first.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-purple-50 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              🔒
            </div>
            <h3 className="text-sm font-black text-slate-900">Deterministic Skill Gating</h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Higher skills remain locked until you pass strict mastery verification. Zero ego-lifting, pure neurological progression.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-purple-50 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              📈
            </div>
            <h3 className="text-sm font-black text-slate-900">Progressive Overload</h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Volume and intensity calculated automatically. Adds working reps precisely when your body is primed for hypertrophy.
            </p>
          </div>
        </div>

        {/* Bottom CTA Banner */}
        <div className="mt-10 rounded-[2.5rem] bg-gradient-to-r from-[#7C3AED] via-[#6D28D9] to-[#8B5CF6] p-8 text-white text-center shadow-xl shadow-purple-600/25">
          <h3 className="text-2xl font-black tracking-tight">
            Ready to claim the Master Skill-Based Guide?
          </h3>
          <p className="text-xs text-purple-100 mt-1 max-w-md mx-auto font-medium">
            Join thousands of calisthenics athletes leveling up daily. Enter your contact details above and receive the guide straight to your email.
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-4 px-6 py-3.5 rounded-full bg-white text-slate-900 font-black text-xs shadow-lg hover:bg-purple-50 transition-all cursor-pointer"
          >
            Claim Free Guide Above ↑
          </button>
        </div>

      </section>

      {/* Footer */}
      <footer className="py-6 px-4 border-t border-purple-100 text-center text-xs text-slate-400 font-medium">
        <p>© 2026 KAI MASTERY • The World's Premier Skill-Based Calisthenics System.</p>
        <p className="text-[10px] text-slate-400 mt-1">All rights reserved. Delivered directly to your email.</p>
      </footer>

    </div>
  );
};
