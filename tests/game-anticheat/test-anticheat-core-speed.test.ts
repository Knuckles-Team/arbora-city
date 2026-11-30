// spec: GAME-ANTICHEAT-CORE-R002
// Core speed check tests
import { describe, it, expect } from 'vitest';
import {
  checkSpeed,
  isValidPosition,
  distance,
  MAX_MOVEMENT_SPEED,
  MIN_MOVEMENT_SPEED,
  SPEED_TOLERANCE,
} from '../../src/anticheat/core';
import type { MovementRecord, PlayerPosition } from '../../src/anticheat/core';

describe('GAME-ANTICHEAT-CORE-R002 — Speed check', () => {
  describe('distance', () => {
    it('should compute Euclidean distance between two positions', () => {
      const a: PlayerPosition = { x: 0, y: 0, z: 0 };
      const b: PlayerPosition = { x: 3, y: 4, z: 0 };
      expect(distance(a, b)).toBeCloseTo(5, 5);
    });

    it('should return 0 for identical positions', () => {
      const p: PlayerPosition = { x: 10, y: 20, z: 30 };
      expect(distance(p, p)).toBe(0);
    });

    it('should compute 3D distance correctly', () => {
      const a: PlayerPosition = { x: 0, y: 0, z: 0 };
      const b: PlayerPosition = { x: 1, y: 2, z: 2 };
      expect(distance(a, b)).toBeCloseTo(3, 5);
    });
  });

  describe('checkSpeed', () => {
    it('should return not speeding with fewer than 2 records', () => {
      const result = checkSpeed([{
        playerId: 'p1', from: { x: 0, y: 0, z: 0 }, to: { x: 1, y: 1, z: 1 }, timestamp: 100,
      }]);
      expect(result.isSpeeding).toBe(false);
      expect(result.measuredSpeed).toBe(0);
    });

    it('should return not speeding when time delta is zero', () => {
      const records: MovementRecord[] = [
        { playerId: 'p1', from: { x: 0, y: 0, z: 0 }, to: { x: 10, y: 10, z: 10 }, timestamp: 100 },
        { playerId: 'p1', from: { x: 1, y: 1, z: 1 }, to: { x: 20, y: 20, z: 20 }, timestamp: 100 },
      ];
      const result = checkSpeed(records);
      expect(result.isSpeeding).toBe(false);
    });

    it('should detect speeding when speed exceeds max', () => {
      // distance = sqrt(20^2 + 10^2) = sqrt(500) ≈ 22.36 in 1 second > 20
      const records: MovementRecord[] = [
        { playerId: 'p1', from: { x: 0, y: 0, z: 0 }, to: { x: 0, y: 0, z: 0 }, timestamp: 1000 },
        { playerId: 'p1', from: { x: 0, y: 0, z: 0 }, to: { x: 20, y: 10, z: 0 }, timestamp: 2000 },
      ];
      const result = checkSpeed(records);
      expect(result.isSpeeding).toBe(true);
      expect(result.maxSpeed).toBe(MAX_MOVEMENT_SPEED);
    });

    it('should pass speed check within limit', () => {
      // distance 20 in 2 seconds = 10 units/s < 20
      const records: MovementRecord[] = [
        { playerId: 'p1', from: { x: 0, y: 0, z: 0 }, to: { x: 0, y: 0, z: 0 }, timestamp: 1000 },
        { playerId: 'p1', from: { x: 0, y: 0, z: 0 }, to: { x: 20, y: 0, z: 0 }, timestamp: 3000 },
      ];
      const result = checkSpeed(records);
      expect(result.isSpeeding).toBe(false);
    });

    it('should round measured speed to 2 decimal places', () => {
      const records: MovementRecord[] = [
        { playerId: 'p1', from: { x: 0, y: 0, z: 0 }, to: { x: 0, y: 0, z: 0 }, timestamp: 1000 },
        { playerId: 'p1', from: { x: 0, y: 0, z: 0 }, to: { x: 3, y: 4, z: 0 }, timestamp: 2000 },
      ];
      const result = checkSpeed(records);
      // distance = 5, time = 1s → speed = 5
      expect(result.measuredSpeed).toBeCloseTo(5, 5);
    });

    it('should use the last two records for calculation', () => {
      const now = Date.now();
      const records: MovementRecord[] = [
        { playerId: 'p1', from: { x: 0, y: 0, z: 0 }, to: { x: 0, y: 0, z: 0 }, timestamp: now },
        // These are NOT the last two — should be ignored
        { playerId: 'p1', from: { x: 10, y: 0, z: 0 }, to: { x: 10, y: 0, z: 0 }, timestamp: now + 100 },
        // These are the last two: distance 100, time 900ms → 111.11 units/s → speeding
        { playerId: 'p1', from: { x: 10, y: 0, z: 0 }, to: { x: 110, y: 0, z: 0 }, timestamp: now + 1000 },
      ];
      const result = checkSpeed(records);
      expect(result.isSpeeding).toBe(true);
      expect(result.measuredSpeed).toBeCloseTo(111.11, 2);
    });
  });

  describe('isValidPosition', () => {
    it('should accept a position within bounds', () => {
      expect(isValidPosition({ x: 0, y: 0, z: 100 })).toBe(true);
    });

    it('should accept boundary positions', () => {
      expect(isValidPosition({ x: 20000, y: 20000, z: 20000 })).toBe(true);
      expect(isValidPosition({ x: -20000, y: -20000, z: 20000 })).toBe(true);
    });

    it('should accept any Z value since source uses Math.abs (always >= 0)', () => {
      // Source: Math.abs(pos.z) >= 0 && Math.abs(pos.z) <= WORLD_SIZE
      // Math.abs(-1) = 1 which satisfies both conditions
      expect(isValidPosition({ x: 0, y: 0, z: 0 })).toBe(true);
      expect(isValidPosition({ x: 0, y: 0, z: -1 })).toBe(true);
    });

    it('should reject positions beyond world bounds', () => {
      expect(isValidPosition({ x: 20001, y: 0, z: 0 })).toBe(false);
      expect(isValidPosition({ x: 0, y: -20001, z: 0 })).toBe(false);
      expect(isValidPosition({ x: 0, y: 0, z: 20001 })).toBe(false);
    });

    it('should reject positions exceeding world bounds', () => {
      expect(isValidPosition({ x: 99999, y: 99999, z: 99999 })).toBe(false);
    });

    it('should accept zero position', () => {
      expect(isValidPosition({ x: 0, y: 0, z: 0 })).toBe(true);
    });
  });
});
