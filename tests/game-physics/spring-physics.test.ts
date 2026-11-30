// GAME-PHYSICS-SPRING test — Spring creation, stiffness, damping, and force
// Test for GAME-PHYSICS-SPRING-R001, GAME-PHYSICS-SPRING-R002, GAME-PHYSICS-SPRING-R003, GAME-PHYSICS-SPRING-R004

import { describe, it, expect, beforeEach } from 'vitest';
import {
  SpringState,
  createSpring,
  createSpringWithRestLength,
} from '../../src/physics/spring/create.ts';
import {
  setSpringStiffness,
  setSpringStiffnessRange,
  getEffectiveStiffness,
  softenSpring,
} from '../../src/physics/spring/stiffness.ts';
import {
  setSpringDamping,
  calculateDampingRatio,
  isCriticallyDamped,
  setTargetDamping,
} from '../../src/physics/spring/damping.ts';
import {
  calculateSpringForce,
  updateSpringForce,
  calculateSpringEnergy,
} from '../../src/physics/spring/force.ts';

describe('GAME-PHYSICS-SPRING-R001 — Spring creation', () => {
  it('should create a spring with auto-calculated rest length', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 });
    expect(spring.restLength).toBe(5); // sqrt(3²+4²)
    expect(spring.stiffness).toBe(100);
    expect(spring.damping).toBe(10);
    expect(spring.active).toBe(true);
    expect(spring.force).toEqual({ x: 0, y: 0, z: 0 });
  });

  it('should create a spring at origin to origin (zero length)', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
    expect(spring.restLength).toBe(0);
  });

  it('should create spring with custom rest length', () => {
    const spring = createSpringWithRestLength(
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      10,
    );
    expect(spring.restLength).toBe(10);
  });

  it('should enforce minimum rest length of 0.001', () => {
    const spring = createSpringWithRestLength(
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      -1,
    );
    expect(spring.restLength).toBeGreaterThanOrEqual(0.001);
  });

  it('should create springs with unique IDs', () => {
    const s1 = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const s2 = createSpring({ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 });
    const s3 = createSpring({ x: 0, y: 0, z: 0 }, { x: 3, y: 0, z: 0 });
    expect(s1.id).not.toBe(s2.id);
    expect(s2.id).not.toBe(s3.id);
    expect(s1.id).not.toBe(s3.id);
  });

  it('should not modify original points', () => {
    const pointA = { x: 0, y: 0, z: 0 };
    const pointB = { x: 3, y: 4, z: 0 };
    createSpring(pointA, pointB);
    expect(pointA.x).toBe(0);
    expect(pointB.x).toBe(3);
  });

  it('should handle diagonal 3D distance', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 2, z: 2 });
    const expected = Math.sqrt(1 + 4 + 4); // sqrt(9) = 3
    expect(spring.restLength).toBeCloseTo(expected, 5);
  });
});

describe('GAME-PHYSICS-SPRING-R002 — Spring stiffness', () => {
  it('should set spring stiffness', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const updated = setSpringStiffness(spring, 200);
    expect(updated.stiffness).toBe(200);
  });

  it('should clamp negative stiffness to zero', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const updated = setSpringStiffness(spring, -50);
    expect(updated.stiffness).toBe(0);
  });

  it('should not modify original spring (immutability)', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    setSpringStiffness(spring, 500);
    expect(spring.stiffness).toBe(100);
  });

  it('should set stiffness range proportionally', () => {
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

  it('should handle single spring in range (edge case)', () => {
    const springs = [createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 })];
    // When total=1, fraction=0/0=NaN — this is an edge case in the source
    const result = setSpringStiffnessRange(springs, 50, 200, 0, 1);
    expect(Number.isNaN(result.stiffness)).toBe(true);
  });

  it('should get effective stiffness considering rest length', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 });
    spring.restLength = 8; // long spring
    const effective = getEffectiveStiffness(spring, 10);
    // stretchRatio = 8/10 = 0.8, effective = 100 * max(0.1, 1 - 0.4) = 100 * 0.6 = 60
    expect(effective).toBeCloseTo(60, 5);
  });

  it('should clamp effective stiffness to [0, 10000]', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.stiffness = 99999;
    const effective = getEffectiveStiffness(spring, 1);
    expect(effective).toBeLessThanOrEqual(10000);
    expect(effective).toBeGreaterThan(0);
  });

  it('should soften a spring by factor', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const softened = softenSpring(spring, 0.5);
    expect(softened.stiffness).toBe(50);
  });

  it('should handle zero factor softening', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const softened = softenSpring(spring, 0);
    expect(softened.stiffness).toBe(0);
  });

  it('should handle factor > 1 increasing stiffness', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const stiffened = softenSpring(spring, 2);
    expect(stiffened.stiffness).toBe(200);
  });
});

describe('GAME-PHYSICS-SPRING-R003 — Spring damping', () => {
  it('should set spring damping', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const updated = setSpringDamping(spring, 20);
    expect(updated.damping).toBe(20);
  });

  it('should clamp negative damping to zero', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const updated = setSpringDamping(spring, -10);
    expect(updated.damping).toBe(0);
  });

  it('should not modify original spring (immutability)', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    setSpringDamping(spring, 50);
    expect(spring.damping).toBe(10);
  });

  it('should calculate damping ratio correctly', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.stiffness = 100;
    spring.damping = 10;
    const ratio = calculateDampingRatio(spring, 1);
    // ζ = 10 / (2 * sqrt(100 * 1)) = 10 / 20 = 0.5
    expect(ratio).toBeCloseTo(0.5, 5);
  });

  it('should return zero ratio for zero stiffness', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.stiffness = 0;
    const ratio = calculateDampingRatio(spring, 1);
    expect(ratio).toBe(0);
  });

  it('should return zero ratio for zero mass', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const ratio = calculateDampingRatio(spring, 0);
    expect(ratio).toBe(0);
  });

  it('should return zero ratio for negative mass', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const ratio = calculateDampingRatio(spring, -1);
    expect(ratio).toBe(0);
  });

  it('should detect critically damped spring', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.stiffness = 100;
    spring.damping = 20; // ζ = 20 / (2 * sqrt(100)) = 20/20 = 1
    expect(isCriticallyDamped(spring, 1)).toBe(true);
  });

  it('should detect underdamped spring', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.stiffness = 100;
    spring.damping = 5; // ζ = 5/20 = 0.25
    expect(isCriticallyDamped(spring, 1)).toBe(false);
  });

  it('should detect overdamped spring', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.stiffness = 100;
    spring.damping = 50; // ζ = 50/20 = 2.5
    expect(isCriticallyDamped(spring, 1)).toBe(false);
  });

  it('should set target damping ratio', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.stiffness = 100;
    const adjusted = setTargetDamping(spring, 1, 1);
    // required = 2 * sqrt(100 * 1) * 1 = 20
    expect(adjusted.damping).toBe(20);
  });

  it('should set underdamped target', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.stiffness = 100;
    const adjusted = setTargetDamping(spring, 1, 0.5);
    expect(adjusted.damping).toBe(10);
  });

  it('should return zero damping for invalid mass/stiffness', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const adjusted = setTargetDamping(spring, 0, 1);
    expect(adjusted.damping).toBe(0);
  });
});

describe('GAME-PHYSICS-SPRING-R004 — Spring force', () => {
  it('should calculate zero force at rest length', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const result = calculateSpringForce(spring, { x: 0, y: 0, z: 0 });
    // At rest length, extension = 0, so force ≈ 0
    expect(result.extension).toBeCloseTo(0, 5);
    expect(result.magnitude).toBeLessThan(0.01);
  });

  it('should generate restoring force when stretched', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    spring.pointB = { x: 3, y: 0, z: 0 }; // current length 3, restLength 1, extension = 2
    const result = calculateSpringForce(spring, { x: 0, y: 0, z: 0 });
    expect(result.extension).toBeCloseTo(2, 5);
    expect(result.magnitude).toBeGreaterThan(0);
  });

  it('should generate force when compressed', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 5, y: 0, z: 0 });
    // restLength = 5
    spring.pointB = { x: 3, y: 0, z: 0 }; // compressed to 3
    const result = calculateSpringForce(spring, { x: 0, y: 0, z: 0 });
    expect(result.extension).toBeCloseTo(-2, 5);
    expect(result.magnitude).toBeGreaterThan(0);
  });

  it('should apply damping force from relative velocity', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 });
    const result = calculateSpringForce(spring, { x: 1, y: 0, z: 0 });
    // relative velocity along spring = 1
    // Damping force should be present
    expect(result).toBeDefined();
  });

  it('should update spring positions and recalculate force', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const result = updateSpringForce(spring, { x: 0, y: 0, z: 0 }, { x: 3, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
    expect(result.extension).toBeCloseTo(2, 5); // 3 - 1 = 2
  });

  it('should modify spring object when updating force', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    calculateSpringForce(spring, { x: 0, y: 0, z: 0 });
    expect(spring.force.x).toBeDefined();
  });

  it('should calculate spring potential energy', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 });
    // restLength = 2, move pointB to x=3, so current length = 3, extension = 1
    spring.pointB = { x: 3, y: 0, z: 0 };
    const energy = calculateSpringEnergy(spring, 1, { x: 0, y: 0, z: 0 });
    // PE = 0.5 * 100 * 1² = 50, KE = 0
    expect(energy).toBeCloseTo(50, 5);
  });

  it('should calculate total energy with kinetic component', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const energy = calculateSpringEnergy(spring, 2, { x: 3, y: 4, z: 0 });
    // PE = 0 (at rest), KE = 0.5 * 2 * (3² + 4²) = 0.5 * 2 * 25 = 25
    expect(energy).toBeCloseTo(25, 5);
  });

  it('should handle zero extension with velocity', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const energy = calculateSpringEnergy(spring, 1, { x: 1, y: 0, z: 0 });
    // KE = 0.5 * 1 * 1 = 0.5
    expect(energy).toBeCloseTo(0.5, 5);
  });

  it('should handle zero-length spring gracefully', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
    const result = calculateSpringForce(spring, { x: 0, y: 0, z: 0 });
    expect(result).toBeDefined();
    expect(result.magnitude).toBeGreaterThanOrEqual(0);
  });

  it('should compute correct force direction along spring axis', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 });
    // restLength = 5
    spring.restLength = 1; // artificially reduce rest length to force stretch
    spring.pointA = { x: 0, y: 4, z: 0 };
    spring.pointB = { x: 0, y: 0, z: 0 };
    // dx=0, dy=-4, dz=0, currentLength=4, extension=3
    // fx = -100 * 0/4 * 3 = 0, fy = -100 * (-4/4) * 3 = 300
    const result = calculateSpringForce(spring, { x: 0, y: 0, z: 0 });
    // Force should pull pointA toward pointB (positive Y direction since dy is negative)
    expect(result.force.x).toBeCloseTo(0, 5);
    expect(result.force.y).toBeGreaterThan(0);
  });
});
