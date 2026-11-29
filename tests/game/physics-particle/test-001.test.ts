// GAME-PHYSICS-PARTICLE test — Position update
// Test for GAME-PHYSICS-PARTICLE-R001

import { describe, it, expect } from 'vitest';
import { clampPosition } from '../../../src/game/physics/particle/position.js';

describe('GAME-PHYSICS-PARTICLE-R001 — Position update', () => {
  it('should clamp position to bounds', () => {
    const clamped = clampPosition(
      { x: -10, y: 10, z: 10, vx: 1, vy: 1, vz: 1 },
      { minX: -5, maxX: 5, minY: -5, maxY: 5, minZ: -5, maxZ: 5 }
    );
    expect(clamped.x).toBe(-5);
    expect(clamped.y).toBe(5);
    expect(clamped.z).toBe(5);
  });

  it('should not clamp within bounds', () => {
    const clamped = clampPosition(
      { x: 0, y: 3, z: 0, vx: 1, vy: 1, vz: 1 },
      { minX: -5, maxX: 5, minY: -5, maxY: 5, minZ: -5, maxZ: 5 }
    );
    expect(clamped.x).toBe(0);
    expect(clamped.y).toBe(3);
  });

  it('should handle negative bounds', () => {
    const clamped = clampPosition(
      { x: -20, y: 20, z: 20, vx: 1, vy: 1, vz: 1 },
      { minX: -10, maxX: 10, minY: -10, maxY: 10, minZ: -10, maxZ: 10 }
    );
    expect(clamped.x).toBe(-10);
    expect(clamped.y).toBe(10);
    expect(clamped.z).toBe(10);
  });

  it('should bounce velocity on collision', () => {
    const clamped = clampPosition(
      { x: -10, y: 0, z: 0, vx: 5, vy: 5, vz: 5 },
      { minX: -5, maxX: 5, minY: -5, maxY: 5, minZ: -5, maxZ: 5 }
    );
    // vx should be inverted and halved
    expect(clamped.vx).toBe(-2.5);
    expect(clamped.vy).toBe(5);
  });

  it('should clamp X boundary', () => {
    const clamped = clampPosition(
      { x: 10, y: 0, z: 0, vx: 1, vy: 1, vz: 1 },
      { minX: -5, maxX: 5, minY: -5, maxY: 5, minZ: -5, maxZ: 5 }
    );
    expect(clamped.x).toBe(5);
    expect(clamped.vx).toBe(-0.5);
  });
});
