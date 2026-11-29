// GAME-RENDERING-PARTICLES-R005 — Particle destruction
// spec: GAME-RENDERING-PARTICLES-R005

import { type Particle } from './spawn.js';

/** Destruction strategy. */
export const DestructionStrategy = {
  /** Remove immediately from array. */
  Immediate: 0,
  /** Mark inactive, compact later. */
  Deferred: 1,
} as const;
export type DestructionStrategy = (typeof DestructionStrategy)[keyof typeof DestructionStrategy];

/** Destruction stats. */
export interface DestructionStats {
  /** Particles removed. */
  removed: number;
  /** Particles marked inactive. */
  inactive: number;
  /** Particles remaining active. */
  remaining: number;
}

let _strategy: DestructionStrategy = DestructionStrategy.Deferred;

/**
 * Destroy all particles that have expired (lifetime reached 0).
 * @param particles - Particle pool.
 * @returns Destruction stats.
 */
export function destroyDeadParticles(particles: Particle[]): DestructionStats {
  if (_strategy === DestructionStrategy.Immediate) {
    return destroyImmediate(particles);
  }
  return destroyDeferred(particles);
}

/**
 * Destroy a single particle.
 * @param particles - Particle pool.
 * @param particleId - Particle ID to destroy.
 * @returns True if the particle was found and destroyed.
 */
export function destroyParticle(
  particles: Particle[],
  particleId: string,
): boolean {
  const idx = particles.findIndex((p) => p.id === particleId);
  if (idx === -1) return false;
  particles.splice(idx, 1);
  return true;
}

/**
 * Destroy all particles in a pool.
 * @param particles - Particle pool.
 * @returns Number of particles destroyed.
 */
export function destroyAllParticles(particles: Particle[]): number {
  const count = particles.length;
  particles.length = 0;
  return count;
}

/**
 * Remove dead particles immediately (compacting the array).
 */
function destroyImmediate(particles: Particle[]): DestructionStats {
  const before = particles.length;
  const idx = particles.findIndex((p) => p.active === false);

  if (idx === -1) {
    return { removed: 0, inactive: 0, remaining: before };
  }

  // Compact: swap last with dead, pop
  let removed = 0;
  let writeIdx = 0;
  for (let readIdx = 0; readIdx < particles.length; readIdx++) {
    if (particles[readIdx].active) {
      if (writeIdx !== readIdx) {
        particles[writeIdx] = particles[readIdx];
      }
      writeIdx++;
    } else {
      particles[readIdx].active = false;
      removed++;
    }
  }

  particles.length = writeIdx;

  return {
    removed,
    inactive: 0,
    remaining: particles.length,
  };
}

/**
 * Mark dead particles as inactive without compaction.
 */
function destroyDeferred(particles: Particle[]): DestructionStats {
  let inactive = 0;

  for (const particle of particles) {
    if (!particle.active) {
      inactive++;
      continue;
    }

    if (particle.lifeRemaining <= 0) {
      particle.active = false;
      inactive++;
    }
  }

  return {
    removed: 0,
    inactive,
    remaining: particles.length - inactive,
  };
}

/**
 * Set the destruction strategy.
 * @param strategy - Strategy to use.
 */
export function setDestructionStrategy(strategy: DestructionStrategy): void {
  _strategy = strategy;
}

/**
 * Get the current destruction strategy.
 */
export function getDestructionStrategy(): DestructionStrategy {
  return _strategy;
}
