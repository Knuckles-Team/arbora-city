// GAME-PHYSICS-PARTICLE test — Particle lifecycle management
// Test for GAME-PHYSICS-PARTICLE-R004

import { describe, it, expect } from 'vitest';
import {
  ParticlePool,
  ParticleDefinition,
  createParticle,
  updateLifecycles,
  removeInactiveParticles,
  resetParticle,
  countActiveParticles,
  findParticle,
} from '../../src/physics/particle/lifecycle.ts';

describe('GAME-PHYSICS-PARTICLE-R004 — Particle lifecycle', () => {
  it('should create a particle with default properties', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const particle = createParticle(pool, 1, 2, 3, 5.0);

    expect(particle.id).toBeDefined();
    expect(particle.id).toContain('particle_');
    expect(particle.x).toBe(1);
    expect(particle.y).toBe(2);
    expect(particle.z).toBe(3);
    expect(particle.vx).toBe(0);
    expect(particle.vy).toBe(0);
    expect(particle.vz).toBe(0);
    expect(particle.radius).toBe(0.1);
    expect(particle.mass).toBe(1);
    expect(particle.lifetime).toBe(5.0);
    expect(particle.age).toBe(0);
    expect(particle.active).toBe(true);
  });

  it('should support user data on creation', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const particle = createParticle(pool, 0, 0, 0, 1.0, { color: 'red', size: 2 });
    expect(particle.userData).toEqual({ color: 'red', size: 2 });
  });

  it('should increment nextId for each particle', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const p1 = createParticle(pool, 0, 0, 0, 1.0);
    const p2 = createParticle(pool, 1, 1, 1, 1.0);
    expect(p2.id).not.toBe(p1.id);
    expect(Number.parseInt(p2.id.split('_')[1])).toBe(Number.parseInt(p1.id.split('_')[1]) + 1);
  });

  it('should age particles and mark them inactive', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    createParticle(pool, 0, 0, 0, 0.05);
    createParticle(pool, 1, 1, 1, 10.0);

    expect(countActiveParticles(pool)).toBe(2);
    updateLifecycles(pool);

    // First particle is now 0.016s old, still alive (0.016 < 0.05)
    // Second particle is still alive
    expect(countActiveParticles(pool)).toBe(2);

    // Manually advance age
    const particles = Array.from(pool.particles.values());
    particles[0].age = 0.1; // Now over lifetime 0.05
    updateLifecycles(pool);
    expect(countActiveParticles(pool)).toBe(1);
  });

  it('should not age inactive particles', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    createParticle(pool, 0, 0, 0, 0.001);
    const particles = Array.from(pool.particles.values());
    particles[0].active = false;
    particles[0].age = 5;

    updateLifecycles(pool);
    expect(particles[0].age).toBe(5); // Should not increase
    expect(particles[0].active).toBe(false);
  });

  it('should remove inactive particles from pool', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const p1 = createParticle(pool, 0, 0, 0, 0.001);
    const p2 = createParticle(pool, 1, 1, 1, 0.001);
    const p3 = createParticle(pool, 2, 2, 2, 10.0);

    p1.active = false;
    p2.active = false;

    const removed = removeInactiveParticles(pool);
    expect(removed).toBe(2);
    expect(pool.particles.size).toBe(1);
    expect(pool.particles.has(p3.id)).toBe(true);
  });

  it('should return zero removed for all active', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    createParticle(pool, 0, 0, 0, 10.0);
    createParticle(pool, 1, 1, 1, 10.0);

    const removed = removeInactiveParticles(pool);
    expect(removed).toBe(0);
    expect(pool.particles.size).toBe(2);
  });

  it('should reset a particle for rebirth', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const particle = createParticle(pool, 5, 10, 15, 3.0);
    particle.age = 2.0;
    particle.active = false;

    resetParticle(particle, 5.0);

    expect(particle.age).toBe(0);
    expect(particle.lifetime).toBe(5.0);
    expect(particle.active).toBe(true);
    // Position, velocity preserved
    expect(particle.x).toBe(5);
    expect(particle.y).toBe(10);
  });

  it('should count active particles correctly', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    createParticle(pool, 0, 0, 0, 5.0);
    createParticle(pool, 1, 1, 1, 5.0);
    createParticle(pool, 2, 2, 2, 5.0);

    // Manually deactivate one
    const particles = Array.from(pool.particles.values());
    particles[1].active = false;

    expect(countActiveParticles(pool)).toBe(2);
  });

  it('should find active particle by ID', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const particle = createParticle(pool, 0, 0, 0, 5.0);
    const found = findParticle(pool, particle.id);
    expect(found).toBeDefined();
    expect(found!.id).toBe(particle.id);
  });

  it('should return undefined for inactive particle', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const particle = createParticle(pool, 0, 0, 0, 5.0);
    particle.active = false;
    const found = findParticle(pool, particle.id);
    expect(found).toBeUndefined();
  });

  it('should return undefined for non-existent ID', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const found = findParticle(pool, 'particle_99999');
    expect(found).toBeUndefined();
  });

  it('should handle empty pool operations', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };

    expect(countActiveParticles(pool)).toBe(0);
    expect(removeInactiveParticles(pool)).toBe(0);
    expect(findParticle(pool, 'any')).toBeUndefined();
  });
});
