// GAME-RENDERING-MOTIONBLUR-R003 — Motion blur rendering
// spec: GAME-RENDERING-MOTIONBLUR-R003

import { getMotionBlurIntensity } from './intensity.js';
import { type CameraMotion } from './vector.js';

/** Motion blur quality settings. */
export const MotionBlurQuality = {
  Low: 1,
  Medium: 2,
  High: 4,
} as const;
export type MotionBlurQuality = (typeof MotionBlurQuality)[keyof typeof MotionBlurQuality];

/** Render result for motion blur. */
export interface MotionBlurResult {
  /** Final pixel buffer. */
  buffer: Uint8Array;
  /** Quality level used. */
  quality: MotionBlurQuality;
  /** Processing time in ms. */
  elapsedMs: number;
}

let _quality: MotionBlurQuality = MotionBlurQuality.Medium;

/**
 * Apply motion blur to the render buffer.
 * Uses a directional blur based on motion vectors.
 * @param source - Current frame RGBA buffer.
 * @param previous - Previous frame RGBA buffer.
 * @param cameraMotion - Camera motion state.
 * @param width - Render width in pixels.
 * @param height - Render height in pixels.
 * @returns Rendered buffer with motion blur applied.
 */
export function renderMotionBlur(
  source: Uint8Array,
  previous: Uint8Array,
  cameraMotion: CameraMotion,
  width: number,
  height: number,
): MotionBlurResult {
  const startTime = performance.now();
  const output = new Uint8Array(source.length);

  if (previous.length !== source.length) {
    output.set(source);
    return { buffer: output, quality: _quality, elapsedMs: 0 };
  }

  const intensity = getMotionBlurIntensity();
  if (intensity <= 0) {
    output.set(source);
    return { buffer: output, quality: _quality, elapsedMs: 0 };
  }

  // Calculate motion vectors (sampled at reduced resolution)
  const sampleRate = _quality;
  const sampleWidth = Math.ceil(width / sampleRate);
  const sampleHeight = Math.ceil(height / sampleRate);

  for (let sy = 0; sy < sampleHeight; sy++) {
    for (let sx = 0; sx < sampleWidth; sx++) {
      const px = sx * sampleRate;
      const py = sy * sampleRate;

      // Direct motion vector calculation for performance
      const ndcX = (2 * px - width) / width;
      const ndcY = -(2 * py - height) / height;

      const screenRotX = cameraMotion.rotDeltaY * ndcX * height;
      const screenRotY = cameraMotion.rotDeltaX * ndcY * height;

      const blurX = screenRotX * intensity;
      const blurY = screenRotY * intensity;

      // Apply blur to all pixels in the sample region
      for (let dy = 0; dy < sampleRate; dy++) {
        for (let dx = 0; dx < sampleRate; dx++) {
          const tx = px + dx;
          const ty = py + dy;
          if (tx >= width || ty >= height) continue;

          const srcIdx = (ty * width + tx) * 4;

          // Sample previous frame with offset
          const sampleX = clamp(Math.round(tx - blurX), 0, width - 1);
          const sampleY = clamp(Math.round(ty - blurY), 0, height - 1);
          const prevIdx = (sampleY * width + sampleX) * 4;

          output[srcIdx] = clamp(
            Math.round(source[srcIdx] * (1 - intensity) + previous[prevIdx] * intensity),
            0, 255,
          );
          output[srcIdx + 1] = clamp(
            Math.round(source[srcIdx + 1] * (1 - intensity) + previous[prevIdx + 1] * intensity),
            0, 255,
          );
          output[srcIdx + 2] = clamp(
            Math.round(source[srcIdx + 2] * (1 - intensity) + previous[prevIdx + 2] * intensity),
            0, 255,
          );
          output[srcIdx + 3] = source[srcIdx + 3];
        }
      }
    }
  }

  const elapsedMs = (performance.now()) - startTime;

  return { buffer: output, quality: _quality, elapsedMs };
}

/**
 * Set the motion blur quality level.
 * @param quality - Quality level.
 */
export function setMotionBlurQuality(quality: MotionBlurQuality): void {
  _quality = quality;
}

/**
 * Get the current quality setting.
 */
export function getMotionBlurQuality(): MotionBlurQuality {
  return _quality;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
