// spec: GAME-ANTICHEAT-NETWORK-R004
// Network traffic logging tests
import { describe, it, expect } from 'vitest';
import {
  createTrafficLogger,
  logTraffic,
  getTrafficEntries,
  getEntriesByType,
  getEntriesInRange,
  getTrafficSummary,
  MAX_LOG_ENTRIES,
} from '../../src/anticheat/network';
import type { NetworkPacket } from '../../src/anticheat/network';

describe('GAME-ANTICHEAT-NETWORK-R004 — Traffic logging', () => {
  const now = Date.now();

  const makePacket = (overrides: Partial<NetworkPacket> = {}): NetworkPacket => ({
    playerId: 'player-1',
    tick: 100,
    type: 'move',
    payload: Buffer.from('test data'),
    timestamp: now,
    sequenceNumber: 1,
    ...overrides,
  });

  describe('createTrafficLogger', () => {
    it('should create a traffic logger with empty entries', () => {
      const logger = createTrafficLogger('player-1');
      expect(logger.playerId).toBe('player-1');
      expect(logger.entries).toEqual([]);
    });
  });

  describe('logTraffic', () => {
    it('should log a packet entry', () => {
      const logger = createTrafficLogger('player-1');
      const packet = makePacket({ type: 'move', timestamp: 1000 });
      logTraffic(logger, packet);
      expect(logger.entries).toHaveLength(1);
      expect(logger.entries[0].packetType).toBe('move');
      expect(logger.entries[0].size).toBe(9);
      expect(logger.entries[0].tick).toBe(100);
      expect(logger.entries[0].sequenceNumber).toBe(1);
    });

    it('should enforce maximum log entries', () => {
      const logger = createTrafficLogger('player-1');
      for (let i = 0; i < MAX_LOG_ENTRIES + 10; i++) {
        logTraffic(logger, makePacket({ timestamp: 1000 + i }));
      }
      expect(logger.entries.length).toBe(MAX_LOG_ENTRIES);
    });

    it('should return the logger for chaining', () => {
      const logger = createTrafficLogger('player-1');
      const result = logTraffic(logger, makePacket());
      expect(result).toBe(logger);
    });
  });

  describe('getTrafficEntries', () => {
    it('should return a copy of entries', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ type: 'move' }));
      const entries = getTrafficEntries(logger);
      expect(entries).toHaveLength(1);
      entries.pop();
      expect(logger.entries).toHaveLength(1);
    });

    it('should return empty array for empty logger', () => {
      const logger = createTrafficLogger('player-1');
      expect(getTrafficEntries(logger)).toEqual([]);
    });
  });

  describe('getEntriesByType', () => {
    it('should filter by packet type', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ type: 'move' }));
      logTraffic(logger, makePacket({ type: 'chat' }));
      logTraffic(logger, makePacket({ type: 'move' }));
      const moves = getEntriesByType(logger, 'move');
      expect(moves).toHaveLength(2);
      moves.forEach(e => expect(e.packetType).toBe('move'));
    });

    it('should return empty for unknown type', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ type: 'move' }));
      expect(getEntriesByType(logger, 'unknown')).toEqual([]);
    });
  });

  describe('getEntriesInRange', () => {
    it('should return entries within timestamp range', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ timestamp: 1000, type: 'a' }));
      logTraffic(logger, makePacket({ timestamp: 2000, type: 'b' }));
      logTraffic(logger, makePacket({ timestamp: 3000, type: 'c' }));
      const range = getEntriesInRange(logger, 1500, 2500);
      expect(range).toHaveLength(1);
      expect(range[0].packetType).toBe('b');
    });

    it('should include boundary timestamps', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ timestamp: 1000, type: 'a' }));
      logTraffic(logger, makePacket({ timestamp: 3000, type: 'b' }));
      const range = getEntriesInRange(logger, 1000, 3000);
      expect(range).toHaveLength(2);
    });

    it('should return empty for no matching range', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ timestamp: 1000, type: 'a' }));
      logTraffic(logger, makePacket({ timestamp: 2000, type: 'b' }));
      expect(getEntriesInRange(logger, 5000, 6000)).toEqual([]);
    });
  });

  describe('getTrafficSummary', () => {
    it('should return zeros for empty logger', () => {
      const logger = createTrafficLogger('player-1');
      const summary = getTrafficSummary(logger);
      expect(summary.totalPackets).toBe(0);
      expect(summary.totalBytes).toBe(0);
      expect(summary.avgPacketSize).toBe(0);
      expect(summary.packetTypes.size).toBe(0);
      expect(summary.timeRange).toBeNull();
    });

    it('should return correct summary with entries', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ timestamp: 1000, type: 'move', payload: Buffer.alloc(100) }));
      logTraffic(logger, makePacket({ timestamp: 2000, type: 'chat', payload: Buffer.alloc(50) }));
      logTraffic(logger, makePacket({ timestamp: 3000, type: 'move', payload: Buffer.alloc(150) }));
      const summary = getTrafficSummary(logger);
      expect(summary.totalPackets).toBe(3);
      expect(summary.totalBytes).toBe(300);
      expect(summary.avgPacketSize).toBe(100);
      expect(summary.packetTypes.size).toBe(2);
      expect(summary.packetTypes.has('move')).toBe(true);
      expect(summary.packetTypes.has('chat')).toBe(true);
      expect(summary.timeRange).toEqual({ start: 1000, end: 3000 });
    });

    it('should handle single entry', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ timestamp: 1000, type: 'move' }));
      const summary = getTrafficSummary(logger);
      expect(summary.totalPackets).toBe(1);
      expect(summary.timeRange).toEqual({ start: 1000, end: 1000 });
    });

    it('should calculate average packet size with rounding', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ payload: Buffer.alloc(10) }));
      logTraffic(logger, makePacket({ payload: Buffer.alloc(11) }));
      const summary = getTrafficSummary(logger);
      expect(summary.avgPacketSize).toBe(11); // Math.round(10.5)
    });
  });

  describe('MAX_LOG_ENTRIES constant', () => {
    it('should be 500', () => {
      expect(MAX_LOG_ENTRIES).toBe(500);
    });
  });
});
