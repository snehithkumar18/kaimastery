import React, { useState } from 'react';
import { audioEngine } from '../lib/audioEngine';

interface OpeningScreenProps {
  onComplete?: () => void;
}

export const OpeningScreen: React.FC<OpeningScreenProps> = ({ onComplete }) => {
  const [animationKey, setAnimationKey] = useState(0);

  const handleReplay = () => {
    setAnimationKey((prev) => prev + 1);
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

  return (
    <div
      onClick={handleReplay}
      className="fixed inset-0 w-screen h-screen bg-[#000000] text-white flex flex-col items-center justify-center select-none cursor-pointer overflow-hidden z-50"
      title="Click anywhere to replay animation"
    >
      {/* 1. Subtle Ambient Energy Aura (Pure Visual Atmosphere) */}
      <div
        key={`glow-${animationKey}`}
        className="absolute w-[360px] h-[360px] sm:w-[500px] sm:h-[500px] bg-[#FF6B00]/20 rounded-full blur-[140px] pointer-events-none animate-ambient-glow"
      />

      {/* 2. Opening Content Container */}
      <div
        key={`content-${animationKey}`}
        className="relative z-10 flex flex-col items-center text-center px-4"
      >
        {/* Smooth In Logo */}
        <div className="w-56 h-56 sm:w-72 sm:h-72 md:w-80 md:h-80 flex items-center justify-center animate-smooth-logo">
          <img
            src="/logos/kai_planche_official_orange.png"
            alt="KAI Planche Logo"
            className="w-full h-full object-contain filter drop-shadow-[0_0_30px_rgba(255,107,0,0.45)]"
          />
        </div>

        {/* Smooth In KAI MASTERY Text Only (Zero other text) */}
        <div className="mt-6 sm:mt-8 animate-smooth-title">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase leading-none tracking-[0.38em] text-white">
            KAI<span className="text-[#FF6B00] ml-3">MASTERY</span>
          </h1>
        </div>
      </div>
    </div>
  );
};
