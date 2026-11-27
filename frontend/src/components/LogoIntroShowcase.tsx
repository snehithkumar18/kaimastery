import React, { useState, useEffect } from 'react';
import { RotateCcw, Check, Volume2, VolumeX } from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';

interface LogoIntroShowcaseProps {
  onSelectLogo?: (logoId: string) => void;
  onExit?: () => void;
}

export const LogoIntroShowcase: React.FC<LogoIntroShowcaseProps> = ({ onSelectLogo, onExit }) => {
  const [selectedConcept, setSelectedConcept] = useState<'planche_k' | 'kai_kanji' | 'tendon_apex'>('planche_k');
  const [animationKey, setAnimationKey] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');

  const replayAnimation = () => {
    setAnimationKey((prev) => prev + 1);
    if (soundEnabled) {
      setTimeout(() => audioEngine.playTone(330, 0.15, 'triangle'), 100);
      setTimeout(() => audioEngine.playTone(554.37, 0.2, 'sawtooth'), 600);
      setTimeout(() => audioEngine.playSuccessFanfare(), 1200);
    }
  };

  useEffect(() => {
    replayAnimation();
  }, [selectedConcept]);

  return (
    <div className={`min-h-screen w-full flex flex-col justify-between font-sans transition-colors duration-500 select-none ${
      themeMode === 'dark' ? 'bg-[#090A0F] text-white' : 'bg-white text-slate-900'
    }`}>
      
      {/* 1. TOP CONTROLS & SWITCHERS */}
      <header className={`p-4 border-b flex items-center justify-between z-20 backdrop-blur-md ${
        themeMode === 'dark' ? 'border-white/10 bg-black/40' : 'border-slate-200 bg-white/80'
      }`}>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#DC2626] animate-pulse" />
          <span className="font-black text-sm tracking-wider uppercase">
            KAI MASTERY • INTRO LOGO LAB
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1 transition-all ${
              themeMode === 'dark'
                ? 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-300'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
            }`}
            title="Toggle Sound"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          {/* Theme Mode Toggle (Dark / Light) */}
          <button
            type="button"
            onClick={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}
            className={`px-3 py-1.5 rounded-xl border text-xs font-black transition-all ${
              themeMode === 'dark'
                ? 'border-white/10 bg-white/10 text-amber-300 hover:bg-white/20'
                : 'border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200'
            }`}
          >
            {themeMode === 'dark' ? '☀️ Light Preview' : '🌙 Dark Cinema'}
          </button>

          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-900 hover:bg-slate-300 text-xs font-extrabold transition-all"
            >
              Exit Lab
            </button>
          )}
        </div>
      </header>

      {/* 2. MAIN CINEMATIC ANIMATION STAGE */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        
        {/* Ambient Glow Aura */}
        <div className="absolute w-[450px] h-[450px] bg-red-600/15 rounded-full blur-[140px] pointer-events-none -translate-y-4" />

        <div key={animationKey} className="flex flex-col items-center text-center relative z-10 animate-in fade-in zoom-in-95 duration-500">
          
          {/* ==================================================== */}
          {/* CONCEPT 1: THE PLANCHE K (ANTI-GRAVITY GLYPH) */}
          {/* ==================================================== */}
          {selectedConcept === 'planche_k' && (
            <div className="relative flex flex-col items-center">
              {/* Outer Shockwave Ring */}
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-2 border-red-500/40 animate-ping duration-1000 pointer-events-none" />
                <div className="absolute inset-2 rounded-full border border-red-500/20 pointer-events-none" />

                {/* SVG Logo Paths with Dash-offset Draw-in */}
                <svg className="w-36 h-36 sm:w-44 sm:h-44" viewBox="0 0 100 100" fill="none">
                  {/* Neon Glow Filters */}
                  <defs>
                    <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <linearGradient id="blade-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#EF4444" />
                      <stop offset="100%" stopColor="#991B1B" />
                    </linearGradient>
                  </defs>

                  {/* 1. Vertical Spine (The Discipline Pillar / Bar) */}
                  <rect
                    x="22"
                    y="14"
                    width="11"
                    height="72"
                    rx="5.5"
                    className="fill-current text-[#DC2626] animate-in slide-in-from-top-12 duration-700"
                    style={{ filter: 'url(#neon-glow)' }}
                  />

                  {/* 2. Top Diagonal Arm (The Planche Lever Angle) */}
                  <polygon
                    points="37,47 68,16 82,16 48,53"
                    className="fill-current text-slate-900 dark:text-white animate-in slide-in-from-right-12 duration-700 delay-300"
                    fill={themeMode === 'dark' ? '#FFFFFF' : '#111827'}
                  />

                  {/* 3. Bottom Diagonal Arm (The Anti-Gravity Foundation) */}
                  <polygon
                    points="44,48 78,84 64,84 35,53"
                    className="fill-current text-[#DC2626] animate-in slide-in-from-bottom-12 duration-700 delay-500"
                    style={{ filter: 'url(#neon-glow)' }}
                  />

                  {/* 4. Center Core Pivot Ring */}
                  <circle
                    cx="41"
                    cy="50.5"
                    r="4"
                    className="fill-white stroke-2 stroke-[#DC2626] animate-in zoom-in-50 duration-500 delay-700"
                  />
                </svg>
              </div>

              {/* Title & Tagline Reveal */}
              <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-700">
                <h1 className="text-3xl sm:text-4xl font-black tracking-[0.3em] uppercase leading-none">
                  KAI<span className="text-[#DC2626] ml-2">MASTERY</span>
                </h1>
                <div className="flex items-center justify-center gap-3 mt-3 text-xs font-bold tracking-[0.25em] text-slate-400 uppercase">
                  <span>DEFY GRAVITY</span>
                  <span>•</span>
                  <span>TENDON ARMOR</span>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* CONCEPT 2: THE KAI CORE (KANJI AWAKENING 改) */}
          {/* ==================================================== */}
          {selectedConcept === 'kai_kanji' && (
            <div className="relative flex flex-col items-center">
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
                {/* Dual Interlocking Calisthenics Rings Rotating */}
                <div className="absolute w-44 h-44 rounded-full border-2 border-dashed border-red-500/40 animate-spin duration-[15000ms]" />
                <div className="absolute w-36 h-36 rounded-full border border-red-500/30" />

                <svg className="w-36 h-36 sm:w-44 sm:h-44" viewBox="0 0 100 100" fill="none">
                  {/* Geometric Kanji Seal "KAI" (改 - Evolution / Breakthrough) */}
                  <path
                    d="M 28,26 L 44,26 M 36,20 L 36,44 M 26,44 L 46,44"
                    stroke="#DC2626"
                    strokeWidth="5"
                    strokeLinecap="round"
                    className="animate-in slide-in-from-left duration-700"
                  />
                  <path
                    d="M 68,18 L 56,40 L 78,40 M 64,40 L 64,82 M 52,60 L 76,82"
                    stroke={themeMode === 'dark' ? '#FFFFFF' : '#111827'}
                    strokeWidth="5"
                    strokeLinecap="round"
                    className="animate-in slide-in-from-right duration-700 delay-300"
                  />
                  <circle cx="50" cy="50" r="42" stroke="#DC2626" strokeWidth="2" strokeDasharray="6 4" />
                </svg>
              </div>

              <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-700">
                <h1 className="text-3xl sm:text-4xl font-black tracking-[0.3em] uppercase leading-none">
                  KAI<span className="text-[#DC2626] ml-2">MASTERY</span>
                </h1>
                <div className="flex items-center justify-center gap-3 mt-3 text-xs font-bold tracking-[0.25em] text-slate-400 uppercase">
                  <span>EVOLUTION</span>
                  <span>•</span>
                  <span>DISCIPLINE</span>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* CONCEPT 3: THE TENDON APEX (DELTA BLADE) */}
          {/* ==================================================== */}
          {selectedConcept === 'tendon_apex' && (
            <div className="relative flex flex-col items-center">
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
                <svg className="w-36 h-36 sm:w-44 sm:h-44" viewBox="0 0 100 100" fill="none">
                  {/* Ascending Chevron / Delta Shield */}
                  <polygon
                    points="50,15 88,80 72,80 50,42 28,80 12,80"
                    fill="url(#apex-grad)"
                    className="animate-in slide-in-from-bottom duration-700"
                  />
                  {/* Negative Space Planche Cross */}
                  <line x1="32" y1="58" x2="68" y2="58" stroke={themeMode === 'dark' ? '#090A0F' : '#FFFFFF'} strokeWidth="5" strokeLinecap="round" />
                  <circle cx="50" cy="58" r="4" fill="#DC2626" />

                  <defs>
                    <linearGradient id="apex-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#DC2626" />
                      <stop offset="100%" stopColor="#1E1B4B" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-700">
                <h1 className="text-3xl sm:text-4xl font-black tracking-[0.3em] uppercase leading-none">
                  KAI<span className="text-[#DC2626] ml-2">MASTERY</span>
                </h1>
                <div className="flex items-center justify-center gap-3 mt-3 text-xs font-bold tracking-[0.25em] text-slate-400 uppercase">
                  <span>APEX STRENGTH</span>
                  <span>•</span>
                  <span>ISOMETRIC PEAK</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Replay Floating Button */}
        <button
          type="button"
          onClick={replayAnimation}
          className={`mt-10 py-2.5 px-5 rounded-full border text-xs font-extrabold flex items-center gap-2 shadow-lg hover:scale-103 transition-all cursor-pointer ${
            themeMode === 'dark'
              ? 'border-white/20 bg-white/10 hover:bg-white/20 text-white'
              : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-900'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#DC2626]" />
          <span>Replay Intro Animation</span>
        </button>
      </main>

      {/* 3. BOTTOM CONCEPT SELECTOR */}
      <footer className={`p-5 border-t z-20 backdrop-blur-md ${
        themeMode === 'dark' ? 'border-white/10 bg-black/50' : 'border-slate-200 bg-slate-50'
      }`}>
        <div className="max-w-md mx-auto">
          <div className="text-center mb-3">
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">
              Select Logo Concept to Preview Intro
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 mb-4">
            {/* Concept 1 */}
            <button
              type="button"
              onClick={() => setSelectedConcept('planche_k')}
              className={`p-3 rounded-2xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                selectedConcept === 'planche_k'
                  ? 'border-[#DC2626] bg-red-500/10 shadow-md scale-102 font-black'
                  : themeMode === 'dark'
                  ? 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-400'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              <span className="text-xl mb-1">⚡</span>
              <span className="text-xs font-extrabold">1. Planche K</span>
              <span className="text-[10px] text-slate-400 font-bold">Recommended</span>
            </button>

            {/* Concept 2 */}
            <button
              type="button"
              onClick={() => setSelectedConcept('kai_kanji')}
              className={`p-3 rounded-2xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                selectedConcept === 'kai_kanji'
                  ? 'border-[#DC2626] bg-red-500/10 shadow-md scale-102 font-black'
                  : themeMode === 'dark'
                  ? 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-400'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              <span className="text-xl mb-1">改</span>
              <span className="text-xs font-extrabold">2. KAI Seal</span>
              <span className="text-[10px] text-slate-400 font-bold">Kanji Core</span>
            </button>

            {/* Concept 3 */}
            <button
              type="button"
              onClick={() => setSelectedConcept('tendon_apex')}
              className={`p-3 rounded-2xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                selectedConcept === 'tendon_apex'
                  ? 'border-[#DC2626] bg-red-500/10 shadow-md scale-102 font-black'
                  : themeMode === 'dark'
                  ? 'border-white/10 bg-white/5 hover:bg-white/10 text-slate-400'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
              }`}
            >
              <span className="text-xl mb-1">▲</span>
              <span className="text-xs font-extrabold">3. Tendon Apex</span>
              <span className="text-[10px] text-slate-400 font-bold">Delta Wing</span>
            </button>
          </div>

          {/* Confirm Button */}
          {onSelectLogo && (
            <button
              type="button"
              onClick={() => onSelectLogo(selectedConcept)}
              className="w-full py-3.5 rounded-2xl bg-[#DC2626] hover:bg-red-700 active:scale-98 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Lock This Logo For App Intro & Branding</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
