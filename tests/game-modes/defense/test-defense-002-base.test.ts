// GAME-MODES-DEFENSE — Base definition and position queries
// spec: GAME-MODES-DEFENSE-R002
import { describe, it, expect, beforeEach } from 'vitest';
import {
  defineBase,
  getBasePosition,
  getBaseRadius,
  getBaseMaxHealth,
  isInsideBase,
} from '../../../src/modes/defense';
import { startDefenseMatch, resetDefense, getBase } from '../../../src/modes/defense';

describe('GAME-MODES-DEFENSE-R002 — Base definition and position queries', () => {
  beforeEach(() => {
    resetDefense();
    startDefenseMatch();
  });

  it('should define a base and return it', () => {
    const base = defineBase({ x: 10, y: 0, z: 20 }, 25, 500);
    expect(base).toBeDefined();
    expect(base.position.x).toBe(10);
    expect(base.position.z).toBe(20);
    expect(base.radius).toBe(25);
    expect(base.maxHealth).toBe(500);
    expect(base.currentHealth).toBe(500);
  });

  it('should set base position via getBasePosition', () => {
    defineBase({ x: 100, y: 0, z: 200 }, 30, 600);
    const pos = getBasePosition();
    expect(pos.x).toBe(100);
    expect(pos.z).toBe(200);
  });

  it('should return base radius', () => {
    defineBase({ x: 0, y: 0, z: 0 }, 42, 100);
    expect(getBaseRadius()).toBe(42);
  });

  it('should return base max health', () => {
    defineBase({ x: 0, y: 0, z: 0 }, 20, 999);
    expect(getBaseMaxHealth()).toBe(999);
  });

  it('should return true for positions inside the base radius', () => {
    defineBase({ x: 0, y: 0, z: 0 }, 10, 100);
    expect(isInsideBase({ x: 0, y: 0, z: 0 })).toBe(true);
    expect(isInsideBase({ x: 5, y: 0, z: 5 })).toBe(true);
    expect(isInsideBase({ x: 9, y: 0, z: 0 })).toBe(true);
  });

  it('should return false for positions outside the base radius', () => {
    defineBase({ x: 0, y: 0, z: 0 }, 10, 100);
    expect(isInsideBase({ x: 11, y: 0, z: 0 })).toBe(false);
    expect(isInsideBase({ x: 0, y: 0, z: 11 })).toBe(false);
    // sqrt(98) ≈ 9.9 which is <= 10, so it IS inside
    expect(isInsideBase({ x: 7, y: 0, z: 7 })).toBe(true);
    // sqrt(200) ≈ 14.1 > 10
    expect(isInsideBase({ x: 10, y: 0, z: 10 })).toBe(false);
  });

  it('should correctly identify boundary position as inside', () => {
    defineBase({ x: 0, y: 0, z: 0 }, 10, 100);
    // sqrt(50) ≈ 7.07 < 10
    expect(isInsideBase({ x: 5, y: 0, z: 5 })).toBe(true);
  });

  it('should handle non-zero base position', () => {
    defineBase({ x: 50, y: 0, z: 50 }, 10, 100);
    expect(isInsideBase({ x: 50, y: 0, z: 50 })).toBe(true);
    expect(isInsideBase({ x: 60, y: 0, z: 50 })).toBe(true);
    expect(isInsideBase({ x: 61, y: 0, z: 50 })).toBe(false);
  });

  it('should reset currentHealth to maxHealth on defineBase', () => {
    getBase().currentHealth = 200;
    defineBase({ x: 0, y: 0, z: 0 }, 20, 500);
    expect(getBase().currentHealth).toBe(500);
  });
});
