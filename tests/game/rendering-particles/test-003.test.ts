// GAME-RENDERING-PARTICLES test — Update particles
// Test for GAME-RENDERING-PARTICLES-R003

import { describe, it, expect } from 'vitest';
import { defineParticleType, ParticleBehavior } from '../../../src/game/rendering/particles/define.js';
import { ParticlePool } from '../../../src/game/rendering/particles/spawn.js';
import { updateParticles, clampParticlePositions } from '../../../src/game/rendering/particles/update.js';

describe('GAME-RENDERING-PARTICLES-R003 — Particle update', () => {
  it('should update particle positions', () => {
    const type = defineParticleType({ id: 'update_test', spawnCount: 2 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 2);
    const particles = pool.getActiveParticles();

    const config = { deltaTime: 0.016, gravity: 9.81, drag: 0.02 };
    const updated = updateParticles(particles, config);
    expect(updated).toBe(2);
  });

  it('should reduce lifetime each frame', () => {
    const type = defineParticleType({ id: 'life_test', lifetime: 5.0, spawnCount: 1 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const particles = pool.getActiveParticles();

    updateParticles(particles, { deltaTime: 0.016, gravity: 0, drag: 0 });
    expect(particles[0].lifeRemaining).toBeLessThan(5.0);
  });

  it('should mark particles dead when lifetime expires', () => {
    const type = defineParticleType({ id: 'dead_test', lifetime: 0.001, spawnCount: 1 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const particles = pool.getActiveParticles();

    updateParticles(particles, { deltaTime: 1.0, gravity: 0, drag: 0 });
    expect(particles[0].active).toBe(false);
  });

  it('should clamp positions to bounds', () => {
    const type = defineParticleType({ id: 'clamp_test', spawnCount: 1 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const particles = pool.getActiveParticles();

    clampParticlePositions(particles, {
      minX: -10, maxX: 10, minY: -10, maxY: 10, minZ: -10, maxZ: 10,
    });

    for (const p of particles) {
      if (p.active) {
        expect(p.x).toBeGreaterThanOrEqual(-10);
        expect(p.x).toBeLessThanOrEqual(10);
      }
    }
  });

  it('should handle zero particles', () => {
    const updated = updateParticles([], { deltaTime: 0.016, gravity: 0, drag: 0 });
    expect(updated).toBe(0);
  });
});
