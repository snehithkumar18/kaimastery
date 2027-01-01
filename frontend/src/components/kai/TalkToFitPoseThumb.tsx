import React, { useEffect, useState } from 'react';
import { Dumbbell } from 'lucide-react';
import { ExercisePlayer, type Sex } from '../../lib/talktofit';
import {
  getPreferred3DSex,
  getTalkToFitId,
  loadTalkToFitSubset,
  subscribe3DSex,
} from '../../lib/talktofitMap';

const EXTRA_THUMB_MAP: Record<string, string> = {
  skin_the_cat: 'back-lever',
  knuckle_pushup: 'push-up',
  two_finger_pushup: 'push-up',
  two_finger_handstand: 'handstand',
};

/** Dynamic movement skills animate smoothly on cards; static holds stay as a single crisp pose. */
const MOVEMENT_TTF_IDS = new Set([
  'push-up',
  'incline-push-up',
  'bodyweight-knee-push-ups',
  'decline-push-up',
  'one-arm-push-up',
  'inverted-row',
  'scapular-pull-up',
  'pull-ups',
  'archer-pull-up',
  'chest-to-bar-pull-up',
  'high-pull-up',
  'negative-pull-up',
  'one-arm-pull-up',
  'muscle-up',
  'one-arm-muscle-up',
  'parallel-bar-dips',
  'straight-bar-dip',
  'bench-dips',
  'pike-push-up',
  'handstand-push-up',
  'wall-hspu',
  'planche-press',
  'tuck-planche-entry',
  'bodyweight-squat',
  'forward-lunge',
  'jump-squats',
  'pistol-squat',
  'single-leg-glute-bridge',
  'seated-wrist-flexor-stretch',
  'seated-thoracic-extension-chest-opener',
  'seated-shoulder-rolls-scapular-retraction',
  'standing-wall-shoulder-opening-stretch',
  'suspension-hamstring-stretch',
  'band-shoulder-dislocates',
]);

function resolveThumbTtfId(kaiId?: string | null): string {
  if (!kaiId) return 'push-up';
  const cleaned = kaiId
    .replace(/^\/poses\//i, '')
    .replace(/\.(jpg|jpeg|png|gif|webp)$/i, '')
    .trim();
  const normalized = cleaned.toLowerCase().replace(/[\s-]+/g, '_');
  return (
    getTalkToFitId(cleaned) ||
    getTalkToFitId(normalized) ||
    EXTRA_THUMB_MAP[cleaned] ||
    EXTRA_THUMB_MAP[normalized] ||
    'push-up'
  );
}

const thumbCache = new Map<string, string[]>();
let sharedPlayer: ExercisePlayer | null = null;
let sharedCanvas: HTMLCanvasElement | null = null;
let renderQueue: Promise<void> = Promise.resolve();

function getSharedPlayer(): { player: ExercisePlayer; canvas: HTMLCanvasElement } | null {
  if (typeof document === 'undefined' || typeof WebGLRenderingContext === 'undefined') {
    return null;
  }
  if (!sharedPlayer || !sharedCanvas) {
    try {
      sharedCanvas = document.createElement('canvas');
      sharedCanvas.width = 160;
      sharedCanvas.height = 160;
      sharedPlayer = new ExercisePlayer(sharedCanvas, {
        data: '/talktofit',
        accent: 0xed1c24,
        background: null,
        preserveDrawingBuffer: true,
      });
      sharedPlayer.pause();
    } catch {
      return null;
    }
  }
  return { player: sharedPlayer, canvas: sharedCanvas };
}

function renderTalkToFitThumb(ttfId: string, sex: Sex): Promise<string[] | null> {
  const key = `${ttfId}:${sex}`;
  const cached = thumbCache.get(key);
  if (cached) return Promise.resolve(cached);

  const task = renderQueue.then(async () => {
    const again = thumbCache.get(key);
    if (again) return again;

    const shared = getSharedPlayer();
    if (!shared) return null;

    try {
      const subset = await loadTalkToFitSubset();
      const matched = Object.values(subset).find((e) => e.ttfId === ttfId);
      const opacity = matched ? matched.muscles.map((m) => m.share) : [0.9];
      await shared.player.load(ttfId, sex, opacity);
      shared.player.pause();

      const total = Math.max(1, shared.player.frames);
      const isMovement = MOVEMENT_TTF_IDS.has(ttfId) && total > 8;
      const ratios = isMovement ? [0, 0.16, 0.32, 0.48, 0.64, 0.8, 0.94] : [0.45];
      const framesOut: string[] = [];

      for (const r of ratios) {
        const targetFrame = Math.min(total - 1, Math.max(0, Math.floor(total * r)));
        shared.player.seek(targetFrame);
        shared.player.renderNow();
        const url = shared.canvas.toDataURL('image/png');
        if (url && url.startsWith('data:image/png')) {
          framesOut.push(url);
        }
      }

      if (framesOut.length > 0) {
        thumbCache.set(key, framesOut);
        return framesOut;
      }
      return null;
    } catch {
      return null;
    }
  });

  renderQueue = task.then(
    () => undefined,
    () => undefined
  );

  return task;
}

interface TalkToFitPoseThumbProps {
  kaiId?: string | null;
  alt: string;
  className?: string;
}

/**
 * Renders the TalkToFit 3D workout character on cards using a single shared offscreen WebGL context.
 * Static holds render a single crisp pose; movement skills animate smoothly through key frames.
 */
export const TalkToFitPoseThumb: React.FC<TalkToFitPoseThumbProps> = ({
  kaiId,
  alt,
  className = 'w-full h-full object-contain',
}) => {
  const ttfId = resolveThumbTtfId(kaiId);
  const [sex, setSex] = useState<Sex>(() => getPreferred3DSex());
  const cacheKey = `${ttfId}:${sex}`;
  const [frames, setFrames] = useState<string[] | null>(() => thumbCache.get(cacheKey) ?? null);
  const [frameIdx, setFrameIdx] = useState(0);
  const [prevKey, setPrevKey] = useState(cacheKey);

  if (cacheKey !== prevKey) {
    setPrevKey(cacheKey);
    setFrames(thumbCache.get(cacheKey) ?? null);
    setFrameIdx(0);
  }

  useEffect(() => subscribe3DSex(setSex), []);

  useEffect(() => {
    if (thumbCache.has(cacheKey)) return;
    let cancelled = false;
    renderTalkToFitThumb(ttfId, sex).then((urls) => {
      if (!cancelled && urls) {
        setFrames(urls);
        setFrameIdx(0);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [ttfId, sex, cacheKey]);

  useEffect(() => {
    if (!frames || frames.length <= 1) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const id = window.setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % frames.length);
    }, 180);
    return () => window.clearInterval(id);
  }, [frames]);

  if (!frames || frames.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-300" aria-label={alt}>
        <Dumbbell className="w-5 h-5" />
      </div>
    );
  }

  const activeSrc = frames[frameIdx % frames.length] || frames[0];
  return <img src={activeSrc} alt={alt} loading="lazy" className={className} />;
};
