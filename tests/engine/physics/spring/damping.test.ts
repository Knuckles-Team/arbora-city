// spec: CITY-AVATAR-R025
// GAME-PHYSICS-SPRING test — Spring damping
// Test for CITY-AVATAR-R025

import { describe, it, expect } from 'vitest';
import { createSpring } from '../../../../src/engine/physics/spring/create.js';
import { setSpringDamping, calculateDampingRatio, isCriticallyDamped, setTargetDamping } from '../../../../src/engine/physics/spring/damping.js';

describe('CITY-AVATAR-R025 — Spring damping', () => {
  it('should set spring damping', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const updated = setSpringDamping(spring, 20);
    expect(updated.damping).toBe(20);
  });

  it('should clamp damping to non-negative', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const updated = setSpringDamping(spring, -10);
    expect(updated.damping).toBe(0);
  });

  it('should calculate damping ratio', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.stiffness = 100;
    spring.damping = 10;
    const ratio = calculateDampingRatio(spring, 1);
    expect(ratio).toBeCloseTo(0.5, 5);
  });

  it('should check critical damping', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.stiffness = 100;
    spring.damping = 20;
    expect(isCriticallyDamped(spring, 1)).toBe(true);
  });

  it('should set target damping', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.stiffness = 100;
    const adjusted = setTargetDamping(spring, 1, 1);
    expect(adjusted.damping).toBe(20);
  });

  it('should return zero ratio for zero mass', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const ratio = calculateDampingRatio(spring, 0);
    expect(ratio).toBe(0);
  });
});
