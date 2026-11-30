// spec: GAME-ANTICHEAT-SERVER-R002
// Server damage validation tests
import { describe, it, expect } from 'vitest';
import {
  validateDamage,
  isValidHitbox,
  calculateDistance,
  MAX_SINGLE_HIT_DAMAGE,
  MIN_DAMAGE,
  MAX_MELEE_RANGE,
  MAX_RANGED_RANGE,
} from '../../src/anticheat/server';
import type { ServerDamageRecord } from '../../src/anticheat/server';

describe('GAME-ANTICHEAT-SERVER-R002 — Damage validation', () => {
  const baseRecord: ServerDamageRecord = {
    attackerId: 'attacker-1',
    targetId: 'target-1',
    damage: 25,
    timestamp: 1000,
    distance: 10,
    hitbox: { x: 0, y: 0, z: 0, radius: 2 },
  };

  describe('validateDamage', () => {
    it('should accept valid damage', () => {
      const result = validateDamage(baseRecord);
      expect(result.valid).toBe(true);
      expect(result.damage).toBe(25);
      expect(result.maxDamage).toBe(MAX_SINGLE_HIT_DAMAGE);
      expect(result.reason).toBe('');
    });

    it('should reject damage below minimum', () => {
      const record = { ...baseRecord, damage: MIN_DAMAGE - 0.1 };
      const result = validateDamage(record);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Damage below minimum threshold');
    });

    it('should accept minimum damage', () => {
      const record = { ...baseRecord, damage: MIN_DAMAGE };
      const result = validateDamage(record);
      expect(result.valid).toBe(true);
    });

    it('should reject damage exceeding maximum', () => {
      const record = { ...baseRecord, damage: MAX_SINGLE_HIT_DAMAGE + 1 };
      const result = validateDamage(record);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('exceeds maximum');
    });

    it('should accept damage at exact maximum', () => {
      const record = { ...baseRecord, damage: MAX_SINGLE_HIT_DAMAGE };
      const result = validateDamage(record);
      expect(result.valid).toBe(true);
    });

    it('should use custom max damage limit', () => {
      const record = { ...baseRecord, damage: 50 };
      const result = validateDamage(record, 30);
      expect(result.valid).toBe(false);
      expect(result.maxDamage).toBe(30);
    });

    it('should reject excessive distance', () => {
      const record = { ...baseRecord, distance: MAX_RANGED_RANGE + 1 };
      const result = validateDamage(record);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('exceeds maximum ranged range');
    });

    it('should accept maximum ranged distance', () => {
      const record = { ...baseRecord, distance: MAX_RANGED_RANGE };
      const result = validateDamage(record);
      expect(result.valid).toBe(true);
    });

    it('should reject invalid hitbox geometry', () => {
      const record = { ...baseRecord, hitbox: { x: 10000, y: 0, z: 0, radius: 2 } };
      const result = validateDamage(record);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Invalid hitbox geometry');
    });

    it('should reject self-damage', () => {
      const record = { ...baseRecord, attackerId: baseRecord.targetId };
      const result = validateDamage(record);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Attacker and target are the same player');
    });

    it('should chain validations — damage first before distance', () => {
      const record = { ...baseRecord, damage: MAX_SINGLE_HIT_DAMAGE + 100, distance: MAX_RANGED_RANGE + 1 };
      const result = validateDamage(record);
      expect(result.valid).toBe(false);
      // Damage check comes first
      expect(result.reason).toContain('exceeds maximum');
    });
  });

  describe('isValidHitbox', () => {
    it('should accept valid hitbox', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: 0, radius: 2 })).toBe(true);
    });

    it('should reject hitbox beyond X bounds', () => {
      expect(isValidHitbox({ x: 5001, y: 0, z: 0, radius: 2 })).toBe(false);
      expect(isValidHitbox({ x: -5001, y: 0, z: 0, radius: 2 })).toBe(false);
    });

    it('should reject hitbox beyond Y bounds', () => {
      expect(isValidHitbox({ x: 0, y: 5001, z: 0, radius: 2 })).toBe(false);
      expect(isValidHitbox({ x: 0, y: -5001, z: 0, radius: 2 })).toBe(false);
    });

    it('should reject hitbox beyond Z bounds', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: 5001, radius: 2 })).toBe(false);
    });

    it('should reject negative Z', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: -1, radius: 2 })).toBe(false);
    });

    it('should reject non-positive radius', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: 0, radius: 0 })).toBe(false);
      expect(isValidHitbox({ x: 0, y: 0, z: 0, radius: -1 })).toBe(false);
    });

    it('should reject excessive radius', () => {
      expect(isValidHitbox({ x: 0, y: 0, z: 0, radius: 21 })).toBe(false);
    });

    it('should accept boundary values', () => {
      expect(isValidHitbox({ x: 5000, y: 5000, z: 5000, radius: 20 })).toBe(true);
      expect(isValidHitbox({ x: -5000, y: -5000, z: 0, radius: 1 })).toBe(true);
    });
  });

  describe('calculateDistance', () => {
    it('should compute distance between two positions', () => {
      const attacker = { x: 0, y: 0, z: 0 };
      const target = { x: 3, y: 4, z: 0 };
      expect(calculateDistance(attacker, target)).toBeCloseTo(5);
    });

    it('should return 0 for same position', () => {
      const pos = { x: 10, y: 20, z: 30 };
      expect(calculateDistance(pos, pos)).toBe(0);
    });

    it('should compute 3D distance', () => {
      const attacker = { x: 0, y: 0, z: 0 };
      const target = { x: 1, y: 2, z: 2 };
      expect(calculateDistance(attacker, target)).toBeCloseTo(3);
    });

    it('should handle negative coordinates', () => {
      const attacker = { x: 0, y: 0, z: 0 };
      const target = { x: -3, y: -4, z: 0 };
      expect(calculateDistance(attacker, target)).toBeCloseTo(5);
    });
  });

  describe('constants', () => {
    it('should define correct max single hit damage', () => {
      expect(MAX_SINGLE_HIT_DAMAGE).toBe(100);
    });

    it('should define correct minimum damage', () => {
      expect(MIN_DAMAGE).toBe(0.5);
    });

    it('should define correct max melee range', () => {
      expect(MAX_MELEE_RANGE).toBe(5);
    });

    it('should define correct max ranged range', () => {
      expect(MAX_RANGED_RANGE).toBe(500);
    });
  });
});
