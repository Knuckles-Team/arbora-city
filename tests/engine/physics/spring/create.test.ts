// spec: CITY-AVATAR-R025
// GAME-PHYSICS-SPRING test — Spring creation
// Test for CITY-AVATAR-R025

import { describe, it, expect } from 'vitest';
import { createSpring, createSpringWithRestLength } from '../../../../src/engine/physics/spring/create.js';

describe('CITY-AVATAR-R025 — Spring creation', () => {
  it('should create a spring between two points', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 });
    expect(spring.id).toBeDefined();
    expect(spring.restLength).toBe(5);
    expect(spring.active).toBe(true);
    expect(spring.stiffness).toBe(100);
    expect(spring.damping).toBe(10);
  });

  it('should calculate rest length automatically', () => {
    const spring = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    expect(spring.restLength).toBe(1);
  });

  it('should create spring with custom rest length', () => {
    const spring = createSpringWithRestLength(
      { x: 0, y: 0, z: 0 },
      { x: 3, y: 4, z: 0 },
      10,
    );
    expect(spring.restLength).toBe(10);
  });

  it('should enforce minimum rest length', () => {
    const spring = createSpringWithRestLength(
      { x: 0, y: 0, z: 0 },
      { x: 3, y: 4, z: 0 },
      -1,
    );
    expect(spring.restLength).toBeGreaterThanOrEqual(0.001);
  });

  it('should create springs with unique IDs', () => {
    const s1 = createSpring({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    const s2 = createSpring({ x: 0, y: 0, z: 0 }, { x: 2, y: 0, z: 0 });
    expect(s1.id).not.toBe(s2.id);
  });
});
