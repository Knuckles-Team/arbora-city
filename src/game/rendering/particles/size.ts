// GAME-RENDERING-PARTICLES-R008 — Particle size variation
// spec: GAME-RENDERING-PARTICLES-R008

import { type Particle } from './spawn.js';

/** Size variation mode. */
export const SizeMode = {
  /** Constant size. */
  Constant: 0,
  /** Shrink over lifetime. */
  Shrink: 1,
  /** Grow over lifetime. */
  Grow: 2,
  /** Pulse (grow then shrink). */
  Pulse: 3,
} as const;
export type SizeMode = (typeof SizeMode)[keyof typeof SizeMode];

/** Size variation config. */
export interface SizeConfig {
  /** Variation mode. */
  mode: SizeMode;
  /** Minimum size multiplier. */
  minMultiplier: number;
  /** Maximum size multiplier. */
  maxMultiplier: number;
}

const DEFAULT_SIZE_CONFIG: SizeConfig = {
  mode: SizeMode.Shrink,
  minMultiplier: 0.2,
  maxMultiplier: 1.0,
};

let _sizeConfig: SizeConfig = { ...DEFAULT_SIZE_CONFIG };

/**
 * Calculate particle size based on its lifetime and size config.
 * @param particle - The particle.
 * @returns Current size.
 */
export function calculateParticleSize(particle: Particle): number {
  const totalLife = particle.maxLife;
  const remaining = particle.lifeRemaining;
  const fraction = remaining / totalLife; // 1.0 = born, 0.0 = dead

  switch (_sizeConfig.mode) {
    case SizeMode.Constant:
      return particle.type.baseSize;
    case SizeMode.Shrink:
      return lerp(particle.type.baseSize,
        particle.type.baseSize * _sizeConfig.minMultiplier,
        1 - fraction,
      );
    case SizeMode.Grow:
      return lerp(particle.type.baseSize,
        particle.type.baseSize * _sizeConfig.maxMultiplier,
        1 - fraction,
      );
    case SizeMode.Pulse:
      return particle.type.baseSize * (1 + Math.sin(fraction * Math.PI * 2) * 0.3);
    default:
      return particle.type.baseSize;
  }
}

/**
 * Update sizes for all active particles.
 * @param particles - Particles to update.
 * @returns Number updated.
 */
export function updateParticleSizes(particles: Particle[]): number {
  let updated = 0;
  for (const p of particles) {
    if (!p.active) continue;
    p.size = calculateParticleSize(p);
    updated++;
  }
  return updated;
}

/**
 * Set the size variation configuration.
 * @param config - New configuration.
 */
export function setParticleSizeConfig(config: Partial<SizeConfig>): void {
  _sizeConfig = { ..._sizeConfig, ...config };
}

/**
 * Get the current size configuration.
 */
export function getParticleSizeConfig(): SizeConfig {
  return { ..._sizeConfig };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
