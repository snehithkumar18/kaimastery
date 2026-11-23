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
  Globe,
  Play,
  Volume2,
  Activity,
  Zap,
  Eye,
  Lock
} from 'lucide-react';
import { captureLeadApi } from '../api';
import { audioEngine } from '../lib/audioEngine';
import { ALL_COUNTRIES, validatePhoneNumber } from '../content/countryData';
import type { CountryInfo } from '../content/countryData';
import { BiomechanicsVideoPlayer } from './kai/BiomechanicsVideoPlayer';
import { HunterProPassModal } from './kai/HunterProPassModal';

interface MasterGuideLandingPageProps {
  onGoToApp?: () => void;
  onGoToLogin?: () => void;
}

// Clean small red asterisk for required fields
const RequiredIndicator: React.FC = () => (
  <span className="text-rose-500 font-bold ml-1 text-sm leading-none" title="Required">*</span>
);

// Comprehensive Email Verification Engine (RFC 5322 compliant)
export function validateEmailAddress(rawEmail: string): {
  isValid: boolean;
  message: string;
  cleaned: string;
} {
  const trimmed = rawEmail.trim().toLowerCase();
  if (!trimmed) {
    return { isValid: false, message: 'Email address is required', cleaned: '' };
  }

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

export interface SkillItem {
  level: number;
  name: string;
  badge: string;
  badgeBg: string;
  img: string;
  cue: string;
  animClass: string;
  tempo: string;
  primaryMuscles: string[];
  angleCue: string;
  voiceCue: string;
}

// The Complete 17 Gated Skills with all Kai Poses, Biomechanics, and Dynamic Movement Keyframes
const TEN_SKILLS: SkillItem[] = [
  {
    level: 1,
    name: 'Push-up Foundation',
    badge: 'LEVEL 1',
    badgeBg: 'bg-emerald-600',
    img: '/poses/kai_pushup_loop.gif',
    cue: 'Core Tendon Prep',
    animClass: '',
    tempo: '3-1-1 Tempo',
    primaryMuscles: ['Chest (Pectorals)', 'Triceps Brachii', 'Core Plank'],
    angleCue: '45° Elbow Flare • 180° Straight Spine',
    voiceCue: 'Lock your core solid like an iron plank. Lower under control for 3 seconds, keep elbows tucked at 45 degrees, and drive through the palms.'
  },
  {
    level: 2,
    name: 'Inverted Australian Row',
    badge: 'LEVEL 2',
    badgeBg: 'bg-emerald-600',
    img: '/poses/inverted_row.png',
    cue: 'Scapular Control & Joint Armor',
    animClass: '',
    tempo: '2-1-2 Tempo',
    primaryMuscles: ['Rhomboids', 'Mid Traps', 'Rear Delts', 'Biceps'],
    angleCue: '45° Body Angle • Full Scapular Retraction',
    voiceCue: 'Squeeze your shoulder blades together at the top of every rep. Keep your hips locked in a straight line from heels to ears.'
  },
  {
    level: 3,
    name: 'Strict Pull-up & Dips',
    badge: 'LEVEL 3',
    badgeBg: 'bg-blue-600',
    img: '/poses/pull_up.png',
    cue: 'Vertical Pull & Dip Pillars',
    animClass: 'animate-exercise-pullup',
    tempo: '3-1-1 Tempo',
    primaryMuscles: ['Latissimus Dorsi', 'Biceps', 'Triceps', 'Forearms'],
    angleCue: 'Full Dead Hang to Chin Over Bar',
    voiceCue: 'Depress your shoulder blades first. Drive elbows down to your pockets until your chin clears the bar cleanly without kicking.'
  },
  {
    level: 4,
    name: 'Crow Pose & Leverage',
    badge: 'LEVEL 4',
    badgeBg: 'bg-blue-600',
    img: '/poses/crow_pose.png',
    cue: 'Wrist Loading & Inversion',
    animClass: '',
    tempo: 'Isometric Hold',
    primaryMuscles: ['Wrist Flexors', 'Anterior Deltoids', 'Core Compression'],
    angleCue: 'Knees on Triceps • Forward Weight Shift',
    voiceCue: 'Spread fingers wide on the floor. Shift your center of gravity forward until toes float up naturally.'
  },
  {
    level: 5,
    name: 'The Elbow Lever',
    badge: 'LEVEL 5',
    badgeBg: 'bg-purple-600',
    img: '/poses/elbow_lever.png',
    cue: 'Horizontal Equilibrium',
    animClass: 'animate-exercise-elbowlever',
    tempo: 'Isometric Hold',
    primaryMuscles: ['Core & Abdominals', 'Lower Back', 'Forearm Flexors'],
    angleCue: '180° Horizontal Plane • Neutral Neck',
    voiceCue: 'Anchor elbows firmly into your anterior superior iliac crest. Shift weight forward slowly until legs lift off the ground effortlessly.'
  },
  {
    level: 6,
    name: 'Strict Floor L-Sit Hold',
    badge: 'LEVEL 6',
    badgeBg: 'bg-purple-600',
    img: '/poses/l_sit.png',
    cue: 'Scapular Depression & Compression',
    animClass: 'animate-exercise-lsit',
    tempo: 'Isometric Hold',
    primaryMuscles: ['Abdominals', 'Hip Flexors', 'Triceps', 'Serratus'],
    angleCue: '90° Hip Angle • Locked Knees & Toes',
    voiceCue: 'Depress your scapula with maximum force to elevate hips. Lock your knees completely straight and point toes forward.'
  },
  {
    level: 7,
    name: 'Full Back Lever',
    badge: 'LEVEL 7',
    badgeBg: 'bg-indigo-600',
    img: '/poses/back_lever.png',
    cue: 'Posterior Chain Levitation',
    animClass: '',
    tempo: 'Isometric Hold',
    primaryMuscles: ['Bicep Tendons', 'Lower Back', 'Glutes', 'Lats'],
    angleCue: '180° Reverse Horizontal Plane',
    voiceCue: 'Lock arms straight. Protracted scapula, squeezed glutes, maintain pure horizontal bodyline.'
  },
  {
    level: 8,
    name: 'Freestanding Handstand',
    badge: 'LEVEL 8',
    badgeBg: 'bg-indigo-600',
    img: '/poses/handstand.png',
    cue: 'Vertical Alignment & Bruce Lee Core',
    animClass: 'animate-exercise-handstand',
    tempo: 'Isometric Balance',
    primaryMuscles: ['Shoulders (Deltoids)', 'Trapezius', 'Core', 'Wrists'],
    angleCue: '180° Shoulder Lockout • Hollow Body',
    voiceCue: 'Push the floor away actively through your shoulders. Squeeze glutes and tuck your ribs to create one solid, straight stack.'
  },
  {
    level: 9,
    name: 'Strict Bar Muscle-Up',
    badge: 'LEVEL 9',
    badgeBg: 'bg-indigo-600',
    img: '/poses/muscle_up.png',
    cue: 'Explosive Pull-to-Dip & Straddle FL',
    animClass: 'animate-exercise-muscleup',
    tempo: 'Explosive Drive',
    primaryMuscles: ['Lats', 'Chest', 'Triceps', 'Explosive Fast-Twitch'],
    angleCue: 'Curved Pull Trajectory • Rapid Wrist Turn',
    voiceCue: 'Pull explosively towards your sternum, whip your chest over the bar in a micro-fraction of a second, and press out the dip.'
  },
  {
    level: 10,
    name: 'Freestanding HSPU & V-Sit',
    badge: 'LEVEL 10',
    badgeBg: 'bg-purple-700',
    img: '/poses/hspu.png',
    cue: 'Overhead Balance & Press',
    animClass: 'animate-exercise-handstand',
    tempo: 'Apex Static & Press',
    primaryMuscles: ['Anterior Deltoids', 'Triceps', 'Core V-Sit', 'Trapezius'],
    angleCue: 'Tripod Lowering • Vertical Lockout',
    voiceCue: 'Zero wall support. Lower under full control into tripod alignment, then press straight up through the palms.'
  },
  {
    level: 11,
    name: 'The Human Flag & Front Horizon',
    badge: 'LEVEL 11',
    badgeBg: 'bg-amber-600',
    img: '/poses/human_flag.png',
    cue: 'Front Horizon & Lateral Lever',
    animClass: '',
    tempo: 'Static Lockout',
    primaryMuscles: ['Latissimus Dorsi', 'Obliques', 'Serratus', 'Rear Delts'],
    angleCue: '180° Horizontal Straight Body • Perpendicular Flag',
    voiceCue: 'Bottom arm pushes like iron against pole, top arm pulls with maximum grip. Hold straight line.'
  },
  {
    level: 12,
    name: 'Straddle Planche & FL Rows',
    badge: 'LEVEL 12',
    badgeBg: 'bg-purple-700',
    img: '/poses/straddle_planche.png',
    cue: 'Horizontal Push & Dynamic Pull',
    animClass: 'animate-exercise-planche',
    tempo: 'Dynamic Static',
    primaryMuscles: ['Bicep Tendons', 'Anterior Deltoids', 'Lats', 'Serratus'],
    angleCue: 'Forward Lean • Wide Straddle Legs',
    voiceCue: 'Shoulders lean deep past wrists; floating straddle legs locked horizontally parallel to earth.'
  },
  {
    level: 13,
    name: 'The One-Arm Pull-Up',
    badge: 'LEVEL 13',
    badgeBg: 'bg-rose-600',
    img: '/poses/one_arm_pullup.png',
    cue: 'Unilateral Apex & Manna',
    animClass: 'animate-exercise-pullup',
    tempo: 'Strict Dead-Hang',
    primaryMuscles: ['Unilateral Lats', 'Biceps', 'Brachialis', 'Triceps'],
    angleCue: 'Single-Arm Chin Clear • Hips Over Hands',
    voiceCue: 'Zero swing. Engage unilateral scapula, drive elbow into ribs, and pull your entire bodyweight up with one arm.'
  },
  {
    level: 14,
    name: 'Full Planche & Hefesto',
    badge: 'LEVEL 14',
    badgeBg: 'bg-rose-700',
    img: '/poses/planche.png',
    cue: 'Closed Leg Levitation',
    animClass: 'animate-exercise-planche',
    tempo: 'Apex Static Hold',
    primaryMuscles: ['Anterior Deltoids', 'Distal Biceps', 'Pectorals', 'Core'],
    angleCue: 'Closed Straight Legs • Reverse Bicep Curl',
    voiceCue: 'Legs zipped together, straight arms locked, levitate parallel to earth. Pure calisthenics holy grail.'
  },
  {
    level: 15,
    name: 'Ring Iron Cross',
    badge: 'LEVEL 15',
    badgeBg: 'bg-slate-900',
    img: '/poses/iron_cross.png',
    cue: 'Crucifix Hold & Planche Dynamics',
    animClass: '',
    tempo: 'Olympic Rings',
    primaryMuscles: ['Pectorals (Sternal)', 'Lats', 'Bicep Tendons', 'Triceps'],
    angleCue: 'Crucifix Straight Arms • 90° T-Position',
    voiceCue: 'Arms spread wide into the crucifix on rings. Pure tendon tensile strength holding bodyweight in space.'
  },
  {
    level: 16,
    name: 'Two-Finger Push-Up & Maltese',
    badge: 'LEVEL 16',
    badgeBg: 'bg-red-800',
    img: '/poses/two_finger_pushup.png',
    cue: 'Bruce Lee Martial Armor',
    animClass: '',
    tempo: 'Martial Apex',
    primaryMuscles: ['Extreme Shoulder Torque', 'Fingertip Tendons', 'Forearms'],
    angleCue: 'Thumb & Index Fingertip Base • Ultra-Wide Maltese',
    voiceCue: 'Maximum mechanical lever arm. Push-ups executed purely on the thumb and index finger.'
  },
  {
    level: 17,
    name: 'Shadow Monarch (Two-Finger Stand)',
    badge: 'GOD TIER',
    badgeBg: 'bg-gradient-to-r from-purple-700 via-pink-600 to-amber-400',
    img: '/poses/two_finger_handstand.png',
    cue: 'Inverted Fingertip Levitation',
    animClass: '',
    tempo: 'Mythical Apex',
    primaryMuscles: ['Total Kinetic Chain', 'Bone Density', 'Tendon Tensile Mastery'],
    angleCue: 'Vertical Inverted Stack • Two-Finger Apex',
    voiceCue: 'The Shaolin Two-Finger Handstand. Fictional anime superhuman strength forged into reality.'
  }
];

export const MasterGuideLandingPage: React.FC<MasterGuideLandingPageProps> = ({ onGoToApp }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<CountryInfo>(ALL_COUNTRIES[0]); // Default: India (+91)
  const [contactNumber, setContactNumber] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [isCountryPickerOpen, setIsCountryPickerOpen] = useState(false);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active showcase exercise for the Hero right column spotlight
  const [spotlightIndex, setSpotlightIndex] = useState(4); // Default to Elbow Lever (Level 5)

  // Interactive Exercise Biomechanics Modal State
  const [activeModalSkill, setActiveModalSkill] = useState<SkillItem | null>(null);
  const [modalViewTab, setModalViewTab] = useState<'animation' | 'video'>('animation');
  const [isKaiSpeaking, setIsKaiSpeaking] = useState(false);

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

  const handlePlayVoice = (text: string) => {
    setIsKaiSpeaking(true);
    audioEngine.speakKai(text);
    setTimeout(() => setIsKaiSpeaking(false), 4500);
  };

  const scrollToForm = () => {
    setActiveModalSkill(null);
    const formElement = document.getElementById('lead-form-card');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
      const nameInput = document.getElementById('athlete-name-input');
      if (nameInput) (nameInput as HTMLInputElement).focus();
    }
  };

  const currentSpotlight = TEN_SKILLS[spotlightIndex] || TEN_SKILLS[4];

  return (
    <div className="min-h-screen w-full max-w-full bg-[#F4F3F9] text-slate-900 font-sans selection:bg-purple-200 selection:text-purple-900 overflow-x-hidden">
      
      {/* Top Header - Safe border & Mobile padding */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b-2 border-purple-100/90 px-3 sm:px-6 py-3 w-full">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-[#6D28D9] to-[#8B5CF6] p-0.5 shadow-md shadow-purple-500/20">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center font-black text-[#6D28D9] text-xs sm:text-sm">
                KAI
              </div>
            </div>
            <div>
              <span className="font-black text-slate-900 text-xs sm:text-sm tracking-tight block">KAI MASTERY</span>
              <span className="text-[8px] sm:text-[9px] text-[#7C3AED] font-extrabold uppercase tracking-wider block">Calisthenics System</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPaywallOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-400 text-slate-950 font-black text-[9px] sm:text-[10px] uppercase tracking-wider shadow-sm hover:brightness-105 active:scale-95 transition-all cursor-pointer animate-pulse"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Hunter Pro Pass</span>
            </button>
            <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[9px] sm:text-[10px] font-black text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Free Master Guide
            </span>
          </div>
        </div>
      </header>

      {/* Hero Section - Full width on mobile with clean margins and visible borders */}
      <section className="relative px-3 sm:px-6 pt-5 pb-8 sm:pt-10 sm:pb-14 max-w-5xl mx-auto flex flex-col items-center text-center w-full">
        
        {/* Glow backdrop circles */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-80 sm:w-96 h-80 sm:h-96 bg-purple-400/20 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-40 left-1/3 w-56 sm:w-64 h-56 sm:h-64 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none -z-10" />

        {/* Exclusive Athlete & Awakening Launch Banner */}
        <div
          onClick={() => setIsPaywallOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-purple-500/15 border border-amber-500/40 mb-3 shadow-sm cursor-pointer hover:scale-[1.02] transition-transform"
        >
          <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse" />
          <span className="text-[10px] sm:text-xs font-black text-slate-900 tracking-tight">
            🔥 Awakening Launch Offer: First 500 Hunters get 1 Full Year for ₹499 ($19.99 Intl) • <span className="text-[#6D28D9] underline">Claim Pass</span>
          </span>
        </div>

        {/* Main Punchy Headline */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.18] max-w-4xl px-1">
          THE BEST SKILL BASED CALISTHENICS WORKOUT GUIDE IN THE WORLD.
        </h1>

        <p className="mt-2 text-xs sm:text-sm text-slate-600 font-semibold max-w-xl px-2">
          Master the elbow lever, muscle-up, and full planche. Complete guide delivered directly to your email.
        </p>

        {/* Dual Column Layout: Form + Interactive Animated Showcase */}
        <div className="mt-6 sm:mt-8 w-full grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-start text-left">
          
          {/* Left Column: Form Card with Complete Visible Borders */}
          <div
            id="lead-form-card"
            className="md:col-span-7 bg-white rounded-2xl sm:rounded-[2rem] p-4 sm:p-7 shadow-lg shadow-purple-500/5 border-2 border-purple-200/90 relative w-full"
          >
            
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                  Instant Email Delivery
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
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
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2" />
                    <input
                      id="athlete-name-input"
                      type="text"
                      required
                      placeholder="e.g. Alex Mercer"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 sm:pl-11 pr-4 py-3 rounded-xl bg-[#F8F7FD] border-2 border-purple-100 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#7C3AED] focus:bg-white transition-all"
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
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2" />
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
                      className={`w-full pl-10 sm:pl-11 pr-10 py-3 rounded-xl bg-[#F8F7FD] border-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white transition-all ${
                        emailTouched && email.trim()
                          ? emailValidation.isValid
                            ? 'border-emerald-400 ring-2 ring-emerald-100'
                            : 'border-rose-400 ring-2 ring-rose-100'
                          : 'border-purple-100 focus:border-[#7C3AED]'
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
                    ) : null}
                  </div>
                </div>

                {/* Field 3: Country Code & Mobile Number (Responsive Mobile Layout) */}
                <div ref={pickerRef} className="relative">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-extrabold text-slate-700 flex items-center">
                      <span>Country Code & Mobile</span>
                      <RequiredIndicator />
                    </label>
                    <span className="text-[10px] font-semibold text-slate-400">
                      Format verified
                    </span>
                  </div>

                  <div className="flex gap-2 w-full">
                    
                    {/* Country Selector Button */}
                    <button
                      type="button"
                      onClick={() => setIsCountryPickerOpen(!isCountryPickerOpen)}
                      className="flex-shrink-0 w-28 sm:w-32 px-2.5 sm:px-3 py-3 rounded-xl bg-[#F8F7FD] border-2 border-purple-100 text-xs font-bold text-slate-800 flex items-center justify-between hover:bg-white hover:border-purple-300 transition-all cursor-pointer"
                      title="Select Country Code"
                    >
                      <span className="flex items-center gap-1 truncate">
                        <span className="text-base leading-none">{selectedCountry.flag}</span>
                        <span className="font-mono text-xs">{selectedCountry.code}</span>
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isCountryPickerOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Mobile Number Input with min-w-0 for mobile wrap safety */}
                    <div className="relative flex-1 min-w-0">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 sm:left-4 top-1/2 -translate-y-1/2" />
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
                        className={`w-full pl-9 sm:pl-11 pr-8 sm:pr-10 py-3 rounded-xl bg-[#F8F7FD] border-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white transition-all ${
                          phoneTouched && contactNumber.trim()
                            ? phoneValidation.isValid
                              ? 'border-emerald-400 ring-2 ring-emerald-100'
                              : 'border-rose-400 ring-2 ring-rose-100'
                            : 'border-purple-100 focus:border-[#7C3AED]'
                        }`}
                      />
                      {/* Live Phone Status Icon */}
                      {phoneTouched && contactNumber.trim() && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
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
                          <span>Valid {selectedCountry.name} mobile ✓</span>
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
                    <div className="absolute left-0 top-full mt-2 w-full sm:w-80 bg-white rounded-2xl shadow-2xl border-2 border-purple-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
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

                <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 border-2 border-purple-200/90 text-center shadow-sm space-y-3">
                  <p className="text-sm font-black text-[#6D28D9] leading-snug">
                    Your E-Rank Foundation Guide is Ready!
                  </p>
                  
                  {/* Action 1: Instant PDF Download */}
                  <a
                    href="/guide/kai_calisthenics_foundation_guide.pdf"
                    download="kai_calisthenics_foundation_guide.pdf"
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-black text-xs sm:text-sm tracking-wide shadow-lg shadow-rose-600/30 active:scale-[0.98] transition-all"
                  >
                    <span>📥 Download Foundation Guide (PDF)</span>
                  </a>

                  {/* Action 2: Read Online Instantly */}
                  <a
                    href="/guide/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border-2 border-purple-300 hover:bg-purple-50 text-purple-900 font-extrabold text-xs shadow-sm transition-all"
                  >
                    <span>📖 Read Online (Instant Mobile Web Reader) ↗</span>
                  </a>

                  {/* Action 3: App Launch */}
                  <button
                    onClick={() => {
                      if (onGoToApp) {
                        onGoToApp();
                      } else {
                        window.location.href = '/';
                      }
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 font-black text-xs tracking-wider flex items-center justify-center gap-1.5 shadow transition-all cursor-pointer"
                  >
                    <span>⚡ Enter Kai Mastery App (Unlock D-Rank) →</span>
                  </button>
                </div>

                {/* Direct Social Links */}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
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

                <div className="pt-2 text-[10px] text-emerald-700 font-bold flex items-center justify-center gap-1">
                  <span>✓ Contact details securely saved to leads.csv</span>
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Live Interactive Exercise Spotlight with Real Motion Keyframes */}
          <div className="md:col-span-5 space-y-3 sm:space-y-4 w-full">
            
            <div className="rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-[#111827] via-[#1E1B4B] to-[#111827] p-4 sm:p-5 text-white shadow-xl relative overflow-hidden border-2 border-purple-800/60 w-full">
              
              {/* Header Badges */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                  <Activity className="w-3 h-3 text-emerald-400" />
                  Live Biomechanics Loop
                </span>
                <span className="text-[10px] font-black text-amber-400 flex items-center gap-1">
                  <Zap className="w-3 h-3 fill-amber-400 text-amber-400" />
                  60 FPS Rep Engine
                </span>
              </div>

              {/* Dynamic Animated Movement Stage */}
              <div
                onClick={() => setActiveModalSkill(currentSpotlight)}
                className="my-2 rounded-2xl bg-gradient-to-b from-purple-950/40 to-black/60 border border-purple-500/30 p-3 flex flex-col items-center justify-center relative cursor-pointer group overflow-hidden"
              >
                {/* Laser scan line overlay */}
                <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#22C55E] to-transparent animate-laser-scan pointer-events-none z-20" />

                {/* Ambient Muscle Aura Pulse */}
                <div className="absolute inset-4 bg-purple-500/25 rounded-full blur-2xl animate-aura-pulse pointer-events-none" />

                {/* Real-time Angle Floating Tag */}
                <div className="absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded-md bg-black/70 border border-purple-400/40 text-[9px] font-mono font-bold text-emerald-300">
                  {currentSpotlight.angleCue}
                </div>

                {/* Animated Kai Pose */}
                <div className="relative w-full h-40 sm:h-44 flex items-center justify-center py-2 z-10">
                  <img
                    src={currentSpotlight.img}
                    alt={currentSpotlight.name}
                    className={`max-h-full max-w-full object-contain filter drop-shadow-[0_12px_24px_rgba(124,58,237,0.55)] ${currentSpotlight.animClass} group-hover:scale-105 transition-transform duration-300`}
                  />
                </div>

                {/* Tap to inspect badge */}
                <div className="w-full mt-1 flex items-center justify-between text-[10px] text-purple-200 font-bold z-10 px-1">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>{currentSpotlight.name}</span>
                  </span>
                  <span className="text-amber-300 group-hover:underline flex items-center gap-0.5">
                    <span>Tap for Video & Form</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>

              {/* Quick Switcher Tabs for 4 Apex Exercises */}
              <div className="grid grid-cols-4 gap-1.5 mt-3 pt-2 border-t border-white/10">
                {[
                  { idx: 9, name: 'Planche' },
                  { idx: 4, name: 'Elbow Lever' },
                  { idx: 7, name: 'Muscle-Up' },
                  { idx: 8, name: 'Front Lever' }
                ].map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setSpotlightIndex(item.idx)}
                    className={`py-1.5 px-1 rounded-xl text-[10px] font-black transition-all cursor-pointer truncate ${
                      spotlightIndex === item.idx
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>

              {/* Cadence & Form Feature Chips */}
              <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-bold text-slate-200">Zero Joint Strain</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                  <span className="text-[11px] font-bold text-slate-200">Strict Form Cues</span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* The 17-Level Master Skill Ladder with DYNAMIC EXERCISE ANIMATIONS & INTERACTIVE PREVIEW */}
      <section className="bg-white py-10 sm:py-14 px-3 sm:px-6 border-t-2 border-purple-100/90 w-full">
        <div className="max-w-6xl mx-auto w-full">
          
          <div className="text-center max-w-xl mx-auto mb-6 sm:mb-8">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED] block mb-1">
              Scientific Progression Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              The 17-Level Master Calisthenics Ladder
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
              From absolute kinetic foundations to mythical anime feats. Tap any level to inspect biomechanics!
            </p>
          </div>

          {/* 17-Skill Grid: 2 cols on mobile, 3 on sm, 4 on md, 5 on lg/desktop */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4 w-full">
            {TEN_SKILLS.map((skill) => {
              const isLocked = skill.level >= 5;
              return (
                <div
                  key={skill.level}
                  onClick={() => {
                    if (isLocked) {
                      setIsPaywallOpen(true);
                    } else {
                      setActiveModalSkill(skill);
                    }
                  }}
                  className={`p-3 sm:p-4 rounded-2xl sm:rounded-3xl bg-white border-2 flex flex-col items-center text-center justify-between shadow-sm hover:shadow-xl transition-all group cursor-pointer relative overflow-hidden ${
                    isLocked
                      ? 'border-purple-200/90 hover:border-amber-400 hover:shadow-amber-500/10'
                      : 'border-purple-200/90 hover:border-[#7C3AED] hover:shadow-purple-500/10'
                  }`}
                >
                  {/* Laser Scanline Beam on Hover/Active */}
                  <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#7C3AED] to-transparent animate-laser-scan opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                  {/* Level Badge Header */}
                  <div className="w-full flex items-center justify-between mb-1 z-10">
                    <span className={`text-[8px] sm:text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-white ${skill.badgeBg} shadow-sm`}>
                      {skill.badge}
                    </span>
                    {isLocked ? (
                      <span className="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-950 text-amber-300 font-mono flex items-center gap-0.5 border border-amber-400/30 shadow-sm">
                        <Lock className="w-2.5 h-2.5 text-amber-300" />
                        <span>PRO PASS</span>
                      </span>
                    ) : (
                      <span className="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono">
                        FREE
                      </span>
                    )}
                  </div>

                  {/* Kai Toughest Exercise Pose Image - ALWAYS VISIBLE with Lock overlay for Level 5+ */}
                  <div className="w-full h-24 sm:h-28 md:h-32 flex items-center justify-center my-2 p-1 relative z-10">
                    <div className="absolute inset-2 bg-purple-200/25 rounded-full blur-xl group-hover:bg-purple-300/40 transition-all pointer-events-none" />
                    <img
                      src={skill.img}
                      alt={`Kai performing ${skill.name}`}
                      className={`max-h-full max-w-full object-contain drop-shadow-md ${skill.animClass} group-hover:scale-105 transition-transform duration-300 relative z-10 ${
                        isLocked ? 'brightness-95 contrast-95' : ''
                      }`}
                      loading="lazy"
                    />

                    {/* Floating Lock Badge for Level 5+ (Pose remains visible underneath) */}
                    {isLocked && (
                      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/20 backdrop-blur-[0.5px] rounded-xl group-hover:bg-slate-950/30 transition-colors">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 text-slate-950 flex items-center justify-center shadow-md shadow-amber-500/40 group-hover:scale-110 transition-transform">
                          <Lock className="w-4 h-4 text-slate-950 fill-slate-950" />
                        </div>
                        <span className="text-[8px] font-black uppercase tracking-wider text-amber-300 mt-1 drop-shadow bg-slate-950/80 px-2 py-0.5 rounded-full border border-amber-400/30 shadow-sm">
                          🔒 Hunter Pro Pass
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Skill Name & Interactive Animation CTA */}
                  <div className="w-full pt-2 border-t border-slate-100 z-10">
                    <h4 className="text-xs sm:text-sm font-black text-slate-900 leading-tight group-hover:text-[#7C3AED] transition-colors line-clamp-1">
                      {skill.name}
                    </h4>
                    
                    {isLocked ? (
                      <div className="mt-1.5 flex items-center justify-center gap-1 text-[9px] sm:text-[10px] text-amber-600 font-extrabold">
                        <Lock className="w-2.5 h-2.5 text-amber-500" />
                        <span>Unlock Toughest Feat</span>
                      </div>
                    ) : (
                      <div className="mt-1.5 flex items-center justify-center gap-1 text-[9px] sm:text-[10px] text-[#7C3AED] font-extrabold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Watch Animation</span>
                        <Play className="w-2.5 h-2.5 fill-current" />
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Interactive Biomechanics Exercise Modal */}
      {activeModalSkill && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white rounded-3xl border-2 border-purple-200 shadow-2xl p-4 sm:p-6 my-auto text-left relative overflow-hidden">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full text-white ${activeModalSkill.badgeBg}`}>
                  {activeModalSkill.badge}
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  {activeModalSkill.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalSkill(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* View Mode Toggle: Kinematic Anime Animation vs Live Video Biomechanics */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl mb-3">
              <button
                type="button"
                onClick={() => setModalViewTab('animation')}
                className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  modalViewTab === 'animation'
                    ? 'bg-white text-[#6D28D9] shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Kinematic Animation</span>
              </button>

              <button
                type="button"
                onClick={() => setModalViewTab('video')}
                className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  modalViewTab === 'video'
                    ? 'bg-white text-[#6D28D9] shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Video Biomechanics</span>
              </button>
            </div>

            {/* Animation Tab Content */}
            {modalViewTab === 'animation' ? (
              <div className="space-y-3">
                {/* Movement Stage */}
                <div className="rounded-2xl bg-gradient-to-b from-[#111827] via-[#1E1B4B] to-[#111827] p-4 text-white relative overflow-hidden flex flex-col items-center justify-center min-h-[200px] border border-purple-500/30">
                  {/* Laser scanline */}
                  <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#22C55E] to-transparent animate-laser-scan pointer-events-none" />

                  {/* Muscle Aura */}
                  <div className="absolute inset-4 bg-purple-500/20 rounded-full blur-2xl animate-aura-pulse pointer-events-none" />

                  {/* Dynamic Pose Image */}
                  <div className="relative w-full h-36 flex items-center justify-center z-10">
                    <img
                      src={activeModalSkill.img}
                      alt={activeModalSkill.name}
                      className={`max-h-full max-w-full object-contain filter drop-shadow-[0_12px_24px_rgba(124,58,237,0.6)] ${activeModalSkill.animClass}`}
                    />
                  </div>

                  {/* Biomechanics HUD Overlay */}
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-purple-200 z-10">
                    <span className="bg-black/60 px-2 py-0.5 rounded border border-white/10 font-bold text-emerald-400">
                      📐 {activeModalSkill.angleCue}
                    </span>
                    <span className="bg-black/60 px-2 py-0.5 rounded border border-white/10 font-bold text-amber-300">
                      ⏱ {activeModalSkill.tempo}
                    </span>
                  </div>
                </div>

                {/* Animated Rep Progression Guide */}
                <div className="p-3 rounded-2xl bg-[#F8F7FD] border border-purple-100 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-extrabold text-slate-800">
                    <span className="flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span>Cadence Rhythm Engine</span>
                    </span>
                    <span className="text-[#6D28D9]">3s Descent • 1s Hold • 1s Drive</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden relative">
                    <div className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 animate-pulse w-full" />
                  </div>
                </div>
              </div>
            ) : (
              /* Video Tab Content */
              <div className="rounded-2xl overflow-hidden border border-purple-200">
                <BiomechanicsVideoPlayer
                  skillName={activeModalSkill.name}
                  formCue={activeModalSkill.voiceCue}
                  videoSrc="/videos/demo_movement.mp4"
                  posterSrc={activeModalSkill.img}
                  className="w-full h-64"
                />
              </div>
            )}

            {/* Target Muscle Activations */}
            <div className="mt-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1.5">
                Primary Muscle Firings
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeModalSkill.primaryMuscles.map((muscle) => (
                  <span
                    key={muscle}
                    className="px-2.5 py-1 rounded-lg bg-purple-50 text-[#6D28D9] border border-purple-200/80 text-xs font-bold"
                  >
                    {muscle}
                  </span>
                ))}
              </div>
            </div>

            {/* Kai Sensei Voice Coaching Box */}
            <div className="mt-3 p-3 rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200/80 flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center font-black text-xs flex-shrink-0 mt-0.5">
                KAI
              </div>
              <div className="flex-1">
                <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                  "{activeModalSkill.voiceCue}"
                </p>
                <button
                  type="button"
                  onClick={() => handlePlayVoice(activeModalSkill.voiceCue)}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-extrabold text-[#6D28D9] hover:underline cursor-pointer"
                >
                  <Volume2 className={`w-3.5 h-3.5 ${isKaiSpeaking ? 'animate-bounce text-emerald-600' : ''}`} />
                  <span>{isKaiSpeaking ? 'Kai Sensei is Speaking...' : 'Hear Audio Coaching'}</span>
                </button>
              </div>
            </div>

            {/* Action CTA inside Modal */}
            <button
              type="button"
              onClick={scrollToForm}
              className="w-full mt-4 py-3 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#6D28D9] to-[#8B5CF6] text-white font-black text-xs sm:text-sm tracking-wide shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>GET COMPLETE PROGRESSION IN FREE GUIDE</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-[#111827] text-white py-6 px-3 sm:px-6 border-t-2 border-purple-900/50 w-full">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#6D28D9] to-[#8B5CF6] flex items-center justify-center font-black text-white text-xs">
              K
            </div>
            <span className="font-extrabold tracking-tight">KAI MASTERY</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-slate-400 font-semibold text-[11px]">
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
            <span>&bull;</span>
            <a
              href="/privacy.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-purple-400 transition-colors"
            >
              <span>Privacy Policy</span>
            </a>
            <span>&bull;</span>
            <a
              href="/terms.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-purple-400 transition-colors"
            >
              <span>Terms</span>
            </a>
          </div>

          <span className="text-[10px] text-slate-500 font-medium">
            &copy; {new Date().getFullYear()} Kai Mastery. All rights reserved.
          </span>
        </div>
      </footer>

      {/* Dual Engine Hunter Pro Pass Paywall (Cashfree India + Dodo International) */}
      <HunterProPassModal
        isOpen={isPaywallOpen}
        onClose={() => setIsPaywallOpen(false)}
        customerName={name || 'Hunter'}
        customerEmail={email || ''}
      />

    </div>
  );
};

export default MasterGuideLandingPage;