import type { KeypointName, Keypoints } from './types';

/**
 * Exponential Moving Average (EMA) keypoint filter ported from TRAINR AI
 * to smooth frame-to-frame jitter without adding latency.
 */
export class KeypointSmoother {
  private prevKeypoints: Keypoints | null = null;
  private readonly alpha: number;

  constructor(alpha = 0.65) {
    this.alpha = alpha;
  }

  smoothKeypoints(newKeypoints: Keypoints): Keypoints {
    if (!this.prevKeypoints) {
      this.prevKeypoints = newKeypoints;
      return newKeypoints;
    }

    const smoothed = {} as Keypoints;
    for (const name of Object.keys(newKeypoints) as KeypointName[]) {
      const curr = newKeypoints[name];
      const prev = this.prevKeypoints[name];
      if (!curr || !prev) {
        smoothed[name] = curr;
        continue;
      }
      smoothed[name] = {
        x: this.alpha * curr.x + (1 - this.alpha) * prev.x,
        y: this.alpha * curr.y + (1 - this.alpha) * prev.y,
        visibility: curr.visibility,
      };
    }

    this.prevKeypoints = smoothed;
    return smoothed;
  }

  reset(): void {
    this.prevKeypoints = null;
  }
}
