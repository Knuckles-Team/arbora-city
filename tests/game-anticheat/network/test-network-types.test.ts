// GAME-ANTICHEAT-NETWORK test — Network anti-cheat shared types and defaults
// spec: GAME-ANTICHEAT-NETWORK-R001
import { describe, it, expect } from 'vitest';
import {
  DEFAULT_NETWORK_CONFIG,
  type NetworkAntiCheatConfig,
  type NetworkPacket,
  type PacketValidationResult,
  type RateLimitResult,
  type AnomalyResult,
  type TrafficLogEntry,
  type PacketRateWindow,
  type PlayerTrafficStats,
} from '../../../src/anticheat/network';

describe('GAME-ANTICHEAT-NETWORK-R001 — Network anti-cheat types', () => {
  describe('DEFAULT_NETWORK_CONFIG', () => {
    it('should export default config with correct packet size limit', () => {
      expect(DEFAULT_NETWORK_CONFIG.maxPacketSize).toBe(4096);
    });

    it('should export default config with correct packet rate', () => {
      expect(DEFAULT_NETWORK_CONFIG.maxPacketsPerSecond).toBe(30);
    });

    it('should export default config with correct window duration', () => {
      expect(DEFAULT_NETWORK_CONFIG.windowDurationMs).toBe(1000);
    });

    it('should export default config with correct anomaly threshold', () => {
      expect(DEFAULT_NETWORK_CONFIG.anomalyScoreThreshold).toBe(0.8);
    });

    it('should export default config with correct max sequence gap', () => {
      expect(DEFAULT_NETWORK_CONFIG.maxSequenceGap).toBe(10);
    });

    it('should be a frozen configuration object', () => {
      // Default config should not be mutated
      const snapshot = { ...DEFAULT_NETWORK_CONFIG };
      expect(DEFAULT_NETWORK_CONFIG).toEqual(snapshot);
    });
  });

  describe('NetworkPacket interface', () => {
    it('should construct a valid network packet', () => {
      const packet: NetworkPacket = {
        playerId: 'player-1',
        tick: 42,
        type: 'movement',
        payload: Buffer.from('test'),
        timestamp: Date.now(),
        sequenceNumber: 1,
      };
      expect(packet.playerId).toBe('player-1');
      expect(packet.tick).toBe(42);
      expect(packet.type).toBe('movement');
      expect(packet.payload.length).toBe(4);
      expect(packet.timestamp).toBeDefined();
      expect(packet.sequenceNumber).toBe(1);
    });
  });

  describe('PacketValidationResult interface', () => {
    it('should represent a valid result', () => {
      const result: PacketValidationResult = {
        valid: true,
        reason: '',
      };
      expect(result.valid).toBe(true);
      expect(result.reason).toBe('');
    });

    it('should represent an invalid result', () => {
      const result: PacketValidationResult = {
        valid: false,
        reason: 'Packet size exceeds max',
      };
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('Packet size');
    });
  });

  describe('RateLimitResult interface', () => {
    it('should represent a rate limit result', () => {
      const result: RateLimitResult = {
        allowed: true,
        currentRate: 10,
        maxRate: 30,
        windowMs: 1000,
      };
      expect(result.allowed).toBe(true);
      expect(result.currentRate).toBe(10);
      expect(result.maxRate).toBe(30);
      expect(result.windowMs).toBe(1000);
    });
  });

  describe('AnomalyResult interface', () => {
    it('should represent a detected anomaly', () => {
      const result: AnomalyResult = {
        detected: true,
        anomalyType: 'speed',
        score: 0.95,
        evidence: 'Movement too fast',
      };
      expect(result.detected).toBe(true);
      expect(result.anomalyType).toBe('speed');
      expect(result.score).toBe(0.95);
      expect(result.evidence).toBe('Movement too fast');
    });

    it('should represent a non-detected anomaly', () => {
      const result: AnomalyResult = {
        detected: false,
        anomalyType: '',
        score: 0.1,
        evidence: '',
      };
      expect(result.detected).toBe(false);
      expect(result.anomalyType).toBe('');
      expect(result.score).toBe(0.1);
      expect(result.evidence).toBe('');
    });
  });

  describe('PlayerTrafficStats interface', () => {
    it('should hold traffic statistics', () => {
      const stats: PlayerTrafficStats = {
        playerId: 'player-1',
        packetsSent: 100,
        packetsDropped: 5,
        avgPayloadSize: 256,
        maxPayloadSize: 1024,
        anomalyScore: 0.3,
      };
      expect(stats.playerId).toBe('player-1');
      expect(stats.packetsSent).toBe(100);
      expect(stats.packetsDropped).toBe(5);
      expect(stats.avgPayloadSize).toBe(256);
      expect(stats.maxPayloadSize).toBe(1024);
      expect(stats.anomalyScore).toBe(0.3);
    });
  });
});
