// GAME-PHYSICS-PARTICLE test — Lifecycle management
// Test for GAME-PHYSICS-PARTICLE-R004

import { describe, it, expect } from 'vitest';
import { type ParticlePool, createParticle, removeInactiveParticles, resetParticle, countActiveParticles, findParticle } from '../../../src/game/physics/particle/lifecycle.js';

describe('GAME-PHYSICS-PARTICLE-R004 — Lifecycle management', () => {
  it('should create a particle', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const particle = createParticle(pool, 1, 2, 3, 5.0);
    expect(particle.id).toBeDefined();
    expect(particle.x).toBe(1);
    expect(particle.y).toBe(2);
    expect(particle.z).toBe(3);
    expect(particle.active).toBe(true);
  });

  it('should remove inactive particles', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const p1 = createParticle(pool, 0, 0, 0, 0.001);
    const p2 = createParticle(pool, 1, 1, 1, 0.001);
    const p3 = createParticle(pool, 2, 2, 2, 10.0);

    // Manually mark first two as inactive to simulate aging
    p1.active = false;
    p2.active = false;

    const removed = removeInactiveParticles(pool);
    expect(removed).toBe(2);
    // p3 should still exist
    expect(findParticle(pool, p3.id)).toBeDefined();
  });

  it('should reset a particle (rebirth)', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const particle = createParticle(pool, 0, 0, 0, 1.0);

    // Manually age the particle
    particle.active = false;

    resetParticle(particle, 5.0);
    expect(particle.active).toBe(true);
    expect(particle.age).toBe(0);
    expect(particle.lifetime).toBe(5.0);
  });

  it('should count active particles', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    createParticle(pool, 0, 0, 0, 5.0);
    createParticle(pool, 1, 1, 1, 5.0);
    createParticle(pool, 2, 2, 2, 5.0);

    const count = countActiveParticles(pool);
    expect(count).toBe(3);
  });

  it('should find a particle by ID', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const particle = createParticle(pool, 0, 0, 0, 5.0);
    const found = findParticle(pool, particle.id);
    expect(found).toBeDefined();
    expect(found?.id).toBe(particle.id);
  });

  it('should return undefined for non-existent particle', () => {
    const pool: ParticlePool = { particles: new Map(), capacity: 100, nextId: 0 };
    const found = findParticle(pool, 'nonexistent');
    expect(found).toBeUndefined();
  });
});
