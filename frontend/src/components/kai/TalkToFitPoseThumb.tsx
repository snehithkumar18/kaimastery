import React, { useEffect, useRef, useState } from 'react';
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

/** Exact apex/action frame ratio per clip so each card shows the clearest pose. */
const BEST_FRAME_RATIO: Record<string, number> = {
  'push-up': 0.5,
  'incline-push-up': 0.5,
  'bodyweight-knee-push-ups': 0.5,
  'decline-push-up': 0.5,
  'one-arm-push-up': 0.45,
  'inverted-row': 0.5,
  'scapular-pull-up': 0.5,
  'pull-ups': 0.5,
  'archer-pull-up': 0.5,
  'chest-to-bar-pull-up': 0.5,
  'high-pull-up': 0.5,
  'negative-pull-up': 0.35,
  'one-arm-pull-up': 0.5,
  'muscle-up': 0.55,
  'one-arm-muscle-up': 0.55,
  'parallel-bar-dips': 0.5,
  'straight-bar-dip': 0.5,
  'bench-dips': 0.5,
  'pike-push-up': 0.5,
  'handstand-push-up': 0.5,
  'wall-hspu': 0.5,
  'planche-press': 0.5,
  'tuck-planche-entry': 0.65,
  'bodyweight-squat': 0.5,
  'forward-lunge': 0.5,
  'jump-squats': 0.5,
  'pistol-squat': 0.5,
};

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

const thumbCache = new Map<string, string>();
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

function encodeCanvas(canvas: HTMLCanvasElement): string | null {
  const webp = canvas.toDataURL('image/webp', 0.82);
  if (webp && webp.startsWith('data:image/')) return webp;
  const png = canvas.toDataURL('image/png');
  return png && png.startsWith('data:image/') ? png : null;
}

function renderTalkToFitThumb(ttfId: string, sex: Sex): Promise<string | null> {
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
      const ratio = BEST_FRAME_RATIO[ttfId] ?? 0.45;
      const targetFrame = Math.min(total - 1, Math.max(0, Math.floor(total * ratio)));
      shared.player.seek(targetFrame);
      shared.player.renderNow();
      const url = encodeCanvas(shared.canvas);
      await new Promise((resolve) => setTimeout(resolve, 0));

      if (url) {
        thumbCache.set(key, url);
        return url;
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
 * Renders a crisp static apex pose of the TalkToFit 3D workout character on cards
 * using a single shared offscreen WebGL context and lazy IntersectionObserver loading.
 */
export const TalkToFitPoseThumb: React.FC<TalkToFitPoseThumbProps> = ({
  kaiId,
  alt,
  className = 'w-full h-full object-contain',
}) => {
  const ttfId = resolveThumbTtfId(kaiId);
  const [sex, setSex] = useState<Sex>(() => getPreferred3DSex());
  const cacheKey = `${ttfId}:${sex}`;
  const [src, setSrc] = useState<string | null>(() => thumbCache.get(cacheKey) ?? null);
  const [prevKey, setPrevKey] = useState(cacheKey);
  const [isVisible, setIsVisible] = useState(() => typeof IntersectionObserver === 'undefined');
  const containerRef = useRef<HTMLDivElement | null>(null);

  if (cacheKey !== prevKey) {
    setPrevKey(cacheKey);
    setSrc(thumbCache.get(cacheKey) ?? null);
  }

  useEffect(() => subscribe3DSex(setSex), []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: '120px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible || thumbCache.has(cacheKey)) return;
    let cancelled = false;
    renderTalkToFitThumb(ttfId, sex).then((url) => {
      if (!cancelled && url) setSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [isVisible, ttfId, sex, cacheKey]);

  if (!src) {
    return (
      <div
        ref={containerRef}
        className="w-full h-full flex items-center justify-center text-slate-300"
        aria-label={alt}
      >
        <Dumbbell className="w-5 h-5" />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full flex items-center justify-center">
      <img src={src} alt={alt} loading="lazy" className={className} />
    </div>
  );
};
