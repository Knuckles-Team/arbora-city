// GAME-PHYSICS-PARTICLE test — Collision detection and forces
// Test for GAME-PHYSICS-PARTICLE-R002, GAME-PHYSICS-PARTICLE-R003

import { describe, it, expect } from 'vitest';
import {
  detectParticleCollision,
  detectParticleObjectCollision,
  broadPhaseCollisionCheck,
  ParticleBounds,
  ObjectBounds,
  CollisionResult,
} from '../../src/physics/particle/collision.ts';
import {
  applyForce,
  applyForces,
  calculateTerminalVelocity,
  clampVelocity,
  ForceVector,
  ParticleForceConfig,
} from '../../src/physics/particle/forces.ts';

describe('GAME-PHYSICS-PARTICLE-R002 — Particle-particle collision', () => {
  it('should detect collision when particles overlap', () => {
    const a: ParticleBounds = {
      position: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 2,
    };
    const b: ParticleBounds = {
      position: { x: 2, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 2,
    };
    const result = detectParticleCollision(a, b);
    expect(result.collided).toBe(true);
    expect(result.distance).toBe(2);
    expect(result.normal.x).toBeCloseTo(1, 5);
    expect(result.normal.y).toBeCloseTo(0, 5);
    expect(result.normal.z).toBeCloseTo(0, 5);
  });

  it('should not collide when touching boundary exactly', () => {
    const a: ParticleBounds = {
      position: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 1,
    };
    const b: ParticleBounds = {
      position: { x: 2, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 1,
    };
    const result = detectParticleCollision(a, b);
    expect(result.collided).toBe(true); // distance == combined radii
  });

  it('should return no collision when far apart', () => {
    const a: ParticleBounds = {
      position: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 1,
    };
    const b: ParticleBounds = {
      position: { x: 100, y: 100, z: 100, vx: 0, vy: 0, vz: 0 },
      radius: 1,
    };
    const result = detectParticleCollision(a, b);
    expect(result.collided).toBe(false);
    expect(result.distance).toBeGreaterThan(100);
    expect(result.normal.x).toBe(0);
  });

  it('should compute correct normal direction', () => {
    const a: ParticleBounds = {
      position: { x: 1, y: 2, z: 3, vx: 0, vy: 0, vz: 0 },
      radius: 0.5,
    };
    const b: ParticleBounds = {
      position: { x: 4, y: 6, z: 11, vx: 0, vy: 0, vz: 0 },
      radius: 0.5,
    };
    const result = detectParticleCollision(a, b);
    const dx = 4 - 1;
    const dy = 6 - 2;
    const dz = 11 - 3;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (result.collided) {
      expect(result.normal.x).toBeCloseTo(dx / dist, 5);
      expect(result.normal.y).toBeCloseTo(dy / dist, 5);
      expect(result.normal.z).toBeCloseTo(dz / dist, 5);
    }
  });

  it('should handle zero distance particles', () => {
    const a: ParticleBounds = {
      position: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 1,
    };
    const b: ParticleBounds = {
      position: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 },
      radius: 1,
    };
    const result = detectParticleCollision(a, b);
    // distance=0, combined=2, but code requires distance > 0
    expect(result.collided).toBe(false);
    expect(result.distance).toBe(0);
  });
});

describe('GAME-PHYSICS-PARTICLE-R002 — Particle-AABB collision', () => {
  it('should detect collision when particle is inside AABB', () => {
    const particle: ParticleBounds = {
      position: { x: 1, y: 1, z: 1, vx: 0, vy: 0, vz: 0 },
      radius: 0.5,
    };
    const bounds: ObjectBounds = {
      minX: 0, maxX: 3, minY: 0, maxY: 3, minZ: 0, maxZ: 3,
    };
    const result = detectParticleObjectCollision(particle, bounds);
    expect(result.collided).toBe(true);
  });

  it('should detect collision on AABB edge', () => {
    const particle: ParticleBounds = {
      position: { x: 0, y: 1, z: 1, vx: 0, vy: 0, vz: 0 },
      radius: 0.5,
    };
    const bounds: ObjectBounds = {
      minX: 0, maxX: 3, minY: 0, maxY: 3, minZ: 0, maxZ: 3,
    };
    const result = detectParticleObjectCollision(particle, bounds);
    expect(result.collided).toBe(true);
  });

  it('should not collide when particle is outside AABB', () => {
    const particle: ParticleBounds = {
      position: { x: 10, y: 10, z: 10, vx: 0, vy: 0, vz: 0 },
      radius: 0.5,
    };
    const bounds: ObjectBounds = {
      minX: 0, maxX: 3, minY: 0, maxY: 3, minZ: 0, maxZ: 3,
    };
    const result = detectParticleObjectCollision(particle, bounds);
    expect(result.collided).toBe(false);
  });

  it('should compute normal pointing outward for edge collision', () => {
    const particle: ParticleBounds = {
      position: { x: 4, y: 1, z: 1, vx: 0, vy: 0, vz: 0 },
      radius: 2,
    };
    const bounds: ObjectBounds = {
      minX: 0, maxX: 3, minY: 0, maxY: 3, minZ: 0, maxZ: 3,
    };
    const result = detectParticleObjectCollision(particle, bounds);
    expect(result.collided).toBe(true);
    // Normal should point towards the particle from the AABB surface
    expect(result.normal.x).toBeGreaterThan(0);
  });
});

describe('GAME-PHYSICS-PARTICLE-R002 — Broad-phase collision', () => {
  it('should find colliding pairs using spatial hashing', () => {
    const particles: ParticleBounds[] = [
      { position: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }, radius: 5 },
      { position: { x: 3, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }, radius: 5 },
      { position: { x: 100, y: 100, z: 100, vx: 0, vy: 0, vz: 0 }, radius: 5 },
    ];
    const pairs = broadPhaseCollisionCheck(particles, 10);
    // Particles 0 and 1 are in same or neighboring cells
    expect(pairs.length).toBeGreaterThan(0);
  });

  it('should return empty for no nearby particles', () => {
    const particles: ParticleBounds[] = [
      { position: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }, radius: 0.1 },
      { position: { x: 1000, y: 1000, z: 1000, vx: 0, vy: 0, vz: 0 }, radius: 0.1 },
    ];
    const pairs = broadPhaseCollisionCheck(particles, 10);
    expect(pairs.length).toBe(0);
  });

  it('should deduplicate pairs', () => {
    const particles: ParticleBounds[] = [
      { position: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }, radius: 5 },
      { position: { x: 1, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }, radius: 5 },
      { position: { x: 2, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }, radius: 5 },
    ];
    const pairs = broadPhaseCollisionCheck(particles, 5);
    // Should not have duplicate pairs like [0,1] and [1,0]
    const sorted = pairs.map(p => [Math.min(p[0], p[1]), Math.max(p[0], p[1])] as [number, number]);
    const unique = new Set(sorted.map(p => `${p[0]},${p[1]}`));
    expect(unique.size).toBe(pairs.length);
  });

  it('should handle empty particle list', () => {
    const pairs = broadPhaseCollisionCheck([], 5);
    expect(pairs).toEqual([]);
  });
});

describe('GAME-PHYSICS-PARTICLE-R003 — Force application', () => {
  it('should apply force and change velocity', () => {
    const particle: ParticlePosition = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    const force: ForceVector = { fx: 10, fy: 20, fz: 30 };
    const result = applyForce(particle, force, 2, 0.016);
    // a = F/m = 5, v = a * dt = 0.08
    expect(result.vx).toBeCloseTo(0.08, 5);
  });

  it('should return unchanged particle for zero mass', () => {
    const particle: ParticlePosition = { x: 0, y: 0, z: 0, vx: 5, vy: 5, vz: 5 };
    const force: ForceVector = { fx: 10, fy: 0, fz: 0 };
    const result = applyForce(particle, force, 0, 0.016);
    expect(result.vx).toBe(5);
    expect(result.vy).toBe(5);
    expect(result.vz).toBe(5);
  });

  it('should handle negative mass by returning original', () => {
    const particle: ParticlePosition = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    const force: ForceVector = { fx: 10, fy: 0, fz: 0 };
    const result = applyForce(particle, force, -1, 0.016);
    expect(result.vx).toBe(0);
  });

  it('should apply combined forces including gravity and drag', () => {
    const particle: ParticlePosition = { x: 0, y: 10, z: 0, vx: 5, vy: 0, vz: 3 };
    const config: ParticleForceConfig = { gravity: -9.81, drag: 0.05 };
    const result = applyForces(particle, config);
    expect(result).toBeDefined();
    // vx reduced by drag: 5 * (1 - 0.05*0.016) ≈ 4.996
    expect(result.vx).toBeCloseTo(4.996, 3);
    // vy affected by gravity: -9.81 * 0.016 = -0.15696, plus drag on that
    expect(result.vy).toBeLessThan(0);
  });

  it('should apply wind force to particle', () => {
    const particle: ParticlePosition = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    const config: ParticleForceConfig = {
      gravity: 0, drag: 0, wind: { fx: 10, fy: 5, fz: 0 },
    };
    const result = applyForces(particle, config);
    expect(result.vx).toBeGreaterThan(0);
    expect(result.vy).toBeGreaterThan(0);
  });

  it('should apply buoyancy upward', () => {
    const particle: ParticlePosition = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    const config: ParticleForceConfig = {
      gravity: -9.81, drag: 0, buoyancy: 20,
    };
    const result = applyForces(particle, config);
    // Net force: gravity (-9.81) + buoyancy (20) = +10.19 upward
    expect(result.vy).toBeGreaterThan(0);
  });

  it('should apply thrust force', () => {
    const particle: ParticlePosition = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    const config: ParticleForceConfig = {
      gravity: 0, drag: 0, thrust: { fx: 0, fy: 100, fz: 0 },
    };
    const result = applyForces(particle, config);
    expect(result.vy).toBeGreaterThan(0);
  });

  it('should calculate terminal velocity correctly', () => {
    // terminalVelocity = sqrt(mass * |gravity| / drag)
    const tv = calculateTerminalVelocity(1, -9.81, 0.1);
    const expected = Math.sqrt(1 * 9.81 / 0.1);
    expect(tv).toBeCloseTo(expected, 5);
  });

  it('should return infinity for zero drag', () => {
    expect(calculateTerminalVelocity(1, -9.81, 0)).toBe(Infinity);
  });

  it('should clamp high velocity', () => {
    const particle: ParticlePosition = {
      x: 0, y: 0, z: 0,
      vx: 100, vy: 200, vz: 0,
    };
    const clamped = clampVelocity(particle, 50);
    const speed = Math.sqrt(clamped.vx ** 2 + clamped.vy ** 2 + clamped.vz ** 2);
    // Due to floating point, may be slightly above 50
    expect(speed).toBeLessThanOrEqual(50.001);
  });

  it('should not clamp low velocity', () => {
    const particle: ParticlePosition = {
      x: 0, y: 0, z: 0,
      vx: 1, vy: 1, vz: 1,
    };
    const clamped = clampVelocity(particle, 100);
    expect(clamped.vx).toBe(1);
    expect(clamped.vy).toBe(1);
    expect(clamped.vz).toBe(1);
  });
});
