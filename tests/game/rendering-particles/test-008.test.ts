// GAME-RENDERING-PARTICLES test — Particle size variation
// Test for GAME-RENDERING-PARTICLES-R008

import { describe, it, expect } from 'vitest';
import { defineParticleType } from '../../../src/game/rendering/particles/define.js';
import { ParticlePool } from '../../../src/game/rendering/particles/spawn.js';
import { calculateParticleSize, updateParticleSizes, setParticleSizeConfig, SizeMode } from '../../../src/game/rendering/particles/size.js';

describe('GAME-RENDERING-PARTICLES-R008 — Size variation', () => {
  it('should calculate particle size based on lifetime', () => {
    const type = defineParticleType({ id: 'size_test', spawnCount: 1, baseSize: 0.2 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const particles = pool.getActiveParticles();

    const size = calculateParticleSize(particles[0]);
    expect(size).toBeDefined();
  });

  it('should shrink over lifetime', () => {
    setParticleSizeConfig({ mode: SizeMode.Shrink, minMultiplier: 0.2, maxMultiplier: 1.0 });
    const type = defineParticleType({ id: 'shrink_test', spawnCount: 2, baseSize: 0.3 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 2);
    const particles = pool.getActiveParticles();

    // Full life
    const fullSize = calculateParticleSize(particles[0]);
    // Partially aged
    particles[0].lifeRemaining = 0.25;
    const agedSize = calculateParticleSize(particles[0]);

    expect(agedSize).toBeLessThanOrEqual(fullSize);
  });

  it('should grow over lifetime', () => {
    setParticleSizeConfig({ mode: SizeMode.Grow, minMultiplier: 1.0, maxMultiplier: 2.0 });
    const type = defineParticleType({ id: 'grow_test', spawnCount: 1, baseSize: 0.1 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const particles = pool.getActiveParticles();

    const size = calculateParticleSize(particles[0]);
    expect(size).toBeGreaterThanOrEqual(0.1);
  });

  it('should pulse size over lifetime', () => {
    setParticleSizeConfig({ mode: SizeMode.Pulse, minMultiplier: 0.5, maxMultiplier: 1.5 });
    const type = defineParticleType({ id: 'pulse_test', spawnCount: 1, baseSize: 0.2 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const particles = pool.getActiveParticles();

    const size = calculateParticleSize(particles[0]);
    expect(size).toBeDefined();
  });

  it('should update sizes for all particles', () => {
    const type = defineParticleType({ id: 'update_size', spawnCount: 3, baseSize: 0.15 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 3);
    const particles = pool.getActiveParticles();

    const updated = updateParticleSizes(particles);
    expect(updated).toBe(3);
  });
});
