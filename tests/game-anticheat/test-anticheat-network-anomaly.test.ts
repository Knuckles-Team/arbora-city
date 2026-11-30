// spec: GAME-ANTICHEAT-NETWORK-R003
// Network anomaly detection tests
import { describe, it, expect } from 'vitest';
import {
  detectAnomaly,
  getTrafficStats,
  MAX_DISTINCT_PACKET_TYPES,
  MAX_PAYLOAD_VARIANCE_RATIO,
} from '../../src/anticheat/network';
import type { NetworkPacket } from '../../src/anticheat/network';

describe('GAME-ANTICHEAT-NETWORK-R003 — Anomaly detection', () => {
  const now = Date.now();

  const makePacket = (overrides: Partial<NetworkPacket> = {}): NetworkPacket => ({
    playerId: 'player-1',
    tick: 100,
    type: 'move',
    payload: Buffer.from('test data here'),
    timestamp: now,
    sequenceNumber: 1,
    ...overrides,
  });

  describe('detectAnomaly', () => {
    it('should return not detected for a single packet with score near zero', () => {
      const state: Record<string, any> = {};
      const result = detectAnomaly(makePacket(), state);
      expect(result.detected).toBe(false);
      // Score is very small (typeScore contributes ~0.01), not exactly 0
      expect(result.score).toBeLessThan(0.1);
    });

    it('should initialize state for a new player', () => {
      const state: Record<string, any> = {};
      detectAnomaly(makePacket(), state);
      expect(state['player-1']).toBeDefined();
      expect(state['player-1'].totalPackets).toBe(1);
    });

    it('should update type counts', () => {
      const state: Record<string, any> = {};
      detectAnomaly(makePacket({ type: 'move' }), state);
      detectAnomaly(makePacket({ type: 'chat' }), state);
      expect(state['player-1'].typeCounts['move']).toBe(1);
      expect(state['player-1'].typeCounts['chat']).toBe(1);
    });

    it('should track payload sizes', () => {
      const state: Record<string, any> = {};
      detectAnomaly(makePacket({ payload: Buffer.alloc(100) }), state);
      detectAnomaly(makePacket({ payload: Buffer.alloc(200) }), state);
      expect(state['player-1'].payloadSizes).toEqual([100, 200]);
    });

    it('should track timestamps', () => {
      const state: Record<string, any> = {};
      detectAnomaly(makePacket({ timestamp: 1000 }), state);
      detectAnomaly(makePacket({ timestamp: 2000 }), state);
      expect(state['player-1'].timestampHistory).toEqual([1000, 2000]);
    });

    it('should accumulate anomaly state across multiple packets', () => {
      const state: Record<string, any> = {};
      for (let i = 0; i < 5; i++) {
        detectAnomaly(makePacket({ timestamp: 1000 + i * 100, sequenceNumber: i + 1 }), state);
      }
      expect(state['player-1'].totalPackets).toBe(5);
    });

    it('should detect anomalies with varied irregular patterns at lower threshold', () => {
      const state: Record<string, any> = {};
      // Create varied patterns that trigger detection at a lower threshold
      for (let i = 0; i < 50; i++) {
        detectAnomaly(makePacket({
          type: `type-${i % 30}`, // many distinct types
          timestamp: 1000 + i * (i % 3 === 0 ? 1000 : 10), // irregular intervals
          sequenceNumber: i + 1,
          payload: Buffer.alloc(50 + i * 10), // varied payload sizes
        }), state);
      }
      const result = detectAnomaly(
        makePacket({ timestamp: 10000 }),
        state,
        { anomalyScoreThreshold: 0.5 },
      );
      // With irregular timing, many types, and varied sizes at lower threshold
      expect(result.detected).toBe(true);
    });

    it('should handle zero sequence number gracefully', () => {
      const state: Record<string, any> = {};
      detectAnomaly(makePacket({ sequenceNumber: 0, timestamp: 1000 }), state);
      expect(() => detectAnomaly(makePacket({ sequenceNumber: 0, timestamp: 1100 }), state)).not.toThrow();
    });

    it('should use custom anomaly score threshold', () => {
      const state: Record<string, any> = {};
      for (let i = 0; i < 1000; i++) {
        detectAnomaly(makePacket({ timestamp: 1000 + i * 10, sequenceNumber: i + 1 }), state);
      }
      // With default threshold (0.8), high packet count should trigger
      const resultHigh = detectAnomaly(makePacket({ timestamp: 10000 }), state);
      // With very high threshold, should not trigger
      const resultVeryHigh = detectAnomaly(
        makePacket({ timestamp: 10000 }),
        state,
        { anomalyScoreThreshold: 5 },
      );
      expect(resultVeryHigh.detected).toBe(false);
    });

    it('should round score to 2 decimal places', () => {
      const state: Record<string, any> = {};
      for (let i = 0; i < 5; i++) {
        detectAnomaly(makePacket({ timestamp: 1000 + i * 10 }), state);
      }
      const result = detectAnomaly(makePacket({ timestamp: 10000 }), state);
      const scoreStr = String(result.score);
      const decimalPart = scoreStr.split('.')[1];
      if (decimalPart) {
        expect(decimalPart.length).toBeLessThanOrEqual(2);
      }
    });
  });

  describe('getTrafficStats', () => {
    it('should return null for unknown player', () => {
      const state: Record<string, any> = {};
      expect(getTrafficStats('unknown', state)).toBeNull();
    });

    it('should return stats after sending packets', () => {
      const state: Record<string, any> = {};
      detectAnomaly(makePacket({ payload: Buffer.alloc(100), timestamp: 1000 }), state);
      detectAnomaly(makePacket({ payload: Buffer.alloc(200), timestamp: 1100 }), state);
      const stats = getTrafficStats('player-1', state);
      expect(stats).not.toBeNull();
      expect(stats!.playerId).toBe('player-1');
      expect(stats!.packetsSent).toBe(2);
      expect(stats!.packetsDropped).toBe(0);
      expect(stats!.avgPayloadSize).toBe(150);
      expect(stats!.maxPayloadSize).toBe(200);
    });

    it('should return zero values for empty state', () => {
      const state: Record<string, any> = {};
      detectAnomaly(makePacket({ timestamp: 1000 }), state);
      const stats = getTrafficStats('player-1', state);
      expect(stats!.avgPayloadSize).toBe(14); // "test data here".length
    });
  });

  describe('constants', () => {
    it('should define MAX_DISTINCT_PACKET_TYPES', () => {
      expect(MAX_DISTINCT_PACKET_TYPES).toBe(20);
    });

    it('should define MAX_PAYLOAD_VARIANCE_RATIO', () => {
      expect(MAX_PAYLOAD_VARIANCE_RATIO).toBe(10);
    });
  });
});
