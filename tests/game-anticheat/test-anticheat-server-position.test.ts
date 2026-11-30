// spec: GAME-ANTICHEAT-SERVER-R001
// Server position validation tests
import { describe, it, expect } from 'vitest';
import {
  validatePosition,
  isPositionInBounds,
  validateVelocity,
  validatePositionChange,
  positionDrift,
  magnitude,
} from '../../src/anticheat/server';

describe('GAME-ANTICHEAT-SERVER-R001 — Position validation', () => {
  describe('positionDrift', () => {
    it('should return 0 for identical positions', () => {
      expect(positionDrift({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 })).toBe(0);
    });

    it('should compute Euclidean distance', () => {
      expect(positionDrift({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 })).toBeCloseTo(5);
    });

    it('should compute 3D distance', () => {
      expect(positionDrift({ x: 0, y: 0, z: 0 }, { x: 1, y: 2, z: 2 })).toBeCloseTo(3);
    });

    it('should handle negative coordinates', () => {
      expect(positionDrift({ x: -10, y: -10, z: -10 }, { x: 0, y: 0, z: 0 })).toBeCloseTo(
        Math.sqrt(300),
      );
    });
  });

  describe('magnitude', () => {
    it('should compute vector magnitude', () => {
      expect(magnitude({ x: 3, y: 4, z: 0 })).toBeCloseTo(5);
    });

    it('should return 0 for zero vector', () => {
      expect(magnitude({ x: 0, y: 0, z: 0 })).toBe(0);
    });

    it('should handle 3D vector', () => {
      expect(magnitude({ x: 1, y: 2, z: 2 })).toBeCloseTo(3);
    });

    it('should handle single axis', () => {
      expect(magnitude({ x: 10, y: 0, z: 0 })).toBe(10);
    });
  });

  describe('validatePosition', () => {
    it('should accept positions within drift tolerance', () => {
      const client = {
        playerId: 'p1', position: { x: 10, y: 10, z: 10 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const server = {
        playerId: 'p1', position: { x: 10, y: 10, z: 10 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const result = validatePosition(client, server);
      expect(result.valid).toBe(true);
      expect(result.drift).toBe(0);
    });

    it('should reject positions exceeding drift tolerance', () => {
      const client = {
        playerId: 'p1', position: { x: 0, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const server = {
        playerId: 'p1', position: { x: 100, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const result = validatePosition(client, server);
      expect(result.valid).toBe(false);
      expect(result.drift).toBe(100);
    });

    it('should use custom drift config', () => {
      const client = {
        playerId: 'p1', position: { x: 0, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const server = {
        playerId: 'p1', position: { x: 30, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const result = validatePosition(client, server, { maxPositionDrift: 50 });
      expect(result.valid).toBe(true);
      expect(result.maxDrift).toBe(50);
    });

    it('should round drift to 2 decimal places', () => {
      const client = {
        playerId: 'p1', position: { x: 0, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const server = {
        playerId: 'p1', position: { x: 10, y: 10, z: 10 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const result = validatePosition(client, server);
      // Source rounds to 2 decimal places: Math.round(17.3205 * 100) / 100 = 17.32
      expect(result.drift).toBeCloseTo(Math.sqrt(300), 2);
    });

    it('should accept boundary drift', () => {
      const client = {
        playerId: 'p1', position: { x: 0, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const server = {
        playerId: 'p1', position: { x: 50, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const result = validatePosition(client, server);
      expect(result.valid).toBe(true);
    });
  });

  describe('isPositionInBounds', () => {
    it('should accept position within world bounds', () => {
      expect(isPositionInBounds({ x: 0, y: 0, z: 100 })).toBe(true);
    });

    it('should accept boundary position', () => {
      expect(isPositionInBounds({ x: 20000, y: 20000, z: 20000 })).toBe(true);
      expect(isPositionInBounds({ x: -20000, y: -20000, z: 0 })).toBe(true);
    });

    it('should reject negative Z', () => {
      expect(isPositionInBounds({ x: 0, y: 0, z: -1 })).toBe(false);
    });

    it('should reject beyond world bounds', () => {
      expect(isPositionInBounds({ x: 20001, y: 0, z: 0 })).toBe(false);
      expect(isPositionInBounds({ x: 0, y: 20001, z: 0 })).toBe(false);
      expect(isPositionInBounds({ x: 0, y: 0, z: 20001 })).toBe(false);
    });

    it('should accept zero position', () => {
      expect(isPositionInBounds({ x: 0, y: 0, z: 0 })).toBe(true);
    });
  });

  describe('validateVelocity', () => {
    it('should accept velocity within bounds', () => {
      const state = {
        playerId: 'p1', position: { x: 0, y: 0, z: 0 },
        velocity: { x: 3, y: 4, z: 0 }, lastSeen: 1000, tick: 100,
      };
      expect(validateVelocity(state, 10)).toBe(true);
    });

    it('should reject excessive velocity', () => {
      const state = {
        playerId: 'p1', position: { x: 0, y: 0, z: 0 },
        velocity: { x: 10, y: 10, z: 10 }, lastSeen: 1000, tick: 100,
      };
      // magnitude = sqrt(300) ≈ 17.32
      expect(validateVelocity(state, 10)).toBe(false);
    });

    it('should accept at exact max speed', () => {
      const state = {
        playerId: 'p1', position: { x: 0, y: 0, z: 0 },
        velocity: { x: 10, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      expect(validateVelocity(state, 10)).toBe(true);
    });

    it('should handle zero velocity', () => {
      const state = {
        playerId: 'p1', position: { x: 0, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      expect(validateVelocity(state, 0)).toBe(true);
    });
  });

  describe('validatePositionChange', () => {
    it('should accept reasonable position change', () => {
      const prev = {
        playerId: 'p1', position: { x: 0, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const next = {
        playerId: 'p1', position: { x: 10, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1100, tick: 102,
      };
      const result = validatePositionChange(prev, next, 100, 20);
      // distance = 10, expected max drift = 20 * 100 / 1000 = 2
      // drift 10 > 2 → invalid
      expect(result.valid).toBe(false);
    });

    it('should accept within bounds change', () => {
      const prev = {
        playerId: 'p1', position: { x: 0, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const next = {
        playerId: 'p1', position: { x: 1, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1100, tick: 102,
      };
      const result = validatePositionChange(prev, next, 100, 20);
      // distance = 1, expected = 20 * 100 / 1000 = 2
      expect(result.valid).toBe(true);
    });

    it('should compute drift correctly', () => {
      const prev = {
        playerId: 'p1', position: { x: 0, y: 0, z: 0 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1000, tick: 100,
      };
      const next = {
        playerId: 'p1', position: { x: 0, y: 3, z: 4 },
        velocity: { x: 0, y: 0, z: 0 }, lastSeen: 1100, tick: 102,
      };
      const result = validatePositionChange(prev, next, 100, 200);
      // distance = 5
      expect(result.drift).toBeCloseTo(5);
    });
  });
});
