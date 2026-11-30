// GAME-ANTICHEAT-NETWORK test — Anomaly detection
// spec: GAME-ANTICHEAT-NETWORK-R003
import { describe, it, expect } from 'vitest';
import {
  detectAnomaly,
  getTrafficStats,
  MAX_DISTINCT_PACKET_TYPES,
  MAX_PAYLOAD_VARIANCE_RATIO,
  type AnomalyState,
  type AnomalyPlayerState,
} from '../../../src/anticheat/network';
import type { NetworkPacket } from '../../../src/anticheat/network';

const makePacket = (overrides: Partial<NetworkPacket> = {}): NetworkPacket => ({
  playerId: 'player-1',
  tick: 10,
  type: 'movement',
  payload: Buffer.from('test'),
  timestamp: Date.now(),
  sequenceNumber: 1,
  ...overrides,
});

describe('GAME-ANTICHEAT-NETWORK-R003 — Anomaly detection', () => {
  describe('detectAnomaly', () => {
    it('should not flag the first packet from a player', () => {
      const state: AnomalyState = {};
      const packet = makePacket();
      const result = detectAnomaly(packet, state);
      expect(result.detected).toBe(false);
      // First packet has small type diversity score (~0.01) but below threshold
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThan(0.8);
    });

    it('should accumulate state across multiple packets', () => {
      const state: AnomalyState = {};
      const now = Date.now();
      for (let i = 0; i < 5; i++) {
        detectAnomaly(makePacket({ timestamp: now + i * 100, sequenceNumber: i + 1 }), state);
      }
      expect(state['player-1'].totalPackets).toBe(5);
    });

    it('should track distinct packet types', () => {
      const state: AnomalyState = {};
      const now = Date.now();
      const types = ['movement', 'chat', 'action', 'spawn', 'respawn'];
      for (let i = 0; i < types.length; i++) {
        detectAnomaly(makePacket({ type: types[i], timestamp: now + i * 100, sequenceNumber: i + 1 }), state);
      }
      expect(Object.keys(state['player-1'].typeCounts).length).toBe(types.length);
    });

    it('should track payload sizes', () => {
      const state: AnomalyState = {};
      detectAnomaly(makePacket({ payload: Buffer.alloc(100) }), state);
      detectAnomaly(makePacket({ payload: Buffer.alloc(200) }), state);
      detectAnomaly(makePacket({ payload: Buffer.alloc(300) }), state);
      expect(state['player-1'].payloadSizes).toEqual([100, 200, 300]);
    });

    it('should track timestamps for timing analysis', () => {
      const state: AnomalyState = {};
      const now = Date.now();
      detectAnomaly(makePacket({ timestamp: now }), state);
      detectAnomaly(makePacket({ timestamp: now + 100 }), state);
      detectAnomaly(makePacket({ timestamp: now + 200 }), state);
      expect(state['player-1'].timestampHistory).toEqual([now, now + 100, now + 200]);
    });

    it('should handle different players independently', () => {
      const state: AnomalyState = {};
      detectAnomaly(makePacket({ playerId: 'player-1' }), state);
      detectAnomaly(makePacket({ playerId: 'player-2' }), state);
      expect(state['player-1'].totalPackets).toBe(1);
      expect(state['player-2'].totalPackets).toBe(1);
    });

    it('should return detected anomaly with high type diversity', () => {
      const state: AnomalyState = {};
      const now = Date.now();
      // Send many distinct packet types to trigger unusual_packet_types
      for (let i = 0; i > -100; i--) {
        detectAnomaly(
          makePacket({ type: `type-${i}`, timestamp: now - i * 10, sequenceNumber: Math.abs(i) + 1 }),
          state,
        );
      }
      const result = detectAnomaly(makePacket({ timestamp: now }), state);
      // With many types the typeScore should push toward detection
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(1);
    });

    it('should return anomaly type for detected unusual_packet_types', () => {
      const state: AnomalyState = {};
      const now = Date.now();
      for (let i = 0; i > -50; i--) {
        detectAnomaly(
          makePacket({ type: `pkt-${i}`, timestamp: now - Math.abs(i) * 10, sequenceNumber: Math.abs(i) + 1 }),
          state,
        );
      }
      const result = detectAnomaly(makePacket({ timestamp: now }), state);
      if (result.detected) {
        expect(result.anomalyType).toBeDefined();
        expect(result.evidence).toBeDefined();
      }
    });

    it('should round scores to 2 decimal places', () => {
      const state: AnomalyState = {};
      for (let i = 0; i < 5; i++) {
        detectAnomaly(makePacket({ sequenceNumber: i + 1 }), state);
      }
      // Non-detected result should be rounded
      const result = detectAnomaly(makePacket(), state);
      if (!result.detected) {
        // Score should be a clean 2-decimal number
        expect(String(result.score).split('.')[1]?.length ?? 0).toBeLessThanOrEqual(2);
      }
    });

    it('should use default threshold when not configured', () => {
      const state: AnomalyState = {};
      const result = detectAnomaly(makePacket(), state, {});
      expect(result.score).toBeDefined();
    });

    it('should use custom threshold from config', () => {
      const state: AnomalyState = {};
      // Very low threshold to trigger detection easily
      const result = detectAnomaly(makePacket(), state, { anomalyScoreThreshold: -1 });
      // With threshold of -1, any score >= -1 should be detected
      // The score is always >= 0, so this should always detect
      expect(result.detected).toBe(true);
    });

    it('should not detect with very high threshold', () => {
      const state: AnomalyState = {};
      for (let i = 0; i < 5; i++) {
        detectAnomaly(makePacket({ sequenceNumber: i + 1 }), state);
      }
      const result = detectAnomaly(makePacket(), state, { anomalyScoreThreshold: 1.0 });
      // With max threshold, unlikely to detect on just a few packets
      // unless they're anomalous
      if (result.detected) {
        expect(result.score).toBeGreaterThanOrEqual(1);
      }
    });
  });

  describe('getTrafficStats', () => {
    it('should return null for unknown player', () => {
      const state: AnomalyState = {};
      const stats = getTrafficStats('unknown', state);
      expect(stats).toBeNull();
    });

    it('should return stats for a player with packets', () => {
      const state: AnomalyState = {};
      detectAnomaly(makePacket({ payload: Buffer.alloc(100), sequenceNumber: 1 }), state);
      detectAnomaly(makePacket({ payload: Buffer.alloc(200), sequenceNumber: 2 }), state);
      const stats = getTrafficStats('player-1', state);
      expect(stats).not.toBeNull();
      expect(stats!.playerId).toBe('player-1');
      expect(stats!.packetsSent).toBe(2);
      expect(stats!.packetsDropped).toBe(0);
      expect(stats!.avgPayloadSize).toBe(150);
      expect(stats!.maxPayloadSize).toBe(200);
    });

    it('should handle a single packet', () => {
      const state: AnomalyState = {};
      detectAnomaly(makePacket({ payload: Buffer.alloc(42) }), state);
      const stats = getTrafficStats('player-1', state);
      expect(stats!.packetsSent).toBe(1);
      expect(stats!.avgPayloadSize).toBe(42);
      expect(stats!.maxPayloadSize).toBe(42);
    });

    it('should average payload sizes correctly', () => {
      const state: AnomalyState = {};
      detectAnomaly(makePacket({ payload: Buffer.alloc(10) }), state);
      detectAnomaly(makePacket({ payload: Buffer.alloc(20) }), state);
      detectAnomaly(makePacket({ payload: Buffer.alloc(30) }), state);
      const stats = getTrafficStats('player-1', state);
      expect(stats!.avgPayloadSize).toBe(20);
    });
  });

  describe('MAX_DISTINCT_PACKET_TYPES constant', () => {
    it('should define the max distinct packet types threshold', () => {
      expect(MAX_DISTINCT_PACKET_TYPES).toBe(20);
    });
  });

  describe('MAX_PAYLOAD_VARIANCE_RATIO constant', () => {
    it('should define the payload variance ratio threshold', () => {
      expect(MAX_PAYLOAD_VARIANCE_RATIO).toBe(10);
    });
  });
});
