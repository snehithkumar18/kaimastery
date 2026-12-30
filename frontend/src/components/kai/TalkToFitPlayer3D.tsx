import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { ExercisePlayer, type Sex } from '../../lib/talktofit';
import {
  loadTalkToFitSubset,
  getPreferred3DSex,
  setPreferred3DSex,
  subscribe3DSex,
  type TalkToFitEntry
} from '../../lib/talktofitMap';

interface TalkToFitPlayer3DProps {
  /** KAI Mastery exercise or stretch ID (must exist in TALKTOFIT_IDS). */
  kaiId: string;
  /** Compact hides scrubber/mistake controls for inline cards; full shows all TalktoFit options. */
  compact?: boolean;
  /** Tailwind height class for the 3D canvas stage. */
  heightClass?: string;
}

const SPEEDS = [0.5, 1, 1.5] as const;

export const TalkToFitPlayer3D: React.FC<TalkToFitPlayer3DProps> = ({
  kaiId,
  compact = false,
  heightClass = 'h-72 sm:h-80',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerRef = useRef<ExercisePlayer | null>(null);

  const [sex, setSex] = useState<Sex>(() => getPreferred3DSex());
  const [entry, setEntry] = useState<TalkToFitEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [frame, setFrame] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);
  const [selectedMuscle, setSelectedMuscle] = useState(0);
  const [activeMistakeId, setActiveMistakeId] = useState<string | null>(null);
  const [showWrongForm, setShowWrongForm] = useState(true);

  // Sync male/female switch across all mounted 3D players
  useEffect(() => subscribe3DSex(setSex), []);

  // Init Three.js ExercisePlayer once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const player = new ExercisePlayer(canvas, {
      data: '/talktofit',
      accent: 0xed1c24, // KAI Mastery crimson accent for active muscles
      background: 0xffffff,
      onFrame: (f) => setFrame(f),
      onMuscle: (m) => setSelectedMuscle(m),
    });
    playerRef.current = player;
    return () => {
      player.dispose();
      playerRef.current = null;
    };
  }, []);

  // Load clip whenever exercise ID or Male/Female switches
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    setSelectedMuscle(0);
    setActiveMistakeId(null);
    setShowWrongForm(true);

    loadTalkToFitSubset()
      .then(async (subset) => {
        if (cancelled) return;
        const found = subset[kaiId];
        if (!found) {
          setLoadError('3D clip not found');
          setIsLoading(false);
          return;
        }
        setEntry(found);
        const player = playerRef.current;
        if (!player) return;
        const opacity = found.muscles.map((m) => m.share);
        const ok = await player.load(found.ttfId, sex, opacity);
        if (!cancelled && ok) {
          player.speed = speed;
          if (!isPlaying) player.pause();
          setTotalFrames(player.frames || found.frames);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Could not load 3D animation');
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kaiId, sex]);

  const handleToggleSex = (next: Sex) => {
    if (next === sex) return;
    setPreferred3DSex(next);
    setSex(next);
  };

  const handleTogglePlay = () => {
    const p = playerRef.current;
    if (!p) return;
    if (isPlaying) {
      p.pause();
      setIsPlaying(false);
    } else {
      p.play();
      setIsPlaying(true);
    }
  };

  const handleSpeedChange = (next: number) => {
    setSpeed(next);
    if (playerRef.current) playerRef.current.speed = next;
  };

  const handleSeek = (nextFrame: number) => {
    setFrame(nextFrame);
    playerRef.current?.seek(nextFrame);
  };

  const handleSelectMuscle = (index: number) => {
    const next = selectedMuscle === index ? 0 : index;
    setSelectedMuscle(next);
    setActiveMistakeId(null);
    playerRef.current?.compare(null);
    playerRef.current?.select(next);
  };

  const handleSelectMistake = (mistakeId: string, wrong = true) => {
    const m = entry?.mistakes.find((x) => x.id === mistakeId);
    if (!m) return;
    setActiveMistakeId(mistakeId);
    setShowWrongForm(wrong);
    setSelectedMuscle(0);
    playerRef.current?.compare({ id: m.id, region: m.region }, wrong);
  };

  const handleClearMistake = () => {
    setActiveMistakeId(null);
    playerRef.current?.compare(null);
  };

  const handleResetView = async () => {
    const p = playerRef.current;
    if (!p || !entry) return;
    setActiveMistakeId(null);
    setSelectedMuscle(0);
    await p.load(entry.ttfId, sex, entry.muscles.map((m) => m.share));
    p.speed = speed;
    if (!isPlaying) p.pause();
  };

  return (
    <div className="w-full bg-white space-y-2.5 select-none">
      {/* 360° Interactive WebGL Stage */}
      <div className={`relative w-full ${heightClass} bg-white rounded-2xl overflow-hidden border border-slate-100`}>
        <canvas
          ref={canvasRef}
          className="w-full h-full block touch-none cursor-grab active:cursor-grabbing"
        />

        {/* Top-Left: 360° Badge + Reset View */}
        <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
          <span className="px-2 py-1 rounded-full bg-white/90 backdrop-blur-xs border border-slate-200 text-[10px] font-extrabold text-slate-700 shadow-2xs">
            360° 3D
          </span>
          <button
            type="button"
            onClick={handleResetView}
            title="Reset 3D camera"
            aria-label="Reset 3D camera"
            className="w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs border border-slate-200 text-slate-600 hover:text-[#ED1C24] flex items-center justify-center shadow-2xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Top-Right: Male / Female Body Switcher */}
        <div className="absolute top-2.5 right-2.5 z-10 flex items-center bg-slate-100/95 backdrop-blur-xs border border-slate-200 rounded-full p-0.5 shadow-2xs">
          <button
            type="button"
            onClick={() => handleToggleSex('male')}
            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold transition-all cursor-pointer ${
              sex === 'male'
                ? 'bg-[#111111] text-white shadow-xs'
                : 'text-slate-600 hover:text-black'
            }`}
          >
            ♂ Male
          </button>
          <button
            type="button"
            onClick={() => handleToggleSex('female')}
            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold transition-all cursor-pointer ${
              sex === 'female'
                ? 'bg-[#ED1C24] text-white shadow-xs'
                : 'text-slate-600 hover:text-black'
            }`}
          >
            ♀ Female
          </button>
        </div>

        {/* Subtle drag hint */}
        {!isLoading && !loadError && (
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-white/85 border border-slate-200/80 text-[10px] font-semibold text-slate-500">
            Drag to rotate 360° • Tap muscle to highlight
          </div>
        )}

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-white/85 flex flex-col items-center justify-center gap-2 z-20">
            <Loader2 className="w-6 h-6 text-[#ED1C24] animate-spin" />
            <span className="text-[11px] font-bold text-slate-500">Loading 3D model...</span>
          </div>
        )}

        {loadError && (
          <div className="absolute inset-0 bg-white flex items-center justify-center text-xs font-bold text-red-500 z-20">
            {loadError}
          </div>
        )}
      </div>

      {/* Full Interactive Controls (Play/Pause, Scrubber, Speed, Muscles, Mistakes) */}
      {!compact && entry && (
        <div className="space-y-2.5 px-0.5">
          {/* Play/Pause + Scrubber + Speed */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0 cursor-pointer hover:bg-black"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white ml-0.5" />}
            </button>

            <input
              type="range"
              min={0}
              max={Math.max(1, totalFrames - 1)}
              value={Math.min(frame, Math.max(0, totalFrames - 1))}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="Scrub animation frame"
              className="flex-1 accent-[#ED1C24] h-1.5 cursor-pointer"
            />

            <div className="flex items-center gap-0.5 shrink-0">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSpeedChange(s)}
                  className={`px-1.5 py-1 rounded-lg text-[10px] font-extrabold cursor-pointer ${
                    speed === s ? 'bg-[#ED1C24] text-white' : 'text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          {/* Muscle Highlight / Isolation Pills */}
          {entry.muscles.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => handleSelectMuscle(0)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 border cursor-pointer ${
                  selectedMuscle === 0 && !activeMistakeId
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                All Muscles
              </button>
              {entry.muscles.map((m, idx) => (
                <button
                  key={`${m.name}-${idx}`}
                  type="button"
                  onClick={() => handleSelectMuscle(idx + 1)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 border cursor-pointer ${
                    selectedMuscle === idx + 1
                      ? 'bg-[#ED1C24] text-white border-[#ED1C24]'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-red-300'
                  }`}
                >
                  {m.name} ({Math.round(m.share * 100)}%)
                </button>
              ))}
            </div>
          )}

          {/* Common Mistakes vs Correct Form Toggle */}
          {entry.mistakes.length > 0 && (
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  Form Check (Wrong vs Good)
                </span>
                {activeMistakeId && (
                  <button
                    type="button"
                    onClick={handleClearMistake}
                    className="text-[10px] font-bold text-slate-500 hover:text-black cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {entry.mistakes.map((mk) => {
                  const active = activeMistakeId === mk.id;
                  return (
                    <button
                      key={mk.id}
                      type="button"
                      onClick={() => handleSelectMistake(mk.id, active ? !showWrongForm : true)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border flex items-center gap-1 cursor-pointer transition-all ${
                        active && showWrongForm
                          ? 'bg-red-600 text-white border-red-600'
                          : active && !showWrongForm
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {active && !showWrongForm ? (
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                      )}
                      <span>{mk.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeMistakeId && (
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleSelectMistake(activeMistakeId, true)}
                    className={`py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer ${
                      showWrongForm
                        ? 'bg-red-600 text-white'
                        : 'bg-white text-red-600 border border-red-200'
                    }`}
                  >
                    ✗ Wrong Form
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectMistake(activeMistakeId, false)}
                    className={`py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer ${
                      !showWrongForm
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    ✓ Good Form
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
