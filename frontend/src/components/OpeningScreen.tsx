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
      className="fixed inset-0 w-screen h-screen bg-[#000000] text-white flex flex-col items-center justify-between p-8 select-none cursor-pointer overflow-hidden z-50 font-sans"
      title="Click anywhere to replay animation"
    >
      {/* Top spacer */}
      <div className="w-full h-8" />

      {/* 1. Subtle Ambient Energy Aura (Pure Visual Atmosphere) */}
      <div
        key={`glow-${animationKey}`}
        className="absolute w-[360px] h-[360px] sm:w-[500px] sm:h-[500px] bg-[#FF6B00]/25 rounded-full blur-[140px] pointer-events-none animate-ambient-glow"
      />

      {/* 2. Opening Content Container */}
      <div
        key={`content-${animationKey}`}
        className="relative z-10 flex flex-col items-center text-center px-4"
      >
        {/* Smooth In Logo (Uses transparent PNG so glow hugs the athlete silhouette) */}
        <div className="w-56 h-56 sm:w-72 sm:h-72 md:w-80 md:h-80 flex items-center justify-center animate-smooth-logo">
          <img
            src="/logos/kai_planche_official_trans.png"
            alt="KAI Planche Logo"
            className="w-full h-full object-contain filter drop-shadow-[0_0_35px_rgba(255,107,0,0.55)]"
          />
        </div>

        {/* Smooth In KAI MASTERY Text Only (Zero other text) */}
        <div className="mt-6 sm:mt-8 animate-smooth-title">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase leading-none tracking-[0.38em] text-white">
            KAI<span className="text-[#FF6B00] ml-3">MASTERY</span>
          </h1>
        </div>
      </div>

      {/* 3. Bottom Smooth Continue Trigger */}
      <div className="relative z-20 pb-4">
        {onComplete ? (
          <button
            type="button"
            onClick={handleStart}
            className="py-3 px-8 rounded-full border border-[#FF6B00]/40 bg-[#FF6B00]/15 hover:bg-[#FF6B00]/30 active:scale-95 text-[#FF6B00] text-xs font-black uppercase tracking-[0.25em] shadow-lg shadow-[#FF6B00]/20 transition-all cursor-pointer animate-in fade-in slide-in-from-bottom-4 duration-700 delay-1000"
          >
            START ASSESSMENT →
          </button>
        ) : (
          <div className="text-[10px] uppercase font-bold tracking-[0.3em] text-white/30">
            TAP TO REPLAY
          </div>
        )}
      </div>
    </div>
  );
};
