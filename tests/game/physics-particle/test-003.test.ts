// GAME-PHYSICS-PARTICLE test — Apply forces
// Test for GAME-PHYSICS-PARTICLE-R003

import { describe, it, expect } from 'vitest';
import { applyForce, applyForces, calculateTerminalVelocity, clampVelocity, type ForceVector, type ParticleForceConfig } from '../../../src/game/physics/particle/forces.js';

describe('GAME-PHYSICS-PARTICLE-R003 — Apply forces', () => {
  it('should apply a force vector', () => {
    const particle = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    const force: ForceVector = { fx: 10, fy: 0, fz: 0 };
    const result = applyForce(particle, force, 1, 0.016);
    expect(result.vx).toBeGreaterThan(0);
  });

  it('should zero out force for zero mass', () => {
    const particle = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    const force: ForceVector = { fx: 10, fy: 0, fz: 0 };
    const result = applyForce(particle, force, 0, 0.016);
    expect(result.vx).toBe(0);
  });

  it('should apply all forces', () => {
    const particle = { x: 0, y: 10, z: 0, vx: 1, vy: 0, vz: 0 };
    const config: ParticleForceConfig = { gravity: -9.81, drag: 0.02 };
    const result = applyForces(particle, config);
    expect(result).toBeDefined();
  });

  it('should apply wind force', () => {
    const particle = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    const config: ParticleForceConfig = { gravity: 0, drag: 0, wind: { fx: 5, fy: 0, fz: 0 } };
    const result = applyForces(particle, config);
    expect(result.vx).toBeGreaterThan(0);
  });

  it('should calculate terminal velocity', () => {
    const terminal = calculateTerminalVelocity(1, -9.81, 0.1);
    expect(terminal).toBeGreaterThan(0);
  });

  it('should return infinity for zero drag', () => {
    const terminal = calculateTerminalVelocity(1, -9.81, 0);
    expect(terminal).toBe(Infinity);
  });

  it('should clamp velocity', () => {
    const particle = { x: 0, y: 0, z: 0, vx: 100, vy: 200, vz: 50 };
    const clamped = clampVelocity(particle, 10);
    const speed = Math.sqrt(clamped.vx ** 2 + clamped.vy ** 2 + clamped.vz ** 2);
    expect(speed).toBeLessThanOrEqual(10);
  });
});
