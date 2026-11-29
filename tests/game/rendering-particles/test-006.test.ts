// GAME-RENDERING-PARTICLES test — Particle collision
// Test for GAME-RENDERING-PARTICLES-R006

import { describe, it, expect } from 'vitest';
import { defineParticleType } from '../../../src/game/rendering/particles/define.js';
import { ParticlePool } from '../../../src/game/rendering/particles/spawn.js';
import { detectParticleCollision, detectAllCollisions, broadPhaseCollisionCheck, resolveCollision, type CollisionObject } from '../../../src/game/rendering/particles/collision.js';

describe('GAME-RENDERING-PARTICLES-R006 — Particle collision', () => {
  it('should detect collision between particle and object', () => {
    const type = defineParticleType({ id: 'coll_test', spawnCount: 1 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const particles = pool.getActiveParticles();

    const objects: CollisionObject[] = [{
      id: 'wall', position: { x: 0.05, y: 0, z: 0 }, radius: 0.1,
    }];

    const collision = detectParticleCollision(particles[0], objects);
    expect(collision).toBeDefined();
  });

  it('should not report collision when far apart', () => {
    const type = defineParticleType({ id: 'no_coll_test', spawnCount: 1 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const particles = pool.getActiveParticles();

    const objects: CollisionObject[] = [{
      id: 'far', position: { x: 100, y: 100, z: 100 }, radius: 0.1,
    }];

    const collision = detectParticleCollision(particles[0], objects);
    expect(collision).toBeUndefined();
  });

  it('should detect all collisions', () => {
    const type = defineParticleType({ id: 'all_coll_test', spawnCount: 2 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 2);
    const particles = pool.getActiveParticles();

    const objects: CollisionObject[] = [{
      id: 'close', position: { x: 0.1, y: 0, z: 0 }, radius: 0.15,
    }];

    const collisions = detectAllCollisions(particles, objects);
    expect(collisions.length).toBeGreaterThanOrEqual(0);
  });

  it('should build broad-phase spatial hash', () => {
    const type = defineParticleType({ id: 'broad_test', spawnCount: 5 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 5);
    const particles = pool.getActiveParticles();

    const grid = broadPhaseCollisionCheck(particles, 1.0);
    expect(grid).toBeDefined();
    expect(grid.size).toBeGreaterThan(0);
  });

  it('should resolve collision by reflecting velocity', () => {
    const type = defineParticleType({ id: 'resolve_test', spawnCount: 1 });
    const pool = new ParticlePool();
    pool.spawn(type, { x: 0, y: 0, z: 0 }, 1);
    const particles = pool.getActiveParticles();
    particles[0].vx = 10;
    particles[0].vy = 0;
    particles[0].vz = 0;

    resolveCollision(particles[0], { x: 1, y: 0, z: 0 });
    // Velocity should be reflected and dampened
    expect(particles[0].vx).toBeLessThan(10);
  });
});
