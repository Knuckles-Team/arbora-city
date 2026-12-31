// spec: CITY-AVATAR-R025
// GAME-PHYSICS-SPRING test — Spring force calculation
// Test for CITY-AVATAR-R025

import { describe, it, expect } from 'vitest';
import { createSpring } from '../../../../src/engine/physics/spring/create.js';
import { calculateSpringForce, updateSpringForce, calculateSpringEnergy } from '../../../../src/engine/physics/spring/force.js';

describe('CITY-AVATAR-R025 — Spring force', () => {
  it('should calculate spring force at rest', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const result = calculateSpringForce(spring, { x: 0, y: 0, z: 0 });
    expect(result).toBeDefined();
    expect(result.magnitude).toBeLessThan(1);
  });

  it('should generate force when stretched', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.pointB = { x: 3, y: 0, z: 0 };
    const result = calculateSpringForce(spring, { x: 0, y: 0, z: 0 });
    expect(result.extension).toBeGreaterThan(0);
    expect(result.magnitude).toBeGreaterThan(0);
  });

  it('should generate force when compressed', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 5, y: 0, z: 0 });
    spring.pointB = { x: 3, y: 0, z: 0 };
    const result = calculateSpringForce(spring, { x: 0, y: 0, z: 0 });
    expect(result.extension).toBeLessThan(0);
  });

  it('should update spring force with new positions', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const result = updateSpringForce(spring, { x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
    expect(result.extension).toBe(1);
  });

  it('should calculate spring energy when stretched', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 });
    const energy = calculateSpringEnergy(spring, 1, { x: 0, y: 0, z: 0 });
    expect(energy).toBeGreaterThanOrEqual(0);
  });

  it('should calculate kinetic energy', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 });
    const energy = calculateSpringEnergy(spring, 1, { x: 5, y: 3, z: 0 });
    expect(energy).toBeGreaterThan(0);
  });

  it('should handle zero-length spring gracefully', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
    const result = calculateSpringForce(spring, { x: 0, y: 0, z: 0 });
    expect(result).toBeDefined();
    expect(result.magnitude).toBeGreaterThanOrEqual(0);
  });
});
