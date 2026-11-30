// GAME-ANTICHEAT-SERVER test — Damage validation
// spec: GAME-ANTICHEAT-SERVER-R002
import { describe, it, expect } from 'vitest';
import {
  validateDamage,
  isValidHitbox,
  calculateDistance,
  MAX_SINGLE_HIT_DAMAGE,
  MIN_DAMAGE,
  MAX_MELEE_RANGE,
  MAX_RANGED_RANGE,
} from '../../../src/anticheat/server';
import type { ServerDamageRecord, DamageResult } from '../../../src/anticheat/server';

const makeRecord = (overrides: Partial<ServerDamageRecord> = {}): ServerDamageRecord => ({
  attackerId: 'attacker-1',
  targetId: 'target-1',
  damage: 25,
  timestamp: Date.now(),
  distance: 10,
  hitbox: { x: 0, y: 0, z: 0, radius: 1 },
  ...overrides,
});

describe('GAME-ANTICHEAT-SERVER-R002 — Damage validation', () => {
  describe('validateDamage', () => {
    it('should accept a valid damage record', () => {
      const record = makeRecord();
      const result = validateDamage(record);
      expect(result.valid).toBe(true);
      expect(result.damage).toBe(25);
      expect(result.maxDamage).toBe(MAX_SINGLE_HIT_DAMAGE);
      expect(result.reason).toBe('');
    });

    it('should reject damage below minimum threshold', () => {
      const record = makeRecord({ damage: 0.1 });
      const result = validateDamage(record);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Damage below minimum threshold');
    });

    it('should accept damage at the minimum threshold', () => {
      const record = makeRecord({ damage: MIN_DAMAGE });
      const result = validateDamage(record);
      expect(result.valid).toBe(true);
    });

    it('should reject damage exceeding maximum', () => {
      const record = makeRecord({ damage: 200 });
      const result = validateDamage(record);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('exceeds maximum');
    });

    it('should accept damage at the maximum boundary', () => {
      const record = makeRecord({ damage: MAX_SINGLE_HIT_DAMAGE });
      const result = validateDamage(record);
      expect(result.valid).toBe(true);
    });

    it('should allow custom maximum damage', () => {
      const record = makeRecord({ damage: 80 });
      const result = validateDamage(record, 50);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('50');
    });

    it('should reject excessive distance', () => {
      const record = makeRecord({ distance: MAX_RANGED_RANGE + 1 });
      const result = validateDamage(record);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('exceeds maximum ranged range');
    });

    it('should accept distance at the ranged boundary', () => {
      const record = makeRecord({ distance: MAX_RANGED_RANGE });
      const result = validateDamage(record);
      expect(result.valid).toBe(true);
    });

    it('should reject invalid hitbox', () => {
      const record = makeRecord({ hitbox: { x: 10000, y: 0, z: 0, radius: 1 } });
      const result = validateDamage(record);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Invalid hitbox geometry');
    });

    it('should reject same attacker and target', () => {
      const record = makeRecord({ attackerId: 'player-1', targetId: 'player-1' });
      const result = validateDamage(record);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Attacker and target are the same player');
    });

    it('should check validation order — damage before distance', () => {
      const record = makeRecord({ damage: 200, distance: MAX_RANGED_RANGE + 1 });
      const result = validateDamage(record);
      // damage check comes first in the code
      expect(result.reason).toContain('exceeds maximum');
    });

    it('should return full result object', () => {
      const record = makeRecord();
      const result = validateDamage(record);
      expect(result).toHaveProperty('valid');
      expect(result).toHaveProperty('damage');
      expect(result).toHaveProperty('maxDamage');
      expect(result).toHaveProperty('reason');
    });
  });

  describe('isValidHitbox', () => {
    it('should accept a valid hitbox', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: 0, radius: 1 })).toBe(true);
    });

    it('should reject hitbox with X out of bounds', () => {
      expect(isValidHitbox({ x: 5001, y: 0, z: 0, radius: 1 })).toBe(false);
    });

    it('should reject hitbox with X below bounds', () => {
      expect(isValidHitbox({ x: -5001, y: 0, z: 0, radius: 1 })).toBe(false);
    });

    it('should reject hitbox with Y out of bounds', () => {
      expect(isValidHitbox({ x: 0, y: 5001, z: 0, radius: 1 })).toBe(false);
    });

    it('should reject hitbox with Y below bounds', () => {
      expect(isValidHitbox({ x: 0, y: -5001, z: 0, radius: 1 })).toBe(false);
    });

    it('should reject negative Z', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: -1, radius: 1 })).toBe(false);
    });

    it('should reject Z out of bounds', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: 5001, radius: 1 })).toBe(false);
    });

    it('should reject zero radius', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: 0, radius: 0 })).toBe(false);
    });

    it('should reject negative radius', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: 0, radius: -1 })).toBe(false);
    });

    it('should reject radius exceeding maximum', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: 0, radius: 21 })).toBe(false);
    });

    it('should accept radius at the boundary', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: 0, radius: 20 })).toBe(true);
    });

    it('should accept hitbox at world bounds edges', () => {
      expect(isValidHitbox({ x: 5000, y: -5000, z: 5000, radius: 5 })).toBe(true);
    });

    it('should reject hitbox just beyond world bounds', () => {
      expect(isValidHitbox({ x: 5001, y: 0, z: 0, radius: 1 })).toBe(false);
      expect(isValidHitbox({ x: -5001, y: 0, z: 0, radius: 1 })).toBe(false);
    });
  });

  describe('calculateDistance', () => {
    it('should return zero for identical positions', () => {
      const pos = { x: 1, y: 2, z: 3 };
      expect(calculateDistance(pos, pos)).toBe(0);
    });

    it('should calculate distance along one axis', () => {
      const attacker = { x: 0, y: 0, z: 0 };
      const target = { x: 10, y: 0, z: 0 };
      expect(calculateDistance(attacker, target)).toBe(10);
    });

    it('should calculate 2D distance (Pythagorean)', () => {
      const attacker = { x: 0, y: 0, z: 0 };
      const target = { x: 3, y: 4, z: 0 };
      expect(calculateDistance(attacker, target)).toBe(5);
    });

    it('should calculate 3D distance', () => {
      const attacker = { x: 0, y: 0, z: 0 };
      const target = { x: 1, y: 2, z: 2 };
      expect(calculateDistance(attacker, target)).toBe(3);
    });

    it('should be symmetric', () => {
      const a = { x: 1, y: 2, z: 3 };
      const b = { x: 4, y: 5, z: 6 };
      expect(calculateDistance(a, b)).toBe(calculateDistance(b, a));
    });

    it('should handle negative coordinates', () => {
      const attacker = { x: -10, y: -10, z: -10 };
      const target = { x: 10, y: 10, z: 10 };
      const expected = calculateDistance(attacker, target);
      // dx=20, dy=20, dz=20 → sqrt(1200) ≈ 34.64
      expect(expected).toBeCloseTo(Math.sqrt(1200));
    });

    it('should verify ranged range boundary', () => {
      const attacker = { x: 0, y: 0, z: 0 };
      const target = { x: MAX_RANGED_RANGE, y: 0, z: 0 };
      expect(calculateDistance(attacker, target)).toBe(MAX_RANGED_RANGE);
    });
  });

  describe('Constants', () => {
    it('should define max single hit damage', () => {
      expect(MAX_SINGLE_HIT_DAMAGE).toBe(100);
    });

    it('should define minimum damage', () => {
      expect(MIN_DAMAGE).toBe(0.5);
    });

    it('should define max melee range', () => {
      expect(MAX_MELEE_RANGE).toBe(5);
    });

    it('should define max ranged range', () => {
      expect(MAX_RANGED_RANGE).toBe(500);
    });
  });
});
