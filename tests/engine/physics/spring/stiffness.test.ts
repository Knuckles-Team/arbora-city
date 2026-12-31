// spec: CITY-AVATAR-R025
// GAME-PHYSICS-SPRING test — Spring stiffness
// Test for CITY-AVATAR-R025

import { describe, it, expect } from 'vitest';
import { createSpring } from '../../../../src/engine/physics/spring/create.js';
import { setSpringStiffness, setSpringStiffnessRange, getEffectiveStiffness, softenSpring } from '../../../../src/engine/physics/spring/stiffness.js';

describe('CITY-AVATAR-R025 — Spring stiffness', () => {
  it('should set spring stiffness', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const updated = setSpringStiffness(spring, 200);
    expect(updated.stiffness).toBe(200);
  });

  it('should clamp stiffness to non-negative', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const updated = setSpringStiffness(spring, -50);
    expect(updated.stiffness).toBe(0);
  });

  it('should set stiffness range across springs', () => {
    const springs = [
      createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }),
      createSpring({ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }),
      createSpring({ x: 0, y: 0, z: 0 }, { x: 3, y: 0, z: 0 }),
    ];
    for (let i = 0; i < springs.length; i++) {
      const result = setSpringStiffnessRange(springs, 50, 200, i, springs.length);
      expect(result.stiffness).toBeGreaterThanOrEqual(50);
      expect(result.stiffness).toBeLessThanOrEqual(200);
    }
  });

  it('should get effective stiffness', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 });
    const effective = getEffectiveStiffness(spring, 10);
    expect(effective).toBeGreaterThan(0);
  });

  it('should soften a spring', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const softened = softenSpring(spring, 0.5);
    expect(softened.stiffness).toBe(50);
  });
});
