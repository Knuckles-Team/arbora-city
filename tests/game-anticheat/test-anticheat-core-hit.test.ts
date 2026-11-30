// spec: GAME-ANTICHEAT-CORE-R003
// Core hit timing tests
import { describe, it, expect } from 'vitest';
import {
  checkHitTiming,
  validateHitboxOverlap,
  MIN_REACTION_TIME_MS,
  MAX_REACTION_TIME_MS,
  HITBOX_TOLERANCE,
} from '../../src/anticheat/core';
import type { HitRecord } from '../../src/anticheat/core';

describe('GAME-ANTICHEAT-CORE-R003 — Hit timing', () => {
  describe('checkHitTiming', () => {
    it('should detect negative reaction time as inconsistent', () => {
      const hit: HitRecord = {
        attackerId: 'p1', targetId: 'p2', timestamp: 1000,
        hitbox: { x: 0, y: 0, z: 0, radius: 2 },
      };
      const result = checkHitTiming(hit, 500); // client timestamp before hit timestamp
      expect(result.isConsistent).toBe(false);
      expect(result.reactionTimeMs).toBe(0);
      expect(result.thresholdMs).toBe(MIN_REACTION_TIME_MS);
    });

    it('should flag reaction time below minimum as inconsistent', () => {
      const hit: HitRecord = {
        attackerId: 'p1', targetId: 'p2', timestamp: 1000,
        hitbox: { x: 0, y: 0, z: 0, radius: 2 },
      };
      const result = checkHitTiming(hit, 1000 + 50); // 50ms reaction < 150ms
      expect(result.isConsistent).toBe(false);
      expect(result.reactionTimeMs).toBe(50);
      expect(result.thresholdMs).toBe(MIN_REACTION_TIME_MS);
    });

    it('should accept reaction time between min and max', () => {
      const hit: HitRecord = {
        attackerId: 'p1', targetId: 'p2', timestamp: 1000,
        hitbox: { x: 0, y: 0, z: 0, radius: 2 },
      };
      const result = checkHitTiming(hit, 1000 + 200); // 200ms, within range
      expect(result.isConsistent).toBe(true);
      expect(result.reactionTimeMs).toBe(200);
      expect(result.thresholdMs).toBe(MAX_REACTION_TIME_MS);
    });

    it('should accept reaction time at exact minimum', () => {
      const hit: HitRecord = {
        attackerId: 'p1', targetId: 'p2', timestamp: 1000,
        hitbox: { x: 0, y: 0, z: 0, radius: 2 },
      };
      const result = checkHitTiming(hit, 1000 + MIN_REACTION_TIME_MS);
      expect(result.isConsistent).toBe(true);
      expect(result.reactionTimeMs).toBe(MIN_REACTION_TIME_MS);
    });

    it('should accept reaction time above max (still consistent)', () => {
      const hit: HitRecord = {
        attackerId: 'p1', targetId: 'p2', timestamp: 1000,
        hitbox: { x: 0, y: 0, z: 0, radius: 2 },
      };
      const result = checkHitTiming(hit, 1000 + 500);
      expect(result.isConsistent).toBe(true);
      expect(result.reactionTimeMs).toBe(500);
      expect(result.thresholdMs).toBe(MAX_REACTION_TIME_MS);
    });

    it('should handle exact zero reaction time', () => {
      const hit: HitRecord = {
        attackerId: 'p1', targetId: 'p2', timestamp: 1000,
        hitbox: { x: 0, y: 0, z: 0, radius: 2 },
      };
      const result = checkHitTiming(hit, 1000);
      expect(result.isConsistent).toBe(false);
    });
  });

  describe('validateHitboxOverlap', () => {
    it('should detect valid hitbox overlap', () => {
      const hitbox = { x: 0, y: 0, z: 0, radius: 5 };
      const targetPos = { x: 3, y: 0, z: 0 };
      expect(validateHitboxOverlap(hitbox, targetPos)).toBe(true);
    });

    it('should detect overlap at boundary with tolerance', () => {
      // distance = 5, radius = 5, so distance == radius. With tolerance 2.0, distance(5) <= radius(5) + tolerance(2.0) = 7 → true
      const hitbox = { x: 0, y: 0, z: 0, radius: 5 };
      const targetPos = { x: 7, y: 0, z: 0 };
      expect(validateHitboxOverlap(hitbox, targetPos)).toBe(true);
    });

    it('should reject overlap beyond radius + tolerance', () => {
      const hitbox = { x: 0, y: 0, z: 0, radius: 5 };
      const targetPos = { x: 8, y: 0, z: 0 };
      expect(validateHitboxOverlap(hitbox, targetPos)).toBe(false);
    });

    it('should detect 3D overlap', () => {
      const hitbox = { x: 0, y: 0, z: 0, radius: 5 };
      const targetPos = { x: 3, y: 3, z: 3 };
      // distance = sqrt(27) ≈ 5.20
      expect(validateHitboxOverlap(hitbox, targetPos)).toBe(true);
    });

    it('should detect 3D non-overlap', () => {
      const hitbox = { x: 0, y: 0, z: 0, radius: 2 };
      const targetPos = { x: 10, y: 10, z: 10 };
      // distance = sqrt(300) ≈ 17.32 > 2 + 2.0 = 4
      expect(validateHitboxOverlap(hitbox, targetPos)).toBe(false);
    });

    it('should handle target at exact hitbox center', () => {
      const hitbox = { x: 5, y: 5, z: 5, radius: 3 };
      const targetPos = { x: 5, y: 5, z: 5 };
      expect(validateHitboxOverlap(hitbox, targetPos)).toBe(true);
    });

    it('should use HITBOX_TOLERANCE constant', () => {
      const hitbox = { x: 0, y: 0, z: 0, radius: 1 };
      const targetPos = { x: HITBOX_TOLERANCE + 0.001, y: 0, z: 0 };
      // distance = 2.001 < 1 + 2.0 = 3, so passes
      expect(validateHitboxOverlap(hitbox, targetPos)).toBe(true);
    });
  });
});
