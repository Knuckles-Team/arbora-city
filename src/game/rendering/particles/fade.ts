// GAME-RENDERING-PARTICLES-R007 — Particle fade over lifetime
// spec: GAME-RENDERING-PARTICLES-R007

import { type Particle } from './spawn.js';

/** Fade curve type. */
export const FadeCurve = {
  /** Linear fade. */
  Linear: 0,
  /** Fade in quickly, out slowly (ease-in). */
  EaseIn: 1,
  /** Fade in slowly, out quickly (ease-out). */
  EaseOut: 2,
  /** Fade in and out symmetrically. */
  Symmetric: 3,
} as const;
export type FadeCurve = (typeof FadeCurve)[keyof typeof FadeCurve];

/** Fade configuration. */
export interface FadeConfig {
  /** Fade curve type. */
  curve: FadeCurve;
  /** Fade-in duration as fraction of lifetime (0-1). */
  fadeInFraction: number;
  /** Fade-out start as fraction of lifetime (0-1). */
  fadeOutStart: number;
}

const DEFAULT_CONFIG: FadeConfig = {
  curve: FadeCurve.Linear,
  fadeInFraction: 0.0,
  fadeOutStart: 0.2,
};

let _config: FadeConfig = { ...DEFAULT_CONFIG };

/**
 * Calculate alpha for a particle based on its remaining lifetime.
 * @param particle - The particle.
 * @returns Alpha value (0-255).
 */
export function calculateParticleAlpha(particle: Particle): number {
  const totalLife = particle.maxLife;
  const remaining = particle.lifeRemaining;
  const fraction = remaining / totalLife; // 1.0 = born, 0.0 = dead

  switch (_config.curve) {
    case FadeCurve.Linear:
      return lerp(
        particle.type.color.a,
        0,
        smoothstep(_config.fadeOutStart, 1.0, fraction),
      );
    case FadeCurve.EaseIn:
      return lerp(
        particle.type.color.a,
        0,
        easeIn(fraction, _config.fadeOutStart),
      );
    case FadeCurve.EaseOut:
      return lerp(
        particle.type.color.a,
        0,
        easeOut(fraction, _config.fadeOutStart),
      );
    case FadeCurve.Symmetric:
      return lerp(
        particle.type.color.a,
        0,
        symmetricFade(fraction),
      );
    default:
      return lerp(particle.type.color.a, 0, 1 - fraction);
  }
}

/**
 * Update alpha for all particles in place.
 * @param particles - Particles to update.
 * @returns Number of particles updated.
 */
export function updateParticleFade(particles: Particle[]): number {
  let updated = 0;

  for (const particle of particles) {
    if (!particle.active) continue;
    particle.alpha = calculateParticleAlpha(particle);
    updated++;
  }

  return updated;
}

/**
 * Fade a particle's color by multiplying its alpha.
 * @param particle - Particle to fade.
 * @param factor - Fade factor (0-1).
 */
export function fadeParticle(particle: Particle, factor: number): void {
  particle.alpha = Math.round(particle.type.color.a * factor);
}

/**
 * Set the fade configuration.
 * @param config - New configuration.
 */
export function setFadeConfig(config: Partial<FadeConfig>): void {
  _config = { ..._config, ...config };
}

/**
 * Get the current fade configuration.
 */
export function getFadeConfig(): FadeConfig {
  return { ..._config };
}

// --- Helpers ---

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeIn(t: number, fadeStart: number): number {
  if (t > fadeStart) return 0;
  return smoothstep(0, fadeStart, 1 - t);
}

function easeOut(t: number, fadeStart: number): number {
  if (t > fadeStart) return 0;
  const localT = (1 - t) / fadeStart;
  return smoothstep(0, 1, localT);
}

function symmetricFade(t: number): number {
  // Peak at fadeOutStart, then linear fade out
  if (t >= 1 - _config.fadeOutStart) return 1;
  const range = 1 - _config.fadeOutStart;
  return clamp(t / range, 0, 1);
}
