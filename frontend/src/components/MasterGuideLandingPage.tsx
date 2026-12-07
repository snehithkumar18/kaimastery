import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Sparkles,
  Mail,
  User,
  Phone,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Search,
  AlertCircle,
  Activity,
  Zap,
  Lock,
  Globe,
  X,
  Dumbbell,
  Flame,
  Play
} from 'lucide-react';
import { captureLeadApi } from '../api';
import { audioEngine } from '../lib/audioEngine';
import { ALL_COUNTRIES, validatePhoneNumber } from '../content/countryData';
import type { CountryInfo } from '../content/countryData';
import { buildPersonalizedLevelWorkout, type AthleteProfile } from '../lib/personalizedWorkoutEngine';
import { StretchAnimationVisual } from './StretchAnimationVisual';

interface MasterGuideLandingPageProps {}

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
  videoUrl?: string;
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
    img: '/poses/push_up.jpg',
    videoUrl: '/videos/kai_pushup_loop.mp4',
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
    img: '/poses/inverted_row.jpg',
    videoUrl: '/videos/kai_inverted_row_loop.mp4',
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
    img: '/poses/pull_up.jpg',
    videoUrl: '/videos/kai_pullup_loop.mp4',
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
    img: '/poses/crow_pose.jpg',
    videoUrl: '/videos/kai_crow_pose_loop.mp4',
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
    img: '/poses/elbow_lever.jpg',
    videoUrl: '/videos/kai_elbow_lever_loop.mp4',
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
    img: '/poses/l_sit.jpg',
    videoUrl: '/videos/kai_l_sit_loop.mp4',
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
    img: '/poses/back_lever.jpg',
    videoUrl: '/videos/kai_back_lever_loop.mp4',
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
    img: '/poses/handstand.jpg',
    videoUrl: '/videos/kai_handstand_loop.mp4',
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
    img: '/poses/muscle_up.jpg',
    videoUrl: '/videos/kai_muscleup_loop.mp4',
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
    img: '/poses/handstand.jpg',
    videoUrl: '/videos/kai_hspu_loop.mp4',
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
    img: '/poses/human_flag.jpg',
    videoUrl: '/videos/kai_human_flag_loop.mp4',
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
    img: '/poses/straddle_planche.jpg',
    videoUrl: '/videos/kai_straddle_planche_loop.mp4',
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
    img: '/poses/one_arm_pullup.jpg',
    videoUrl: '/videos/kai_one_arm_pullup_loop.mp4',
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
    img: '/poses/planche.jpg',
    videoUrl: '/videos/kai_planche_loop.mp4',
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
    img: '/poses/iron_cross.jpg',
    videoUrl: '/videos/kai_iron_cross_loop.mp4',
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
    img: '/poses/two_finger_pushup.jpg',
    videoUrl: '/videos/kai_two_finger_pushup_loop.mp4',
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
    img: '/poses/two_finger_handstand.jpg',
    videoUrl: '/videos/kai_two_finger_handstand_loop.mp4',
    cue: 'Inverted Fingertip Levitation',
    animClass: '',
    tempo: 'Mythical Apex',
    primaryMuscles: ['Total Kinetic Chain', 'Bone Density', 'Tendon Tensile Mastery'],
    angleCue: 'Vertical Inverted Stack • Two-Finger Apex',
    voiceCue: 'The Shaolin Two-Finger Handstand. Fictional anime superhuman strength forged into reality.'
  }
];

export const MasterGuideLandingPage: React.FC<MasterGuideLandingPageProps> = () => {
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

  // Active showcase exercise for the Hero right column spotlight
  const [spotlightIndex, setSpotlightIndex] = useState(4); // Default to Elbow Lever (Level 5)

  // Interactive Level Workout Preview Modal & Live Personalization Simulator
  const [selectedBlueprintLevel, setSelectedBlueprintLevel] = useState<number | null>(null);
  const [previewGender, setPreviewGender] = useState<'Male' | 'Female'>('Male');
  const [previewWeight, setPreviewWeight] = useState<number>(72);
  const [previewSkillTier, setPreviewSkillTier] = useState<'Complete Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [previewLocation, setPreviewLocation] = useState<'Home Workout' | 'Park / Bars'>('Park / Bars');

  const previewSession = useMemo(() => {
    if (!selectedBlueprintLevel) return null;
    const simProfile: AthleteProfile = {
      name: name.trim() || 'Athlete',
      gender: previewGender,
      skillLevel: previewSkillTier,
      age: 25,
      weight: previewWeight,
      height: 175,
      targetWeight: Math.max(50, previewWeight - 3),
      primarySkill: 'Planche',
      trainLocation: previewLocation,
      equipment: previewLocation === 'Park / Bars' ? ['Pull-Up Bar', 'Parallettes'] : ['None (Bodyweight Only)'],
      warmUpEnabled: true,
      injuries: []
    };
    return buildPersonalizedLevelWorkout(selectedBlueprintLevel, simProfile);
  }, [selectedBlueprintLevel, name, previewGender, previewWeight, previewSkillTier, previewLocation]);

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

  const currentSpotlight = TEN_SKILLS[spotlightIndex] || TEN_SKILLS[4];

  return (
    <div className="min-h-screen w-full max-w-full bg-white text-slate-900 font-sans selection:bg-purple-100 selection:text-purple-900 overflow-x-hidden">
      
      {/* Top Header - Clean Professional White */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3.5 w-full">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#ED1C24] flex items-center justify-center font-black text-white text-xs tracking-wider shadow-sm">
              KAI
            </div>
            <div>
              <span className="font-extrabold text-slate-900 text-xs sm:text-sm tracking-tight block">KAI MASTERY</span>
              <span className="text-[9px] text-[#ED1C24] font-bold uppercase tracking-wider block">Calisthenics System</span>
            </div>
          </div>

          <a
            href="/?app=true"
            className="px-3.5 py-2 rounded-full bg-[#111111] hover:bg-black text-white text-[11px] font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <Play className="w-3 h-3 fill-white" />
            <span>Open Training App</span>
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 pt-6 pb-12 sm:pt-10 sm:pb-16 max-w-5xl mx-auto flex flex-col items-center text-center w-full">
        
        {/* Main Punchy Headline */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.2] max-w-3xl">
          THE COMPLETE SKILL-BASED CALISTHENICS WORKOUT GUIDE.
        </h1>

        <p className="mt-2.5 text-xs sm:text-sm md:text-base text-slate-600 font-medium max-w-xl">
          Master the elbow lever, muscle-up, and full planche with scientific joint conditioning. Delivered directly to your email.
        </p>

        {/* Dual Column Layout: Form + Interactive Animated Showcase */}
        <div className="mt-8 sm:mt-10 w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-start text-left">
          
          {/* Left Column: Form Card with Clean Border */}
          <div
            id="lead-form-card"
            className="md:col-span-7 bg-white rounded-2xl p-5 sm:p-7 shadow-sm border border-slate-200 relative w-full"
          >
            
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6D28D9] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#6D28D9]" />
                  Instant Email Delivery
                </span>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                  Get The Master Guide
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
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

                {/* Direct YouTube & Instagram Redirect Buttons */}
                <div className="pt-3 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href="https://www.youtube.com/@kai_mastery"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-[#CC0000] hover:bg-[#b30000] text-white flex items-center justify-center gap-2 shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <svg className="w-4 h-4 fill-white shrink-0" viewBox="0 0 24 24">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                      </svg>
                      <span className="text-xs font-bold">YouTube ▶</span>
                    </a>

                    <a
                      href="https://www.instagram.com/kaimastery"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-gradient-to-tr from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white flex items-center justify-center gap-2 shadow-sm hover:scale-[1.01] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <svg className="w-4 h-4 fill-white shrink-0" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                      </svg>
                      <span className="text-xs font-bold">Instagram 📷</span>
                    </a>
                  </div>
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
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white border-2 border-purple-300 hover:bg-purple-50 text-purple-900 font-extrabold text-xs sm:text-sm shadow-sm transition-all"
                  >
                    <span>📖 Read Online (Instant Mobile Web Reader) ↗</span>
                  </a>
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

              {/* Dynamic Animated Movement Stage (Non-Clickable Showcase) */}
              <div className="my-2 rounded-2xl bg-gradient-to-b from-purple-950/40 to-black/60 border border-purple-500/30 p-3 flex flex-col items-center justify-center relative select-none overflow-hidden">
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
                    className={`max-h-full max-w-full object-contain filter drop-shadow-[0_12px_24px_rgba(124,58,237,0.55)] ${currentSpotlight.animClass}`}
                  />
                </div>

                {/* Live Biomechanics Loop badge */}
                <div className="w-full mt-1 flex items-center justify-between text-[10px] text-purple-200 font-bold z-10 px-1">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>{currentSpotlight.name}</span>
                  </span>
                  <span className="text-emerald-300 font-mono text-[9px]">
                    60 FPS Form Loop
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

      {/* The 17-Level Master Skill Ladder - Pure Visual Showcase */}
      <section className="bg-white py-12 sm:py-16 px-3 sm:px-6 border-t border-slate-200 w-full">
        <div className="max-w-6xl mx-auto w-full">
          
          <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6D28D9] block mb-1">
              Scientific Progression Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              The 17-Level Master Calisthenics Ladder
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 font-medium">
              From absolute kinetic foundations to advanced bodyweight mastery. Complete curriculum included in your guide.
            </p>
          </div>

          {/* 17-Level Master Showcase Grid (Professional White Card Showcase) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 w-full">
            {TEN_SKILLS.map((skill) => {
              const isLocked = skill.level >= 5;
              return (
                <button
                  key={skill.level}
                  type="button"
                  onClick={() => {
                    setSelectedBlueprintLevel(skill.level);
                    audioEngine.playTone(440, 0.08, 'sine');
                  }}
                  className="p-3.5 sm:p-4 rounded-xl bg-white border border-slate-200 shadow-sm flex flex-col items-center text-center justify-between select-none relative overflow-hidden hover:border-purple-400 hover:shadow-md transition-all cursor-pointer group"
                >
                  {/* Level Badge Header */}
                  <div className="w-full flex items-center justify-between mb-1 z-10">
                    <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      Level {skill.level}
                    </span>
                    {isLocked ? (
                      <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5 text-amber-600" />
                        <span>PRO</span>
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        FREE
                      </span>
                    )}
                  </div>

                  {/* Kai Toughest Exercise Pose Image - Lightweight for Grid */}
                  <div className="w-full h-24 sm:h-28 md:h-32 flex items-center justify-center my-2 p-1 relative z-10 overflow-hidden">
                    <img
                      src={skill.img}
                      alt={`Kai performing ${skill.name}`}
                      className="max-h-full max-w-full object-contain relative z-10"
                      loading="lazy"
                    />

                    {/* Subtle Lock Indicator Overlay for Level 5+ */}
                    {isLocked && (
                      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/15 backdrop-blur-[0.5px] rounded-lg pointer-events-none">
                        <div className="w-7 h-7 rounded-lg bg-white/95 text-slate-900 flex items-center justify-center shadow-sm border border-slate-200">
                          <Lock className="w-3.5 h-3.5 text-slate-700" />
                        </div>
                        <span className="text-[8px] font-bold uppercase tracking-wider text-slate-800 mt-1 bg-white/95 px-2 py-0.5 rounded shadow-sm border border-slate-200">
                          Level {skill.level} Pro
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Skill Name & Static Informational Cue (Clean & Professional) */}
                  <div className="w-full pt-2.5 border-t border-slate-100 z-10">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight line-clamp-1">
                      {skill.name}
                    </h4>
                    
                    {isLocked ? (
                      <div className="mt-1 flex items-center justify-center gap-1 text-[10px] text-[#6D28D9] font-semibold truncate">
                        <Play className="w-2.5 h-2.5 fill-[#6D28D9] shrink-0" />
                        <span className="truncate">Tap for Stretches & Drills</span>
                      </div>
                    ) : (
                      <div className="mt-1 flex items-center justify-center gap-1 text-[10px] text-emerald-700 font-semibold truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span className="truncate">Tap for Stretches & Drills</span>
                      </div>
                    )}
                  </div>

                </button>
              );
            })}
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white text-slate-700 py-6 px-3 sm:px-6 border-t border-slate-200 w-full">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#6D28D9] to-[#8B5CF6] flex items-center justify-center font-black text-white text-xs">
              K
            </div>
            <span className="font-extrabold tracking-tight text-slate-900">KAI MASTERY</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-slate-600 font-medium text-[11px]">
            <a
              href="https://www.youtube.com/@kai_mastery"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-red-600 flex items-center gap-1 transition-colors"
            >
              <span>YouTube</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span>&bull;</span>
            <a
              href="https://www.instagram.com/kaimastery"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-purple-600 flex items-center gap-1 transition-colors"
            >
              <span>Instagram</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span>&bull;</span>
            <a
              href="/privacy.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#7C3AED] transition-colors"
            >
              <span>Privacy Policy</span>
            </a>
            <span>&bull;</span>
            <a
              href="/terms.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#7C3AED] transition-colors"
            >
              <span>Terms</span>
            </a>
            <span>&bull;</span>
            <a
              href="/refund.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#7C3AED] transition-colors"
            >
              <span>Refund Policy</span>
            </a>
            <span>&bull;</span>
            <a
              href="/contact.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#7C3AED] transition-colors"
            >
              <span>Contact Us</span>
            </a>
          </div>

          <span className="text-[10px] text-slate-500 font-medium">
            &copy; {new Date().getFullYear()} Kai Mastery. All rights reserved.
          </span>
        </div>
      </footer>

      {/* Interactive Level Workout + Stretching Blueprint Modal */}
      {previewSession && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedBlueprintLevel(null)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase text-white ${previewSession.blueprint.badgeBg}`}>
                    Level {previewSession.level}
                  </span>
                  <span className="text-[11px] font-bold text-[#6D28D9]">
                    {previewSession.blueprint.tier} • Stretch First Protocol
                  </span>
                </div>
                <h3 className="text-xl font-black text-slate-900 leading-tight">
                  {previewSession.blueprint.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Muscles Trained: {previewSession.blueprint.targetMusclesSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBlueprintLevel(null)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer shrink-0"
                aria-label="Close workout blueprint"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Athlete Body-Type Personalizer Strip */}
            <div className="my-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                  Live Body-Type Personalization Preview
                </span>
                <span className="text-[11px] font-bold text-[#ED1C24]">
                  {previewSession.personalization.estimatedMinutes} min · {previewSession.personalization.estimatedCalories} kcal
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewGender(previewGender === 'Male' ? 'Female' : 'Male')}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  Athlete: {previewGender}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewSkillTier(
                      previewSkillTier === 'Complete Beginner'
                        ? 'Intermediate'
                        : previewSkillTier === 'Intermediate'
                        ? 'Advanced'
                        : 'Complete Beginner'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  Tier: {previewSkillTier.split(' ').pop()}
                </button>
                <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-xs font-bold text-slate-800">
                  <button type="button" onClick={() => setPreviewWeight((w) => Math.max(45, w - 5))} className="px-1 cursor-pointer">-</button>
                  <span>{previewWeight} kg</span>
                  <button type="button" onClick={() => setPreviewWeight((w) => Math.min(130, w + 5))} className="px-1 cursor-pointer">+</button>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewLocation(previewLocation === 'Park / Bars' ? 'Home Workout' : 'Park / Bars')}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  Mode: {previewLocation === 'Park / Bars' ? 'Bars / Park' : 'Home Floor'}
                </button>
              </div>
            </div>

            {/* Phase 1: Targeted Muscle Stretching First */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#ED1C24] flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Phase 1: Muscle Stretching & Mobility First</span>
                </h4>
                <span className="text-[11px] font-bold text-slate-500">
                  {previewSession.stretches.length} Guided Stretches
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {previewSession.stretches.map((st) => (
                  <div key={st.id} className="p-2.5 rounded-2xl bg-white border border-slate-200 flex items-center gap-2.5">
                    <div className="w-24 shrink-0">
                      <StretchAnimationVisual
                        animationType={st.animationType}
                        gender={previewGender}
                        musclePart={st.musclePart}
                        compact
                      />
                    </div>
                    <div className="min-w-0">
                      <h5 className="text-xs font-bold text-slate-900 leading-snug">{st.name}</h5>
                      <p className="text-[10px] font-bold text-[#6D28D9] mt-0.5">
                        {st.sets} sets × {st.personalizedSeconds}s hold
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">{st.formCue}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Phase 2: Complete Level Drills */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <Dumbbell className="w-3.5 h-3.5 text-[#6D28D9]" />
                  <span>Phase 2: Tailored Level {previewSession.level} Workout Stack</span>
                </h4>
                <span className="text-[11px] font-bold text-slate-500">
                  {previewSession.exercises.length} Drills
                </span>
              </div>
              <div className="space-y-2.5">
                {previewSession.exercises.map((ex, idx) => (
                  <div key={`${ex.id}-${idx}`} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                    <div className="w-20 h-16 rounded-xl bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                      <img
                        src={ex.img}
                        alt={ex.name}
                        loading="lazy"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-purple-100 text-[#6D28D9] text-[9px] font-extrabold uppercase">
                          {ex.role}
                        </span>
                        <span className="text-[10px] font-bold text-slate-600">{ex.whyTailored}</span>
                      </div>
                      <h5 className="text-sm font-bold text-slate-900 mt-0.5 truncate">{ex.name}</h5>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{ex.muscles}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action CTA */}
            <a
              href={`/?app=true&level=${previewSession.level}`}
              className="w-full h-12 rounded-2xl bg-[#6C5CE7] hover:bg-[#5b4cc4] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 transition-all"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Personalize & Train Level {previewSession.level} in App</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

    </div>
  );
};

export default MasterGuideLandingPage;