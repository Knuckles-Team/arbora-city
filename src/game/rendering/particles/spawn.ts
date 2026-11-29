// GAME-RENDERING-PARTICLES-R002 — Particle spawning
// spec: GAME-RENDERING-PARTICLES-R002

import { type ParticleTypeDef, ParticleBehavior } from './define.js';

/** A spawned particle instance. */
export interface Particle {
  /** Unique particle ID. */
  id: string;
  /** Particle type. */
  type: ParticleTypeDef;
  /** Current position (world space). */
  x: number; y: number; z: number;
  /** Velocity. */
  vx: number; vy: number; vz: number;
  /** Current lifetime remaining (seconds). */
  lifeRemaining: number;
  /** Maximum lifetime. */
  maxLife: number;
  /** Current alpha (0-255). */
  alpha: number;
  /** Current size. */
  size: number;
  /** Rotation angle (radians). */
  rotation: number;
  /** Whether the particle is alive. */
  active: boolean;
}

/** Particle emitter configuration. */
export interface SpawnConfig {
  /** Position to spawn particles at. */
  position: { x: number; y: number; z: number };
  /** Velocity direction (normalized). */
  direction?: { x: number; y: number; z: number };
  /** Spawn rate (particles per second). */
  spawnRate?: number;
}

/** Pool of particle instances. */
export class ParticlePool {
  private _particles: Particle[] = [];
  private _poolSize: number = 500;
  private _nextId = 0;

  constructor(size?: number) {
    if (size) this._poolSize = size;
  }

  /**
   * Spawn particles from a type at a position.
   * @param type - Particle type definition.
   * @param position - Spawn position.
   * @param count - Number of particles to spawn.
   * @param direction - Optional direction.
   * @returns Array of spawned particles.
   */
  spawn(
    type: ParticleTypeDef,
    position: { x: number; y: number; z: number },
    count: number,
    direction: { x: number; y: number; z: number } = { x: 0, y: 1, z: 0 },
  ): Particle[] {
    const spawned: Particle[] = [];
    const actualCount = Math.min(count, type.spawnCount, this._poolSize - this._particles.length);

    for (let i = 0; i < actualCount; i++) {
      // Random angle for spread
      const angle = Math.random() * Math.PI * 2;
      const spread = 0.3; // spread factor
      const velMin = type.velocityRange.min;
      const velMax = type.velocityRange.max;
      const velocity = velMin + Math.random() * (velMax - velMin);

      // Adjust direction with spread
      const dx = direction.x + Math.sin(angle) * spread;
      const dy = direction.y + (Math.random() - 0.5) * spread * 2;
      const dz = direction.z + Math.cos(angle) * spread;
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);

      let vfx = 0, vfy = 0, vfz = 0;
      if (len > 0.0001) {
        vfx = dx / len * velocity;
        vfy = dy / len * velocity;
        vfz = dz / len * velocity;
      }

      // Behavior-specific initial velocity adjustments
      switch (type.behavior) {
        case ParticleBehavior.FloatUp:
          vfy = velocity;
          break;
        case ParticleBehavior.FallDown:
          vfy = -velocity;
          break;
        case ParticleBehavior.Burst:
          vfx = Math.sin(angle) * velocity;
          vfy = Math.cos(angle) * velocity;
          vfz = (Math.random() - 0.5) * velocity;
          break;
      }

      const particle: Particle = {
        id: `p_${++this._nextId}`,
        type,
        x: position.x + (Math.random() - 0.5) * 0.05,
        y: position.y + (Math.random() - 0.5) * 0.05,
        z: position.z + (Math.random() - 0.5) * 0.05,
        vx: vfx,
        vy: vfy,
        vz: vfz,
        lifeRemaining: type.lifetime,
        maxLife: type.lifetime,
        alpha: type.color.a,
        size: type.baseSize,
        rotation: Math.random() * Math.PI * 2,
        active: true,
      };

      this._particles.push(particle);
      spawned.push(particle);
    }

    return spawned;
  }

  /**
   * Get all active particles.
   */
  getActiveParticles(): Particle[] {
    return this._particles.filter((p) => p.active);
  }

  /**
   * Get the current particle count.
   */
  get particleCount(): number {
    return this._particles.filter((p) => p.active).length;
  }
}
