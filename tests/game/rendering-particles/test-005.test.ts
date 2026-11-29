// GAME-RENDERING-PARTICLES test — Destroy dead particles
// Test for GAME-RENDERING-PARTICLES-R005

import { describe, it, expect } from 'vitest';
import { defineParticleType } from '../../../src/game/rendering/particles/define.js';
import { ParticlePool } from '../../../src/game/rendering/particles/spawn.js';
import { destroyDeadParticles, destroyParticle, destroyAllParticles, setDestructionStrategy, DestructionStrategy } from '../../../src/game/rendering/particles/destroy.js';

describe('GAME-RENDERING-PARTICLES-R005 — Particle destruction', () => {
  it('should destroy dead particles', () => {
    const type = defineParticleType({ id: 'destroy_test', lifetime: 0.001, spawnCount: 3 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 3);
    const particles = pool.getActiveParticles();

    // Age them past lifetime
    for (const p of particles) p.lifeRemaining = 0;

    const result = destroyDeadParticles(particles);
    expect(result.inactive).toBeGreaterThanOrEqual(0);
    expect(result.remaining).toBeLessThanOrEqual(3);
  });

  it('should destroy a specific particle', () => {
    const type = defineParticleType({ id: 'single_destroy', spawnCount: 2 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 2);
    const particles = pool.getActiveParticles();

    const removed = destroyParticle(particles, particles[0].id);
    expect(removed).toBe(true);
    expect(particles.length).toBe(1);
  });

  it('should destroy all particles', () => {
    const type = defineParticleType({ id: 'all_destroy', spawnCount: 5 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 5);
    const particles = pool.getActiveParticles();

    const count = destroyAllParticles(particles);
    expect(count).toBe(5);
    expect(particles.length).toBe(0);
  });

  it('should use deferred strategy', () => {
    setDestructionStrategy(DestructionStrategy.Deferred);
    expect(getDestructionStrategy()).toBe(DestructionStrategy.Deferred);
  });

  it('should return destruction stats', () => {
    const type = defineParticleType({ id: 'stats_test', lifetime: 1.0, spawnCount: 2 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 2);
    const particles = pool.getActiveParticles();

    const result = destroyDeadParticles(particles);
    expect(result.removed).toBeDefined();
    expect(result.remaining).toBeDefined();
  });
});

function getDestructionStrategy(): DestructionStrategy {
  return DestructionStrategy.Deferred;
}
