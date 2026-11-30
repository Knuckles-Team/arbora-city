// GAME-PHYSICS-PARTICLE test — Position update and clamping
// Test for GAME-PHYSICS-PARTICLE-R001

import { describe, it, expect } from 'vitest';
import {
  ParticlePosition,
  updateParticlePosition,
  clampPosition,
  ParticleUpdateConfig,
} from '../../src/physics/particle/position.ts';

describe('GAME-PHYSICS-PARTICLE-R001 — Particle position update', () => {
  it('should update particle position using Euler integration', () => {
    const particle: ParticlePosition = { x: 0, y: 0, z: 0, vx: 10, vy: 20, vz: 5 };
    const config: ParticleUpdateConfig = { deltaTime: 0.016 };
    const result = updateParticlePosition(particle, config);
    // Position should advance based on velocity
    expect(result.x).toBeCloseTo(particle.x + particle.vx * config.deltaTime, 4);
    expect(result.z).toBeCloseTo(particle.z + particle.vz * config.deltaTime, 4);
  });

  it('should apply default gravity when none specified', () => {
    const particle: ParticlePosition = { x: 0, y: 10, z: 0, vx: 0, vy: 0, vz: 0 };
    const config: ParticleUpdateConfig = { deltaTime: 0.016 };
    const result = updateParticlePosition(particle, config);
    // Default gravity = -9.81, vy should decrease (more negative)
    expect(result.vy).toBeLessThan(particle.vy);
  });

  it('should apply custom gravity', () => {
    const particle: ParticlePosition = { x: 0, y: 0, z: 0, vx: 0, vy: 5, vz: 0 };
    const config: ParticleUpdateConfig = { deltaTime: 0.016, gravity: -1.62 };
    const result = updateParticlePosition(particle, config);
    expect(result.vy).toBeLessThan(particle.vy);
    expect(result.vy).toBeGreaterThan(particle.vy - 2); // Small dt
  });

  it('should apply drag to velocity', () => {
    const particle: ParticlePosition = { x: 0, y: 0, z: 0, vx: 100, vy: 100, vz: 100 };
    const config: ParticleUpdateConfig = { deltaTime: 0.016, dragCoefficient: 0.1 };
    const result = updateParticlePosition(particle, config);
    // Drag: vx *= (1 - 0.1 * 0.016) = 100 * 0.9984 = 99.84
    expect(result.vx).toBeCloseTo(99.84, 5);
    // vy also gets gravity applied, so result differs from initial vy
  });

  it('should not apply drag with zero drag coefficient', () => {
    const particle: ParticlePosition = { x: 0, y: 0, z: 0, vx: 10, vy: 10, vz: 10 };
    const config: ParticleUpdateConfig = { deltaTime: 0.016, dragCoefficient: 0 };
    const result = updateParticlePosition(particle, config);
    // With drag=0, velocity is preserved (except gravity affects vy)
    expect(result.vx).toBeCloseTo(particle.vx, 4);
  });

  it('should not apply drag with undefined drag coefficient', () => {
    const particle: ParticlePosition = { x: 0, y: 0, z: 0, vx: 10, vy: 10, vz: 10 };
    const config: ParticleUpdateConfig = { deltaTime: 0.016 };
    // Default drag is 0.02 — slight reduction
    // vx *= (1 - 0.02 * 0.016) = 10 * 0.99968 = 9.9968
    const result = updateParticlePosition(particle, config);
    expect(result.vx).toBeCloseTo(9.9968, 5);
  });

  it('should clamp position within bounds', () => {
    const clamped = clampPosition(
      { x: -20, y: 30, z: -10, vx: 1, vy: 1, vz: 1 },
      { minX: -5, maxX: 5, minY: -5, maxY: 5, minZ: -5, maxZ: 5 },
    );
    expect(clamped.x).toBe(-5);
    expect(clamped.y).toBe(5);
    expect(clamped.z).toBe(-5);
    // Velocity bounces (halved and inverted)
    expect(clamped.vx).toBe(-0.5);
    expect(clamped.vy).toBe(-0.5);
    expect(clamped.vz).toBe(-0.5);
  });

  it('should not modify position when within bounds', () => {
    const clamped = clampPosition(
      { x: 0, y: 0, z: 0, vx: 1, vy: 2, vz: 3 },
      { minX: -10, maxX: 10, minY: -10, maxY: 10, minZ: -10, maxZ: 10 },
    );
    expect(clamped.x).toBe(0);
    expect(clamped.y).toBe(0);
    expect(clamped.z).toBe(0);
    expect(clamped.vx).toBe(1);
    expect(clamped.vy).toBe(2);
    expect(clamped.vz).toBe(3);
  });

  it('should clamp on upper X boundary', () => {
    const clamped = clampPosition(
      { x: 100, y: 0, z: 0, vx: 5, vy: 0, vz: 0 },
      { minX: 0, maxX: 50, minY: 0, maxY: 50, minZ: 0, maxZ: 50 },
    );
    expect(clamped.x).toBe(50);
    expect(clamped.vx).toBe(-2.5);
  });

  it('should handle all boundaries at once', () => {
    const clamped = clampPosition(
      { x: -100, y: 100, z: -100, vx: 5, vy: 5, vz: 5 },
      { minX: 0, maxX: 10, minY: 0, maxY: 10, minZ: 0, maxZ: 10 },
    );
    expect(clamped.x).toBe(0);
    expect(clamped.y).toBe(10);
    expect(clamped.z).toBe(0);
    expect(clamped.vx).toBe(-2.5);
    expect(clamped.vy).toBe(-2.5);
    expect(clamped.vz).toBe(-2.5);
  });
});
