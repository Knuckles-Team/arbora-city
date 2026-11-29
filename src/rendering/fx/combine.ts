// GAME-RENDERING-FX-R007 — Effect combining
// Combine all active post-processing effects.

import { applyBloomToBuffer } from './bloom.js';
import { applyMotionBlurToBuffer, velocityFromRotationDelta } from './blur.js';
import { applyDOFToBuffer } from './dof.js';
import { applyColorGradingToBuffer } from './grading.js';
import { applyVignetteToBuffer } from './vignette.js';
import { applyChromaticAberrationToBuffer } from './aberration.js';

import { getBloomIntensity } from '../bloom/intensity.js';
import { getBloomThreshold, evaluateBloom } from '../bloom/threshold.js';
import { getColorIntensity } from '../color-grade/intensity.js';
import { getDOFFocalDistance, computeBlurFactor } from '../depth-focus/focal.js';
import { getDOFAperture } from '../depth-focus/aperture.js';

/** Effect flag for each post-processing effect. */
export interface EffectFlags {
  bloom: boolean;
  motionBlur: boolean;
  dof: boolean;
  colorGrading: boolean;
  vignette: boolean;
  chromaticAberration: boolean;
}

/**
 * Combined effect processing result.
 */
export interface EffectResult {
  /** Final pixel buffer. */
  buffer: Uint8Array;
  /** Effects that were applied. */
  applied: string[];
  /** Total processing time in ms. */
  elapsedMs: number;
}

/** Default active effect flags. */
const DEFAULT_FLAGS: EffectFlags = {
  bloom: true,
  motionBlur: true,
  dof: true,
  colorGrading: true,
  vignette: true,
  chromaticAberration: true,
};

let _flags: EffectFlags = { ...DEFAULT_FLAGS };

/**
 * Set all effect flags at once.
 */
export function setAllEffects(flags: EffectFlags): void {
  _flags = { ...flags };
}

/**
 * Get the current effect flags.
 */
export function getEffectFlags(): EffectFlags {
  return { ..._flags };
}

/**
 * Apply all active effects to the source buffer in order.
 * @param source - Original RGBA buffer.
 * @param previous - Previous frame buffer (for motion blur).
 * @param depths - Depth buffer for DOF.
 * @param rotX - Camera X rotation change (for velocity).
 * @param rotY - Camera Y rotation change (for velocity).
 * @param sceneId - Scene identifier for color grading.
 * @returns Effect result with final buffer.
 */
export function applyAllEffects(
  source: Uint8Array,
  previous: Uint8Array,
  depths: number[],
  rotX: number,
  rotY: number,
  sceneId: string = 'default',
): EffectResult {
  let buffer = new Uint8Array(source);
  const applied: string[] = [];
  const startTime = performance.now?.() ?? 0;

  const velocity = velocityFromRotationDelta(rotX, rotY);

  if (_flags.bloom) {
    buffer = applyBloomToBuffer(buffer);
    applied.push('bloom');
  }

  if (_flags.motionBlur && previous.length === source.length) {
    buffer = applyMotionBlurToBuffer(buffer, previous, velocity);
    applied.push('motionBlur');
  }

  if (_flags.dof) {
    buffer = applyDOFToBuffer(buffer, depths);
    applied.push('dof');
  }

  if (_flags.colorGrading) {
    buffer = applyColorGradingToBuffer(buffer, sceneId);
    applied.push('colorGrading');
  }

  if (_flags.vignette) {
    buffer = applyVignetteToBuffer(buffer, source.length / 4, 1);
    applied.push('vignette');
  }

  if (_flags.chromaticAberration) {
    buffer = applyChromaticAberrationToBuffer(buffer, source.length / 4, 1);
    applied.push('chromaticAberration');
  }

  const elapsedMs = (performance.now?.() ?? 0) - startTime;

  return { buffer, applied, elapsedMs };
}

/**
 * Get the list of available effects.
 */
export function getAvailableEffects(): string[] {
  return ['bloom', 'motionBlur', 'dof', 'colorGrading', 'vignette', 'chromaticAberration'];
}
