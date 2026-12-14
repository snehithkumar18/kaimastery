import React, { useState, useEffect } from 'react';
import { audioEngine } from '../lib/audioEngine';

interface OpeningScreenProps {
  onComplete?: () => void;
}

export const OpeningScreen: React.FC<OpeningScreenProps> = ({ onComplete }) => {
  const [animationKey, setAnimationKey] = useState(0);

  const handleStart = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      audioEngine.playTone(320, 0.15, 'sine');
      setTimeout(() => audioEngine.playTone(480, 0.22, 'triangle'), 400);
    } catch {
      // Audio autoplay gracefully handled
    }
    if (onComplete) {
      onComplete();
    }
  };

  const handleReplay = () => {
    setAnimationKey((prev) => prev + 1);
    try {
      audioEngine.playTone(320, 0.15, 'sine');
      setTimeout(() => audioEngine.playTone(480, 0.22, 'triangle'), 400);
    } catch {
      // Audio autoplay gracefully handled
    }
  };

  // Optional: Auto-advance after 4.5 seconds if onComplete is passed
  useEffect(() => {
    if (!onComplete) return;
    const timer = setTimeout(() => {
      onComplete();
    }, 4500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      onClick={handleReplay}
      className="fixed inset-0 w-screen h-screen bg-white text-slate-900 flex flex-col items-center justify-between p-8 select-none cursor-pointer overflow-hidden z-50 font-sans"
      title="Click anywhere to replay animation"
    >
      {/* Top spacer */}
      <div className="w-full h-8" />

      {/* 1. Subtle Ambient Energy Aura (Image #2 exact style) */}
      <div
        key={`glow-${animationKey}`}
        className="absolute w-[280px] h-[280px] sm:w-[360px] sm:h-[360px] bg-[#FF6B00]/15 rounded-full blur-[80px] pointer-events-none animate-ambient-glow"
      />

      {/* 2. Opening Content Container */}
      <div
        key={`content-${animationKey}`}
        className="relative z-10 flex flex-col items-center text-center px-4"
      >
        {/* Official Concept 1 Full Planche Logo */}
        <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-3xl overflow-hidden shadow-2xl shadow-orange-500/20 border border-orange-500/20 animate-smooth-logo">
          <img
            src="/logo-1024.png"
            alt="KAI Mastery Logo"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Smooth In KAI [MASTERY] Pill Badge Lockup (Exact Image #2 Design) */}
        <div className="mt-4 sm:mt-6 animate-smooth-title flex items-center justify-center gap-2">
          <span className="text-2xl sm:text-4xl font-black uppercase tracking-wider text-slate-900">
            KAI
          </span>
          <span className="px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-xl bg-[#FF6B00] text-black font-black text-xl sm:text-3xl tracking-wider uppercase shadow-sm">
            MASTERY
          </span>
        </div>
        <p className="mt-3 text-xs sm:text-sm font-bold tracking-wide text-slate-500 animate-pulse">
          Your skills are on the way...
        </p>
      </div>

      {/* 3. Bottom Sleek Loading Progress Bar (Image #2 Orange & Gray Bar) */}
      <div className="relative z-20 pb-8 flex flex-col items-center gap-4 w-full max-w-xs">
        {/* Sleek horizontal progress loading line */}
        <div className="w-48 sm:w-60 h-1 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-[#FF6B00] rounded-full transition-all duration-1000 ease-out animate-in slide-in-from-left w-3/5" />
        </div>

        {onComplete ? (
          <button
            type="button"
            onClick={handleStart}
            className="py-2 px-6 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-95 text-slate-700 text-[11px] font-black uppercase tracking-[0.2em] shadow-xs transition-all cursor-pointer"
          >
            START ASSESSMENT →
          </button>
        ) : (
          <div className="text-[10px] uppercase font-bold tracking-[0.25em] text-slate-400">
            TAP TO REPLAY
          </div>
        )}
      </div>
    </div>
  );
};
