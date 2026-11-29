// GAME-RENDERING-PARTICLES test — Render particles
// Test for GAME-RENDERING-PARTICLES-R004

import { describe, it, expect } from 'vitest';
import { defineParticleType } from '../../../src/game/rendering/particles/define.js';
import { ParticlePool } from '../../../src/game/rendering/particles/spawn.js';
import { sortParticlesBackToFront, generateParticleVertices, batchRenderParticles, getRenderVertexCount } from '../../../src/game/rendering/particles/render.js';

describe('GAME-RENDERING-PARTICLES-R004 — Particle rendering', () => {
  it('should sort particles back to front', () => {
    const type = defineParticleType({ id: 'sort_test', spawnCount: 3 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 3);
    const particles = pool.getActiveParticles();

    const sorted = sortParticlesBackToFront(particles, { x: 0, y: 0, z: 10 });
    expect(sorted.length).toBe(3);
  });

  it('should generate vertex data for a particle', () => {
    const type = defineParticleType({ id: 'vertex_test', spawnCount: 1, baseSize: 0.2 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const verts = generateParticleVertices(pool.getActiveParticles()[0], { x: 0, y: 0, z: 10 });
    expect(verts.length).toBe(4); // One quad
  });

  it('should batch render particles', () => {
    const type = defineParticleType({ id: 'batch_test', spawnCount: 4 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 4);
    const batch = batchRenderParticles(pool.getActiveParticles(), { x: 0, y: 0, z: 10 });
    expect(batch.count).toBe(4);
    expect(batch.vertices.length).toBe(4 * 4 * 3); // 4 particles * 4 verts * xyz
  });

  it('should return correct vertex count', () => {
    const count = getRenderVertexCount(10);
    expect(count).toBe(40);
  });
});
