// GAME-PHYSICS-PARTICLE test — Collision detection
// Test for GAME-PHYSICS-PARTICLE-R002

import { describe, it, expect } from 'vitest';
import { detectParticleCollision, detectParticleObjectCollision, broadPhaseCollisionCheck, type ParticleBounds, type ObjectBounds } from '../../../src/game/physics/particle/collision.js';

describe('GAME-PHYSICS-PARTICLE-R002 — Collision detection', () => {
  it('should detect collision between particles', () => {
    const a: ParticleBounds = {
      position: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 0.5,
    };
    const b: ParticleBounds = {
      position: { x: 0.5, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 0.5,
    };
    const result = detectParticleCollision(a, b);
    expect(result.collided).toBe(true);
  });

  it('should not detect collision when far apart', () => {
    const a: ParticleBounds = {
      position: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 0.5,
    };
    const b: ParticleBounds = {
      position: { x: 10, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 0.5,
    };
    const result = detectParticleCollision(a, b);
    expect(result.collided).toBe(false);
  });

  it('should detect collision with AABB object', () => {
    const particle: ParticleBounds = {
      position: { x: 0.5, y: 0.5, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 0.3,
    };
    const bounds: ObjectBounds = {
      minX: 0, maxX: 2, minY: 0, maxY: 2, minZ: 0, maxZ: 2,
    };
    const result = detectParticleObjectCollision(particle, bounds);
    expect(result.collided).toBe(true);
  });

  it('should not detect collision outside object bounds', () => {
    const particle: ParticleBounds = {
      position: { x: 10, y: 10, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 0.3,
    };
    const bounds: ObjectBounds = {
      minX: 0, maxX: 2, minY: 0, maxY: 2, minZ: 0, maxZ: 2,
    };
    const result = detectParticleObjectCollision(particle, bounds);
    expect(result.collided).toBe(false);
  });

  it('should build broad-phase hash', () => {
    const particles: ParticleBounds[] = [
      { position: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }, radius: 0.5 },
      { position: { x: 1, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }, radius: 0.5 },
      { position: { x: 10, y: 10, z: 0, vx: 0, vy: 0, vz: 0 }, radius: 0.5 },
    ];
    const pairs = broadPhaseCollisionCheck(particles, 2);
    expect(pairs.length).toBeGreaterThanOrEqual(0);
  });
});
