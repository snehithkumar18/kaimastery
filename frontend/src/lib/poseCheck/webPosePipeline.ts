import type { KeypointName, Keypoints } from './types';

const LANDMARK_MAP: Record<KeypointName, number> = {
  nose: 0,
  left_shoulder: 11,
  right_shoulder: 12,
  left_elbow: 13,
  right_elbow: 14,
  left_wrist: 15,
  right_wrist: 16,
  left_hip: 23,
  right_hip: 24,
  left_knee: 25,
  right_knee: 26,
  left_ankle: 27,
  right_ankle: 28,
};

const MEDIAPIPE_CAMERA_UTILS_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js';
const MEDIAPIPE_POSE_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js';

function loadScriptOnce(src: string): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

export async function ensureMediaPipePoseLoaded(): Promise<void> {
  await Promise.all([
    loadScriptOnce(MEDIAPIPE_CAMERA_UTILS_URL),
    loadScriptOnce(MEDIAPIPE_POSE_URL),
  ]);
}

export interface PosePipelineCallbacks {
  onKeypoints: (keypoints: Keypoints, timestampMs: number) => void;
  onNoBodyDetected?: () => void;
  onError?: (err: Error) => void;
}

/**
 * Web camera + MediaPipe Pose WASM pipeline ported from TRAINR AI.
 * Runs 100% locally on-device; no video or landmark data leaves the browser.
 */
export class WebPosePipeline {
  private pose: any = null;
  private camera: any = null;
  private videoEl: HTMLVideoElement;
  private callbacks: PosePipelineCallbacks;
  private running = false;
  private rafId: number | null = null;

  constructor(videoEl: HTMLVideoElement, callbacks: PosePipelineCallbacks) {
    this.videoEl = videoEl;
    this.callbacks = callbacks;
  }

  async start(facingMode: 'user' | 'environment' = 'user'): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      this.videoEl.srcObject = stream;
      await this.videoEl.play();

      await ensureMediaPipePoseLoaded();

      if (typeof window !== 'undefined' && (window as any).Pose) {
        this.pose = new (window as any).Pose({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
        });

        this.pose.setOptions({
          modelComplexity: 1,
          smoothLandmarks: true,
          enableSegmentation: false,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        this.pose.onResults((results: any) => this.handleResults(results));

        if ((window as any).Camera) {
          this.camera = new (window as any).Camera(this.videoEl, {
            onFrame: async () => {
              if (this.running && this.pose) {
                await this.pose.send({ image: this.videoEl });
              }
            },
            width: 1280,
            height: 720,
          });
          this.running = true;
          this.camera.start();
          return;
        }
      }

      this.running = true;
      this.startFallbackLoop();
    } catch (err) {
      this.callbacks.onError?.(err as Error);
    }
  }

  private startFallbackLoop(): void {
    const loop = async () => {
      if (!this.running) return;
      if (this.pose && this.videoEl && this.videoEl.readyState >= 2) {
        try {
          await this.pose.send({ image: this.videoEl });
        } catch {
          // ignore transient frame errors
        }
      }
      if (this.running) {
        this.rafId = requestAnimationFrame(loop);
      }
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.camera) {
      try {
        this.camera.stop();
      } catch {
        // ignore
      }
      this.camera = null;
    }
    const stream = this.videoEl.srcObject as MediaStream | null;
    stream?.getTracks().forEach((t) => t.stop());
    this.videoEl.srcObject = null;
  }

  private handleResults(results: any): void {
    if (!results?.poseLandmarks || results.poseLandmarks.length === 0) {
      this.callbacks.onNoBodyDetected?.();
      return;
    }

    const landmarks = results.poseLandmarks;
    const keypoints = {} as Keypoints;
    for (const [name, idx] of Object.entries(LANDMARK_MAP) as [KeypointName, number][]) {
      const lm = landmarks[idx];
      keypoints[name] = lm
        ? { x: lm.x, y: lm.y, visibility: lm.visibility ?? 1.0 }
        : { x: 0, y: 0, visibility: 0 };
    }

    this.callbacks.onKeypoints(keypoints, performance.now());
  }
}
