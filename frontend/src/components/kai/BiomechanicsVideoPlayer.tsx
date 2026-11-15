import React, { useState, useRef } from 'react';
import { Play, Maximize2, Gauge, Volume2, VolumeX, Eye } from 'lucide-react';

interface BiomechanicsVideoPlayerProps {
  videoSrc?: string;
  posterSrc?: string;
  skillName: string;
  formCue?: string;
  className?: string;
}

export const BiomechanicsVideoPlayer: React.FC<BiomechanicsVideoPlayerProps> = ({
  videoSrc = '/videos/demo_movement.mp4',
  posterSrc,
  skillName,
  formCue = 'Drive from lats, keep elbows tucked at 45°',
  className = 'w-full h-56'
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isSlowMo, setIsSlowMo] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasError, setHasError] = useState(false);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const toggleSlowMo = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      const nextSlowMo = !isSlowMo;
      videoRef.current.playbackRate = nextSlowMo ? 0.5 : 1.0;
      setIsSlowMo(nextSlowMo);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div
      onClick={togglePlay}
      className={`relative rounded-3xl overflow-hidden bg-slate-950 border border-purple-200/80 shadow-md cursor-pointer group select-none ${
        isFullscreen
          ? 'fixed inset-4 z-50 h-auto max-h-[90vh] my-auto'
          : className
      }`}
    >
      {!hasError ? (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={posterSrc}
          loop
          autoPlay
          muted={isMuted}
          playsInline
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        posterSrc ? (
          <img src={posterSrc} alt={skillName} className="w-full h-full object-contain p-2" />
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400 text-xs font-bold">
            Anime Form Video Preview
          </div>
        )
      )}

      {/* Subtle Dark Gradient Vignette for Readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

      {/* Top HUD Badges */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-auto">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[10px] font-extrabold uppercase tracking-wider">
          <Eye className="w-3 h-3 text-[#22C55E]" />
          <span>Kai Video Biomechanics</span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Slow Motion 0.5x Toggle */}
          <button
            onClick={toggleSlowMo}
            title="Toggle 0.5x Slow-Motion for form check"
            className={`px-2.5 py-1 rounded-full text-[10px] font-black border transition-all ${
              isSlowMo
                ? 'bg-[#7C3AED] text-white border-purple-300 shadow-md shadow-purple-500/30'
                : 'bg-black/60 backdrop-blur-md text-white/90 border-white/20 hover:bg-black/80'
            }`}
          >
            <span className="flex items-center gap-1">
              <Gauge className="w-3 h-3" />
              {isSlowMo ? '0.5x SLOW' : '1.0x'}
            </span>
          </button>

          {/* Mute Button */}
          <button
            onClick={toggleMute}
            className="w-7 h-7 rounded-full bg-black/60 backdrop-blur-md text-white/90 border border-white/20 flex items-center justify-center hover:bg-black/80 transition-all"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Fullscreen Expand */}
          <button
            onClick={toggleFullscreen}
            className="w-7 h-7 rounded-full bg-black/60 backdrop-blur-md text-white/90 border border-white/20 flex items-center justify-center hover:bg-black/80 transition-all"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Center Play/Pause Indicator (Shown when paused) */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
          <div className="w-14 h-14 rounded-full bg-black/70 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-xl">
            <Play className="w-6 h-6 fill-white ml-0.5" />
          </div>
        </div>
      )}

      {/* Bottom Subtitle / Form Cue Pill */}
      <div className="absolute bottom-2.5 left-3 right-3 z-10 pointer-events-none">
        <div className="bg-black/70 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-2xl flex items-center justify-between">
          <span className="text-[11px] font-bold text-white truncate mr-2">
            💡 {formCue}
          </span>
          <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500 text-white flex-shrink-0">
            Form Cue
          </span>
        </div>
      </div>

    </div>
  );
};
