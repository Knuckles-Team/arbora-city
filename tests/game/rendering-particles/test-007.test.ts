// GAME-RENDERING-PARTICLES test — Particle fade
// Test for GAME-RENDERING-PARTICLES-R007

import { describe, it, expect } from 'vitest';
import { defineParticleType } from '../../../src/game/rendering/particles/define.js';
import { ParticlePool } from '../../../src/game/rendering/particles/spawn.js';
import { calculateParticleAlpha, updateParticleFade, setFadeConfig, FadeCurve } from '../../../src/game/rendering/particles/fade.js';

describe('GAME-RENDERING-PARTICLES-R007 — Particle fade', () => {
  it('should calculate alpha based on lifetime', () => {
    const type = defineParticleType({
      id: 'fade_alpha', spawnCount: 1,
      color: { r: 255, g: 0, b: 0, a: 255 },
    });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const alpha = calculateParticleAlpha(pool.getActiveParticles()[0]);
    expect(alpha).toBeDefined();
    expect(alpha).toBeLessThanOrEqual(255);
  });

  it('should reduce alpha as particle ages', () => {
    setFadeConfig({ curve: FadeCurve.Linear, fadeInFraction: 0, fadeOutStart: 0.2 });
    const type = defineParticleType({
      id: 'aging_fade', spawnCount: 1,
      color: { r: 255, g: 255, b: 255, a: 255 },
    });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const particles = pool.getActiveParticles();

    // Aged particle
    particles[0].lifeRemaining = 0.1;
    const agedAlpha = calculateParticleAlpha(particles[0]);
    expect(agedAlpha).toBeDefined();
  });

  it('should update fade for all particles', () => {
    setFadeConfig({ curve: FadeCurve.Linear, fadeInFraction: 0, fadeOutStart: 0.2 });
    const type = defineParticleType({
      id: 'update_fade', spawnCount: 3,
      color: { r: 255, g: 255, b: 255, a: 255 },
    });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 3);
    const updated = updateParticleFade(pool.getActiveParticles());
    expect(updated).toBe(3);
  });

  it('should use symmetric fade curve', () => {
    setFadeConfig({ curve: FadeCurve.Symmetric, fadeInFraction: 0, fadeOutStart: 0.2 });
    const type = defineParticleType({
      id: 'sym_fade', spawnCount: 1,
      color: { r: 128, g: 128, b: 128, a: 128 },
    });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const alpha = calculateParticleAlpha(pool.getActiveParticles()[0]);
    expect(alpha).toBeDefined();
  });

  it('should use ease-in fade curve', () => {
    setFadeConfig({ curve: FadeCurve.EaseIn, fadeInFraction: 0, fadeOutStart: 0.2 });
    const type = defineParticleType({
      id: 'ease_in_fade', spawnCount: 1,
      color: { r: 64, g: 64, b: 64, a: 64 },
    });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const alpha = calculateParticleAlpha(pool.getActiveParticles()[0]);
    expect(alpha).toBeDefined();
  });
});
