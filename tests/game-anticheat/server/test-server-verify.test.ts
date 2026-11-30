// GAME-ANTICHEAT-SERVER test — Client state verification
// spec: GAME-ANTICHEAT-SERVER-R003
import { describe, it, expect } from 'vitest';
import {
  verifyClientState,
  verifySync,
  verifyVelocity,
  fullVerification,
  magnitude,
} from '../../../src/anticheat/server';
import type {
  ClientStateReport,
  ServerPlayerState,
  VerificationResult,
  ServerSyncReport,
} from '../../../src/anticheat/server';

const makeClientReport = (overrides: Partial<ClientStateReport> = {}): ClientStateReport => ({
  playerId: 'player-1',
  position: { x: 10, y: 20, z: 30 },
  velocity: { x: 1, y: 2, z: 0 },
  tick: 100,
  serverTick: 100,
  timestamp: Date.now(),
  ...overrides,
});

const makeServerState = (overrides: Partial<ServerPlayerState> = {}): ServerPlayerState => ({
  playerId: 'player-1',
  position: { x: 10, y: 20, z: 30 },
  velocity: { x: 0, y: 0, z: 0 },
  lastSeen: Date.now(),
  tick: 100,
  ...overrides,
});

describe('GAME-ANTICHEAT-SERVER-R003 — Client state verification', () => {
  describe('verifyClientState', () => {
    it('should accept matching state with zero drift', () => {
      const report = makeClientReport();
      const serverState = makeServerState();
      const result = verifyClientState(report, serverState);
      expect(result.valid).toBe(true);
      expect(result.tickDrift).toBe(0);
      expect(result.positionDrift).toBe(0);
    });

    it('should accept within tick drift tolerance', () => {
      const report = makeClientReport({ serverTick: 15 });
      const serverState = makeServerState({ tick: 10 });
      // tickDrift = 5 <= default maxTickDrift (10)
      const result = verifyClientState(report, serverState);
      expect(result.valid).toBe(true);
      expect(result.tickDrift).toBe(5);
    });

    it('should reject exceeding tick drift', () => {
      const report = makeClientReport({ serverTick: 25 });
      const serverState = makeServerState({ tick: 10 });
      // tickDrift = 15 > default maxTickDrift (10)
      const result = verifyClientState(report, serverState);
      expect(result.valid).toBe(false);
      expect(result.tickDrift).toBe(15);
    });

    it('should reject exceeding position drift', () => {
      const report = makeClientReport({ position: { x: 0, y: 0, z: 0 } });
      const serverState = makeServerState({ position: { x: 60, y: 0, z: 0 } });
      // positionDrift = 60 > default maxPositionDrift (50)
      const result = verifyClientState(report, serverState);
      expect(result.valid).toBe(false);
      expect(result.tickDrift).toBe(0);
    });

    it('should reject when both tick and position drift exceed', () => {
      const report = makeClientReport({
        serverTick: 50,
        position: { x: 0, y: 0, z: 0 },
      });
      const serverState = makeServerState({ tick: 10, position: { x: 60, y: 0, z: 0 } });
      const result = verifyClientState(report, serverState);
      expect(result.valid).toBe(false);
      expect(result.tickDrift).toBe(40);
    });

    it('should round position drift to 2 decimal places', () => {
      const report = makeClientReport({ position: { x: 0, y: 0, z: 0 } });
      const serverState = makeServerState({ position: { x: 1, y: 1, z: 1 } });
      // drift = sqrt(3) ≈ 1.732
      const result = verifyClientState(report, serverState);
      expect(result.positionDrift).toBeCloseTo(1.73, 2);
    });

    it('should use custom config values', () => {
      const report = makeClientReport({ serverTick: 25 });
      const serverState = makeServerState({ tick: 10 });
      const result = verifyClientState(report, serverState, { maxTickDrift: 20 });
      // tickDrift = 15 <= 20
      expect(result.valid).toBe(true);
    });

    it('should calculate tick drift as absolute difference', () => {
      const report = makeClientReport({ serverTick: 10 });
      const serverState = makeServerState({ tick: 25 });
      const result = verifyClientState(report, serverState);
      expect(result.tickDrift).toBe(15);
    });
  });

  describe('verifySync', () => {
    it('should accept matching ticks', () => {
      const report = makeClientReport({ serverTick: 100 });
      const result = verifySync(report, 100);
      expect(result.valid).toBe(true);
      expect(result.tickDrift).toBe(0);
      expect(result.clientTick).toBe(report.tick);
      expect(result.serverTick).toBe(100);
      expect(result.playerId).toBe(report.playerId);
    });

    it('should reject mismatched ticks beyond tolerance', () => {
      const report = makeClientReport({ serverTick: 50 });
      const result = verifySync(report, 100);
      expect(result.valid).toBe(false);
      expect(result.tickDrift).toBe(50);
    });

    it('should accept ticks within tolerance', () => {
      const report = makeClientReport({ serverTick: 95 });
      const result = verifySync(report, 100);
      expect(result.valid).toBe(true);
      expect(result.tickDrift).toBe(5);
    });

    it('should handle tick drift when server is ahead', () => {
      const report = makeClientReport({ serverTick: 90 });
      const result = verifySync(report, 100);
      expect(result.tickDrift).toBe(10);
    });

    it('should handle tick drift when client is ahead', () => {
      const report = makeClientReport({ serverTick: 110 });
      const result = verifySync(report, 100);
      expect(result.tickDrift).toBe(10);
    });

    it('should return client and server tick values', () => {
      const report = makeClientReport({ tick: 50, serverTick: 100 });
      const result = verifySync(report, 100);
      expect(result.clientTick).toBe(50);
      expect(result.serverTick).toBe(100);
    });

    it('should use default maxTickDrift', () => {
      const report = makeClientReport({ serverTick: 11 });
      const result = verifySync(report, 0);
      expect(result.valid).toBe(false);
    });
  });

  describe('verifyVelocity', () => {
    it('should accept zero velocity', () => {
      const report = makeClientReport({ velocity: { x: 0, y: 0, z: 0 } });
      expect(verifyVelocity(report, 100)).toBe(true);
    });

    it('should accept velocity within limit', () => {
      const report = makeClientReport({ velocity: { x: 3, y: 4, z: 0 } });
      // magnitude = 5
      expect(verifyVelocity(report, 100)).toBe(true);
    });

    it('should accept velocity at the limit', () => {
      const report = makeClientReport({ velocity: { x: 3, y: 4, z: 0 } });
      // magnitude = 5
      expect(verifyVelocity(report, 5)).toBe(true);
    });

    it('should reject velocity exceeding limit', () => {
      const report = makeClientReport({ velocity: { x: 100, y: 100, z: 100 } });
      // magnitude = sqrt(30000) ≈ 173.2
      expect(verifyVelocity(report, 100)).toBe(false);
    });

    it('should handle large velocity values', () => {
      const report = makeClientReport({ velocity: { x: 1000, y: 1000, z: 1000 } });
      expect(verifyVelocity(report, 100)).toBe(false);
    });
  });

  describe('fullVerification', () => {
    it('should pass when all checks pass', () => {
      const report = makeClientReport();
      const serverState = makeServerState();
      const result = fullVerification(report, serverState, 100);
      expect(result.position.valid).toBe(true);
      expect(result.sync.valid).toBe(true);
      expect(result.velocityValid).toBe(true);
      expect(result.overallValid).toBe(true);
    });

    it('should fail when position is invalid', () => {
      const report = makeClientReport({ position: { x: 0, y: 0, z: 0 } });
      const serverState = makeServerState({ position: { x: 60, y: 0, z: 0 } });
      const result = fullVerification(report, serverState, 100);
      expect(result.position.valid).toBe(false);
      expect(result.overallValid).toBe(false);
    });

    it('should fail when sync is invalid', () => {
      const report = makeClientReport({ serverTick: 50 });
      const serverState = makeServerState({ tick: 10 });
      const result = fullVerification(report, serverState, 100);
      expect(result.sync.valid).toBe(false);
      expect(result.overallValid).toBe(false);
    });

    it('should fail when velocity is invalid', () => {
      const report = makeClientReport({ velocity: { x: 100, y: 100, z: 100 } });
      const serverState = makeServerState();
      const result = fullVerification(report, serverState, 10);
      expect(result.velocityValid).toBe(false);
      expect(result.overallValid).toBe(false);
    });

    it('should pass when only velocity exceeds but position and sync pass', () => {
      const report = makeClientReport();
      const serverState = makeServerState();
      // velocity is {x:1, y:2, z:0} = magnitude 3, limit 100 → passes
      const result = fullVerification(report, serverState, 100);
      expect(result.overallValid).toBe(true);
    });

    it('should combine all validation results', () => {
      const report = makeClientReport({
        position: { x: 0, y: 0, z: 0 },
        serverTick: 50,
        velocity: { x: 100, y: 100, z: 100 },
      });
      const serverState = makeServerState({
        position: { x: 60, y: 0, z: 0 },
        tick: 10,
      });
      const result = fullVerification(report, serverState, 10);
      expect(result.overallValid).toBe(false);
      expect(result.position.valid).toBe(false);
      expect(result.sync.valid).toBe(false);
      expect(result.velocityValid).toBe(false);
    });
  });

  describe('magnitude (server verify)', () => {
    it('should calculate vector magnitude', () => {
      expect(magnitude({ x: 3, y: 4, z: 0 })).toBe(5);
    });

    it('should return zero for zero vector', () => {
      expect(magnitude({ x: 0, y: 0, z: 0 })).toBe(0);
    });

    it('should be symmetric with negative values', () => {
      const m1 = magnitude({ x: -3, y: -4, z: 0 });
      const m2 = magnitude({ x: 3, y: 4, z: 0 });
      expect(m1).toBe(m2);
    });
  });
});
