// GAME-ANTICHEAT-SERVER test — Position validation
// spec: GAME-ANTICHEAT-SERVER-R001
import { describe, it, expect } from 'vitest';
import {
  validatePosition,
  isPositionInBounds,
  validateVelocity,
  validatePositionChange,
  positionDrift,
  magnitude,
} from '../../../src/anticheat/server';
import type {
  ServerPlayerState,
  PositionResult,
  AntiCheatServerConfig,
} from '../../../src/anticheat/server';

const makeState = (overrides: Partial<ServerPlayerState> = {}): ServerPlayerState => ({
  playerId: 'player-1',
  position: { x: 0, y: 0, z: 0 },
  velocity: { x: 0, y: 0, z: 0 },
  lastSeen: Date.now(),
  tick: 10,
  ...overrides,
});

describe('GAME-ANTICHEAT-SERVER-R001 — Position validation', () => {
  describe('validatePosition', () => {
    it('should accept positions with zero drift', () => {
      const client = makeState({ position: { x: 10, y: 20, z: 30 } });
      const server = makeState({ position: { x: 10, y: 20, z: 30 } });
      const result = validatePosition(client, server);
      expect(result.valid).toBe(true);
      expect(result.drift).toBe(0);
    });

    it('should accept positions within drift tolerance', () => {
      const client = makeState({ position: { x: 10, y: 10, z: 10 } });
      const server = makeState({ position: { x: 11, y: 11, z: 11 } });
      const result = validatePosition(client, server);
      // drift = sqrt(1+1+1) ≈ 1.73, well within default tolerance of 50
      expect(result.valid).toBe(true);
      expect(result.drift).toBeCloseTo(1.73, 2);
    });

    it('should reject positions exceeding drift tolerance', () => {
      const client = makeState({ position: { x: 0, y: 0, z: 0 } });
      const server = makeState({ position: { x: 60, y: 0, z: 0 } });
      // drift = 60 > default maxPositionDrift (50)
      const result = validatePosition(client, server);
      expect(result.valid).toBe(false);
      expect(result.drift).toBe(60);
      expect(result.maxDrift).toBe(50);
    });

    it('should use custom maxPositionDrift from config', () => {
      const client = makeState({ position: { x: 0, y: 0, z: 0 } });
      const server = makeState({ position: { x: 40, y: 30, z: 0 } });
      // drift = 50, default threshold is 50 → valid
      const result = validatePosition(client, server, { maxPositionDrift: 40 });
      expect(result.valid).toBe(false);
    });

    it('should round drift to 2 decimal places', () => {
      const client = makeState({ position: { x: 0, y: 0, z: 0 } });
      const server = makeState({ position: { x: 1, y: 1, z: 1 } });
      // drift = sqrt(3) ≈ 1.732...
      const result = validatePosition(client, server);
      expect(result.drift).toBeCloseTo(1.73, 2);
    });
  });

  describe('positionDrift', () => {
    it('should calculate Euclidean distance between identical positions', () => {
      const drift = positionDrift(
        { x: 1, y: 2, z: 3 },
        { x: 1, y: 2, z: 3 },
      );
      expect(drift).toBe(0);
    });

    it('should calculate distance along one axis', () => {
      const drift = positionDrift(
        { x: 0, y: 0, z: 0 },
        { x: 5, y: 0, z: 0 },
      );
      expect(drift).toBe(5);
    });

    it('should calculate diagonal distance', () => {
      const drift = positionDrift(
        { x: 0, y: 0, z: 0 },
        { x: 3, y: 4, z: 0 },
      );
      expect(drift).toBe(5); // 3-4-5 triangle
    });

    it('should handle negative coordinates', () => {
      const drift = positionDrift(
        { x: -5, y: -5, z: -5 },
        { x: 0, y: 0, z: 0 },
      );
      expect(drift).toBe(Math.sqrt(5 * 5 * 3)); // sqrt(75) ≈ 8.66
    });

    it('should be symmetric', () => {
      const a = { x: 1, y: 2, z: 3 };
      const b = { x: 4, y: 5, z: 6 };
      expect(positionDrift(a, b)).toBe(positionDrift(b, a));
    });
  });

  describe('isPositionInBounds', () => {
    it('should accept positions at world center', () => {
      expect(isPositionInBounds({ x: 0, y: 0, z: 0 })).toBe(true);
    });

    it('should accept positions within world bounds', () => {
      expect(isPositionInBounds({ x: 10000, y: -10000, z: 1000 })).toBe(true);
    });

    it('should reject positions beyond world size on X', () => {
      expect(isPositionInBounds({ x: 20001, y: 0, z: 0 })).toBe(false);
    });

    it('should reject positions beyond world size on Y', () => {
      expect(isPositionInBounds({ x: 0, y: -20001, z: 0 })).toBe(false);
    });

    it('should reject negative Z values', () => {
      expect(isPositionInBounds({ x: 0, y: 0, z: -1 })).toBe(false);
    });

    it('should reject positions beyond world size on Z', () => {
      expect(isPositionInBounds({ x: 0, y: 0, z: 20001 })).toBe(false);
    });

    it('should accept positions at exact world boundary', () => {
      expect(isPositionInBounds({ x: 20000, y: -20000, z: 20000 })).toBe(true);
    });

    it('should handle boundary case: abs(z) <= WORLD_SIZE for negative Z', () => {
      // z must be >= 0, so negative Z always fails regardless of magnitude
      expect(isPositionInBounds({ x: 0, y: 0, z: -20000 })).toBe(false);
    });
  });

  describe('validateVelocity', () => {
    it('should accept zero velocity', () => {
      const state = makeState({ velocity: { x: 0, y: 0, z: 0 } });
      expect(validateVelocity(state, 100)).toBe(true);
    });

    it('should accept velocity within limits', () => {
      const state = makeState({ velocity: { x: 3, y: 4, z: 0 } });
      // magnitude = 5, limit = 100
      expect(validateVelocity(state, 100)).toBe(true);
    });

    it('should reject velocity exceeding limits', () => {
      const state = makeState({ velocity: { x: 100, y: 100, z: 100 } });
      // magnitude = sqrt(30000) ≈ 173.2
      expect(validateVelocity(state, 100)).toBe(false);
    });

    it('should accept velocity exactly at the limit', () => {
      const state = makeState({ velocity: { x: 3, y: 4, z: 0 } });
      // magnitude = 5
      expect(validateVelocity(state, 5)).toBe(true);
    });

    it('should calculate magnitude correctly', () => {
      const state = makeState({ velocity: { x: 1, y: 1, z: 1 } });
      // magnitude = sqrt(3) ≈ 1.732
      expect(validateVelocity(state, Math.sqrt(3))).toBe(true);
    });
  });

  describe('validatePositionChange', () => {
    it('should accept no position change', () => {
      const prev = makeState({ position: { x: 10, y: 10, z: 10 } });
      const next = makeState({ position: { x: 10, y: 10, z: 10 } });
      const result = validatePositionChange(prev, next, 100, 10);
      expect(result.valid).toBe(true);
      expect(result.drift).toBe(0);
    });

    it('should accept reasonable position change within speed limit', () => {
      const prev = makeState({ position: { x: 0, y: 0, z: 0 } });
      // In 1000ms at speed 10, expected max drift = 10
      const next = makeState({ position: { x: 5, y: 5, z: 0 } });
      // drift = sqrt(50) ≈ 7.07
      const result = validatePositionChange(prev, next, 1000, 10);
      expect(result.valid).toBe(true);
    });

    it('should reject position change exceeding expected drift', () => {
      const prev = makeState({ position: { x: 0, y: 0, z: 0 } });
      // In 1000ms at speed 10, expected max drift = 10
      const next = makeState({ position: { x: 20, y: 0, z: 0 } });
      // drift = 20 > 10
      const result = validatePositionChange(prev, next, 1000, 10);
      expect(result.valid).toBe(false);
    });

    it('should scale expected drift with elapsed time', () => {
      const prev = makeState({ position: { x: 0, y: 0, z: 0 } });
      // In 500ms at speed 10, expected max drift = 5
      const next = makeState({ position: { x: 3, y: 0, z: 0 } });
      // drift = 3 <= 5
      const result = validatePositionChange(prev, next, 500, 10);
      expect(result.valid).toBe(true);
    });

    it('should round drift to 2 decimal places', () => {
      const prev = makeState({ position: { x: 0, y: 0, z: 0 } });
      const next = makeState({ position: { x: 1, y: 2, z: 2 } });
      // drift = sqrt(1+4+4) = 3
      const result = validatePositionChange(prev, next, 1000, 100);
      expect(result.drift).toBe(3);
    });
  });

  describe('magnitude', () => {
    it('should return zero for zero vector', () => {
      expect(magnitude({ x: 0, y: 0, z: 0 })).toBe(0);
    });

    it('should calculate magnitude of a vector', () => {
      const mag = magnitude({ x: 3, y: 4, z: 0 });
      expect(mag).toBe(5);
    });

    it('should calculate magnitude in 3D', () => {
      const mag = magnitude({ x: 1, y: 2, z: 2 });
      expect(mag).toBe(3);
    });

    it('should handle negative components', () => {
      const mag = magnitude({ x: -3, y: -4, z: 0 });
      expect(mag).toBe(5);
    });

    it('should handle unit vector', () => {
      const mag = magnitude({ x: 1, y: 0, z: 0 });
      expect(mag).toBeCloseTo(1);
    });
  });
});
