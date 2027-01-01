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
  one_arm_pullup: 'pull-ups',
  archer_pullup: 'archer-pull-up',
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
      const targetFrame = Math.max(0, Math.floor(shared.player.frames * 0.25));
      shared.player.seek(targetFrame);
      shared.player.renderNow();
      const url = shared.canvas.toDataURL('image/png');
      if (url && url.startsWith('data:image/png')) {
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
 * Renders a crisp static pose snapshot of the TalkToFit 3D workout character
 * using a single shared offscreen WebGL context (cached per exercise + sex).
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

  if (cacheKey !== prevKey) {
    setPrevKey(cacheKey);
    setSrc(thumbCache.get(cacheKey) ?? null);
  }

  useEffect(() => subscribe3DSex(setSex), []);

  useEffect(() => {
    if (thumbCache.has(cacheKey)) return;
    let cancelled = false;
    renderTalkToFitThumb(ttfId, sex).then((url) => {
      if (!cancelled && url) setSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [ttfId, sex, cacheKey]);

  if (!src) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-300" aria-label={alt}>
        <Dumbbell className="w-5 h-5" />
      </div>
    );
  }

  return <img src={src} alt={alt} loading="lazy" className={className} />;
};
