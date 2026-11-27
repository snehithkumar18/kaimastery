import React, { useState, useEffect } from 'react';
import { RotateCcw, Check, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { audioEngine } from '../lib/audioEngine';

interface LogoIntroShowcaseProps {
  onSelectLogo?: (logoId: string, colorVariant: string) => void;
  onExit?: () => void;
}

export const LogoIntroShowcase: React.FC<LogoIntroShowcaseProps> = ({ onSelectLogo, onExit }) => {
  const [selectedPose, setSelectedPose] = useState<'planche' | 'handstand'>('planche');
  const [colorMode, setColorMode] = useState<'white' | 'orange' | 'amber'>('orange');
  const [animationKey, setAnimationKey] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const replayAnimation = () => {
    setAnimationKey((prev) => prev + 1);
    if (soundEnabled) {
      setTimeout(() => audioEngine.playTone(280, 0.12, 'triangle'), 100);
      setTimeout(() => audioEngine.playTone(440, 0.18, 'sawtooth'), 550);
      setTimeout(() => audioEngine.playSuccessFanfare(), 1100);
    }
  };

  useEffect(() => {
    replayAnimation();
  }, [selectedPose, colorMode]);

  // Image source mappings based on selection
  const getImageSrc = () => {
    const base = selectedPose === 'planche' ? 'kai_planche_press' : 'kai_onearm_handstand';
    if (colorMode === 'white') {
      return `/logos/${base}_white_on_black.png`;
    }
    if (colorMode === 'orange') {
      return `/logos/${base}_orange_on_black.png`;
    }
    return `/logos/${base}_orange_glow.png`;
  };

  const currentPoseLabel = selectedPose === 'planche' ? 'Parallette Planche' : 'One-Arm Handstand';
  const currentColorLabel = colorMode === 'white' ? 'Pure White' : colorMode === 'orange' ? 'Vibrant Orange' : 'Flame Amber';

  return (
    <div className="min-h-screen w-full flex flex-col justify-between font-sans bg-[#000000] text-white select-none relative overflow-hidden">
      
      {/* 1. TOP HEADER & AUDIO CONTROLS */}
      <header className="p-4 border-b border-white/10 bg-black/70 backdrop-blur-md flex items-center justify-between z-20">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full animate-pulse ${colorMode === 'white' ? 'bg-white shadow-[0_0_8px_#fff]' : 'bg-[#FF6B00] shadow-[0_0_8px_#FF6B00]'}`} />
          <span className="font-black text-sm tracking-widest uppercase">
            KAI MASTERY • INTRO CINEMA
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold flex items-center gap-1 transition-all"
            title="Toggle Sound"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-black transition-all"
            >
              Exit
            </button>
          )}
        </div>
      </header>

      {/* 2. MAIN CINEMATIC ANIMATION STAGE */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        
        {/* Dynamic Glow Aura */}
        <div 
          className={`absolute w-[460px] h-[460px] rounded-full blur-[150px] pointer-events-none transition-all duration-700 ${
            colorMode === 'white' 
              ? 'bg-white/10' 
              : colorMode === 'orange' 
              ? 'bg-[#FF6B00]/25' 
              : 'bg-[#FF8800]/30'
          }`} 
        />

        <div key={animationKey} className="flex flex-col items-center text-center relative z-10 animate-in fade-in zoom-in-95 duration-500">
          
          {/* Animated Silhouette Container */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            
            {/* Outer Shockwave Ring */}
            <div 
              className={`absolute inset-0 rounded-full border-2 animate-ping duration-1000 pointer-events-none ${
                colorMode === 'white' ? 'border-white/30' : 'border-[#FF6B00]/40'
              }`} 
            />
            <div 
              className={`absolute inset-3 rounded-full border pointer-events-none ${
                colorMode === 'white' ? 'border-white/20' : 'border-[#FF6B00]/25'
              }`} 
            />

            {/* Silhouette Image Render */}
            <img 
              src={getImageSrc()} 
              alt={currentPoseLabel}
              className="w-full h-full object-contain filter drop-shadow-[0_0_24px_rgba(255,107,0,0.35)] animate-in zoom-in-50 duration-700"
            />
          </div>

          {/* Title & Tagline Reveal */}
          <div className="mt-8 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-500">
            <h1 className="text-3xl sm:text-5xl font-black tracking-[0.3em] uppercase leading-none">
              KAI<span className={`ml-2 transition-colors duration-300 ${colorMode === 'white' ? 'text-white' : 'text-[#FF6B00]'}`}>MASTERY</span>
            </h1>
            <div className="flex items-center justify-center gap-3 mt-3.5 text-xs font-black tracking-[0.28em] text-slate-400 uppercase">
              <span>DEFY GRAVITY</span>
              <span>•</span>
              <span className={colorMode === 'orange' ? 'text-[#FF6B00]' : 'text-white'}>BODYWEIGHT MASTERY</span>
            </div>
          </div>
        </div>

        {/* Replay Floating Button */}
        <button
          type="button"
          onClick={replayAnimation}
          className="mt-10 py-2.5 px-6 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold flex items-center gap-2 shadow-2xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${colorMode === 'white' ? 'text-white' : 'text-[#FF6B00]'}`} />
          <span>Replay Intro Animation</span>
        </button>
      </main>

      {/* 3. CONTROLS: POSE & COLOR SELECTION */}
      <footer className="p-5 border-t border-white/10 bg-black/80 backdrop-blur-md z-20">
        <div className="max-w-xl mx-auto space-y-4">
          
          {/* Row 1: Pose Chooser */}
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-slate-400 block text-center mb-2">
              1. Choose Calisthenics Silhouette
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedPose('planche')}
                className={`py-3 px-4 rounded-2xl border flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                  selectedPose === 'planche'
                    ? 'border-[#FF6B00] bg-[#FF6B00]/15 text-white shadow-lg shadow-[#FF6B00]/20 font-black'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                <span className="text-lg">⚡</span>
                <div className="text-left">
                  <div className="text-xs font-extrabold">Parallette Planche</div>
                  <div className="text-[10px] text-slate-400">Horizontal Power</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPose('handstand')}
                className={`py-3 px-4 rounded-2xl border flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                  selectedPose === 'handstand'
                    ? 'border-[#FF6B00] bg-[#FF6B00]/15 text-white shadow-lg shadow-[#FF6B00]/20 font-black'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                <span className="text-lg">🖐️</span>
                <div className="text-left">
                  <div className="text-xs font-extrabold">One-Arm Handstand</div>
                  <div className="text-[10px] text-slate-400">Vertical Balance</div>
                </div>
              </button>
            </div>
          </div>

          {/* Row 2: Color Palette Chooser */}
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-slate-400 block text-center mb-2">
              2. Choose Silhouette Color (On Pure Black)
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setColorMode('white')}
                className={`py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  colorMode === 'white'
                    ? 'border-white bg-white/20 text-white font-black ring-2 ring-white/30'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-white border border-slate-300" />
                <span className="text-xs font-bold">White</span>
              </button>

              <button
                type="button"
                onClick={() => setColorMode('orange')}
                className={`py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  colorMode === 'orange'
                    ? 'border-[#FF6B00] bg-[#FF6B00]/25 text-white font-black ring-2 ring-[#FF6B00]/40'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-[#FF6B00]" />
                <span className="text-xs font-bold">Orange</span>
              </button>

              <button
                type="button"
                onClick={() => setColorMode('amber')}
                className={`py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  colorMode === 'amber'
                    ? 'border-[#FFA000] bg-[#FFA000]/25 text-white font-black ring-2 ring-[#FFA000]/40'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FFA000]" />
                <span className="text-xs font-bold">Flame Glow</span>
              </button>
            </div>
          </div>

          {/* Confirm Button */}
          {onSelectLogo && (
            <button
              type="button"
              onClick={() => onSelectLogo(selectedPose, colorMode)}
              className="w-full py-3.5 rounded-2xl bg-[#FF6B00] hover:bg-[#e05e00] active:scale-98 text-black font-black text-xs uppercase tracking-wider shadow-lg shadow-[#FF6B00]/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Select {currentPoseLabel} ({currentColorLabel}) For Official App Intro</span>
            </button>
          )}

        </div>
      </footer>
    </div>
  );
};
