// spec: GAME-ANTICHEAT-SERVER-R003
// Server client state verification tests
import { describe, it, expect } from 'vitest';
import {
  verifyClientState,
  verifySync,
  verifyVelocity,
  fullVerification,
  magnitude,
} from '../../src/anticheat/server';

describe('GAME-ANTICHEAT-SERVER-R003 — Client state verification', () => {
  const baseClientReport = {
    playerId: 'player-1',
    position: { x: 10, y: 20, z: 30 },
    velocity: { x: 1, y: 2, z: 2 },
    tick: 100,
    serverTick: 100,
    timestamp: 1000,
  };

  const baseServerState = {
    playerId: 'player-1',
    position: { x: 10, y: 20, z: 30 },
    velocity: { x: 1, y: 2, z: 2 },
    lastSeen: 1000,
    tick: 100,
  };

  describe('verifyClientState', () => {
    it('should accept exact match', () => {
      const result = verifyClientState(baseClientReport, baseServerState);
      expect(result.valid).toBe(true);
      expect(result.tickDrift).toBe(0);
      expect(result.positionDrift).toBe(0);
    });

    it('should accept within drift tolerance', () => {
      const report = { ...baseClientReport, position: { x: 10, y: 20, z: 32 } };
      const result = verifyClientState(report, baseServerState);
      // drift = 2, maxDrift = 50 → valid
      expect(result.valid).toBe(true);
    });

    it('should reject excessive position drift', () => {
      const report = { ...baseClientReport, position: { x: 10, y: 20, z: 80 } };
      // drift = 50 from base (10,20,30) → still valid at boundary
      const result2 = verifyClientState(report, baseServerState);
      // Actually need more: drift from {10,20,30} to {10,20,80} = 50 → valid
      // Use more extreme: {10,20,30} to {10,20,90} = 60 → invalid
      const report3 = { ...baseClientReport, position: { x: 10, y: 20, z: 90 } };
      const result3 = verifyClientState(report3, baseServerState);
      expect(result3.valid).toBe(false);
    });

    it('should reject excessive tick drift', () => {
      const report = { ...baseClientReport, serverTick: 20 };
      const result = verifyClientState(report, baseServerState);
      // tickDrift = 80, maxTickDrift = 10 → invalid
      expect(result.valid).toBe(false);
      expect(result.tickDrift).toBe(80);
    });

    it('should accept boundary tick drift', () => {
      const report = { ...baseClientReport, serverTick: 90 };
      const result = verifyClientState(report, baseServerState);
      // tickDrift = 10, maxTickDrift = 10 → valid
      expect(result.valid).toBe(true);
    });

    it('should accept valid tick drift', () => {
      const report = { ...baseClientReport, serverTick: 95 };
      const result = verifyClientState(report, baseServerState);
      // tickDrift = 5 → valid
      expect(result.valid).toBe(true);
    });

    it('should use custom config', () => {
      const report = { ...baseClientReport, position: { x: 0, y: 0, z: 0 } };
      const result = verifyClientState(report, baseServerState, { maxPositionDrift: 100 });
      // drift = sqrt(300) ≈ 17.32 ≤ 100 → valid
      expect(result.valid).toBe(true);
    });

    it('should round position drift', () => {
      const report = { ...baseClientReport, position: { x: 10, y: 20, z: 30.1 } };
      const result = verifyClientState(report, baseServerState);
      expect(result.positionDrift).toBeCloseTo(0.1, 5);
    });
  });

  describe('verifySync', () => {
    it('should accept exact tick sync', () => {
      const result = verifySync(baseClientReport, 100);
      expect(result.valid).toBe(true);
      expect(result.tickDrift).toBe(0);
      expect(result.playerId).toBe('player-1');
      expect(result.clientTick).toBe(100);
      expect(result.serverTick).toBe(100);
    });

    it('should reject large tick drift', () => {
      const result = verifySync(baseClientReport, 200);
      // tickDrift = 100 > 10 → invalid
      expect(result.valid).toBe(false);
      expect(result.tickDrift).toBe(100);
    });

    it('should accept within tick drift tolerance', () => {
      const result = verifySync(baseClientReport, 95);
      expect(result.valid).toBe(true);
      expect(result.tickDrift).toBe(5);
    });
  });

  describe('verifyVelocity', () => {
    it('should accept velocity within bounds', () => {
      // velocity magnitude = sqrt(1+4+4) = 3
      expect(verifyVelocity(baseClientReport, 10)).toBe(true);
    });

    it('should reject excessive velocity', () => {
      const report = { ...baseClientReport, velocity: { x: 10, y: 10, z: 10 } };
      // magnitude = sqrt(300) ≈ 17.32
      expect(verifyVelocity(report, 10)).toBe(false);
    });

    it('should accept at exact max speed', () => {
      const report = { ...baseClientReport, velocity: { x: 10, y: 0, z: 0 } };
      expect(verifyVelocity(report, 10)).toBe(true);
    });

    it('should handle zero velocity', () => {
      const report = { ...baseClientReport, velocity: { x: 0, y: 0, z: 0 } };
      expect(verifyVelocity(report, 0)).toBe(true);
    });
  });

  describe('fullVerification', () => {
    it('should pass full verification when all checks pass', () => {
      const report = {
        ...baseClientReport,
        position: { x: 10, y: 20, z: 30 },
        serverTick: 100,
        velocity: { x: 1, y: 2, z: 2 },
      };
      const result = fullVerification(report, baseServerState, 10);
      expect(result.overallValid).toBe(true);
      expect(result.position.valid).toBe(true);
      expect(result.sync.valid).toBe(true);
      expect(result.velocityValid).toBe(true);
    });

    it('should fail when position check fails', () => {
      const report = {
        ...baseClientReport,
        position: { x: 10, y: 20, z: 90 }, // drift = 60 > 50
      };
      const result = fullVerification(report, baseServerState, 10);
      expect(result.overallValid).toBe(false);
      expect(result.position.valid).toBe(false);
    });

    it('should fail when sync check fails', () => {
      const report = {
        ...baseClientReport,
        serverTick: 20,
      };
      const result = fullVerification(report, baseServerState, 10);
      expect(result.overallValid).toBe(false);
      expect(result.sync.valid).toBe(false);
    });

    it('should fail when velocity check fails', () => {
      const report = {
        ...baseClientReport,
        velocity: { x: 20, y: 0, z: 0 },
      };
      const result = fullVerification(report, baseServerState, 5);
      expect(result.overallValid).toBe(false);
      expect(result.velocityValid).toBe(false);
    });

    it('should fail when all checks fail', () => {
      const report = {
        ...baseClientReport,
        position: { x: 0, y: 0, z: 0 },
        serverTick: 20,
        velocity: { x: 20, y: 20, z: 20 },
      };
      const result = fullVerification(report, baseServerState, 1);
      expect(result.overallValid).toBe(false);
    });
  });

  describe('magnitude', () => {
    it('should compute magnitude correctly', () => {
      expect(magnitude({ x: 3, y: 4, z: 0 })).toBeCloseTo(5);
    });

    it('should return 0 for zero vector', () => {
      expect(magnitude({ x: 0, y: 0, z: 0 })).toBe(0);
    });

    it('should handle 3D vector', () => {
      expect(magnitude({ x: 1, y: 2, z: 2 })).toBeCloseTo(3);
    });
  });
});
