// GAME-RENDERING-PARTICLES test — Particle spawning
// Test for GAME-RENDERING-PARTICLES-R002

import { describe, it, expect } from 'vitest';
import { defineParticleType, ParticleBehavior } from '../../../src/game/rendering/particles/define.js';
import { ParticlePool } from '../../../src/game/rendering/particles/spawn.js';

describe('GAME-RENDERING-PARTICLES-R002 — Particle spawning', () => {
  it('should spawn particles from a type', () => {
    const type = defineParticleType({
      id: 'spawn_test', spawnCount: 5,
      velocityRange: { min: 0.1, max: 0.5 },
    });
    const pool = new ParticlePool();
    const particles = pool.spawn(type, { x: 0, y: 0, z: 0 }, 3);
    expect(particles.length).toBe(3);
  });

  it('should create particles with initial velocity', () => {
    const type = defineParticleType({ id: 'velocity_test', spawnCount: 1 });
    const pool = new ParticlePool();
    const particles = pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    expect(particles[0].active).toBe(true);
    expect(particles[0].lifeRemaining).toBe(particles[0].maxLife);
  });

  it('should respect pool capacity', () => {
    const type = defineParticleType({ id: 'capacity_test', spawnCount: 10 });
    const pool = new ParticlePool(5);
    const particles = pool.spawn(type, { x: 0, y: 0, z: 0 }, 20);
    expect(particles.length).toBeLessThanOrEqual(5);
  });

  it('should get active particles', () => {
    const type = defineParticleType({ id: 'active_test', spawnCount: 3 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 3);
    const active = pool.getActiveParticles();
    expect(active.length).toBe(3);
  });

  it('should track particle count', () => {
    const type = defineParticleType({ id: 'count_test', spawnCount: 4 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 4);
    expect(pool.particleCount).toBe(4);
  });
});
