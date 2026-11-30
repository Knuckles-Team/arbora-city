// GAME-ANTICHEAT-NETWORK test — Traffic logging
// spec: GAME-ANTICHEAT-NETWORK-R004
import { describe, it, expect } from 'vitest';
import {
  createTrafficLogger,
  logTraffic,
  getTrafficEntries,
  getEntriesByType,
  getEntriesInRange,
  getTrafficSummary,
  MAX_LOG_ENTRIES,
} from '../../../src/anticheat/network';
import type { NetworkPacket, TrafficLogger } from '../../../src/anticheat/network';

const makePacket = (overrides: Partial<NetworkPacket> = {}): NetworkPacket => ({
  playerId: 'player-1',
  tick: 10,
  type: 'movement',
  payload: Buffer.from('test'),
  timestamp: 1000,
  sequenceNumber: 1,
  ...overrides,
});

describe('GAME-ANTICHEAT-NETWORK-R004 — Traffic logging', () => {
  describe('createTrafficLogger', () => {
    it('should create a logger with the given player ID', () => {
      const logger = createTrafficLogger('player-1');
      expect(logger.playerId).toBe('player-1');
      expect(logger.entries).toHaveLength(0);
    });

    it('should create independent loggers per player', () => {
      const logger1 = createTrafficLogger('player-1');
      const logger2 = createTrafficLogger('player-2');
      logger1.playerId; // reference
      logger2.playerId;
      expect(logger1.playerId).not.toBe(logger2.playerId);
    });
  });

  describe('logTraffic', () => {
    it('should log a packet entry', () => {
      const logger = createTrafficLogger('player-1');
      const packet = makePacket();
      const result = logTraffic(logger, packet);
      expect(result.entries).toHaveLength(1);
      expect(result.entries[0].playerId).toBe('player-1');
      expect(result.entries[0].packetType).toBe('movement');
      expect(result.entries[0].size).toBe(4);
      expect(result.entries[0].tick).toBe(10);
      expect(result.entries[0].sequenceNumber).toBe(1);
    });

    it('should return the logger for chaining', () => {
      const logger = createTrafficLogger('player-1');
      const packet = makePacket();
      const result = logTraffic(logger, packet);
      expect(result).toBe(logger);
    });

    it('should append multiple entries', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ type: 'movement', timestamp: 1000, tick: 1 }));
      logTraffic(logger, makePacket({ type: 'chat', timestamp: 2000, tick: 2 }));
      logTraffic(logger, makePacket({ type: 'movement', timestamp: 3000, tick: 3 }));
      expect(logger.entries).toHaveLength(3);
    });

    it('should record correct payload size', () => {
      const logger = createTrafficLogger('player-1');
      const bigPayload = Buffer.alloc(1000, 0);
      logTraffic(logger, makePacket({ payload: bigPayload, tick: 1 }));
      expect(logger.entries[0].size).toBe(1000);
    });

    it('should enforce maximum log entries (FIFO)', () => {
      const logger = createTrafficLogger('player-1');
      for (let i = 0; i < MAX_LOG_ENTRIES + 10; i++) {
        logTraffic(logger, makePacket({ timestamp: 1000 + i, tick: i }));
      }
      expect(logger.entries.length).toBe(MAX_LOG_ENTRIES);
      // The oldest entries should have been removed
      expect(logger.entries[0].timestamp).toBeGreaterThanOrEqual(1000 + 10);
    });
  });

  describe('getTrafficEntries', () => {
    it('should return a copy of all entries', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ tick: 1 }));
      const entries = getTrafficEntries(logger);
      expect(entries).toHaveLength(1);
      // Mutating returned entries should not affect the logger
      entries.push({
        playerId: 'player-1',
        packetType: 'cheat',
        size: 0,
        timestamp: 0,
        tick: 0,
        sequenceNumber: 0,
      } as any);
      expect(logger.entries).toHaveLength(1);
    });

    it('should return empty array for empty logger', () => {
      const logger = createTrafficLogger('player-1');
      const entries = getTrafficEntries(logger);
      expect(entries).toHaveLength(0);
    });

    it('should return all entries in order', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ timestamp: 1000, tick: 1 }));
      logTraffic(logger, makePacket({ timestamp: 2000, tick: 2 }));
      logTraffic(logger, makePacket({ timestamp: 3000, tick: 3 }));
      const entries = getTrafficEntries(logger);
      expect(entries[0].tick).toBe(1);
      expect(entries[1].tick).toBe(2);
      expect(entries[2].tick).toBe(3);
    });
  });

  describe('getEntriesByType', () => {
    it('should filter entries by packet type', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ type: 'movement', tick: 1 }));
      logTraffic(logger, makePacket({ type: 'chat', tick: 2 }));
      logTraffic(logger, makePacket({ type: 'movement', tick: 3 }));
      logTraffic(logger, makePacket({ type: 'action', tick: 4 }));

      const movements = getEntriesByType(logger, 'movement');
      expect(movements).toHaveLength(2);
      movements.forEach(e => expect(e.packetType).toBe('movement'));
    });

    it('should return empty array for unknown type', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ type: 'movement', tick: 1 }));
      const chatEntries = getEntriesByType(logger, 'chat');
      expect(chatEntries).toHaveLength(0);
    });

    it('should return all entries when matching type', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ type: 'movement', tick: 1 }));
      logTraffic(logger, makePacket({ type: 'movement', tick: 2 }));
      const all = getEntriesByType(logger, 'movement');
      expect(all).toHaveLength(2);
    });
  });

  describe('getEntriesInRange', () => {
    it('should filter entries within a timestamp range', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ timestamp: 1000, tick: 1 }));
      logTraffic(logger, makePacket({ timestamp: 2000, tick: 2 }));
      logTraffic(logger, makePacket({ timestamp: 3000, tick: 3 }));
      logTraffic(logger, makePacket({ timestamp: 4000, tick: 4 }));

      const inRange = getEntriesInRange(logger, 1500, 3500);
      expect(inRange).toHaveLength(2);
      expect(inRange[0].tick).toBe(2);
      expect(inRange[1].tick).toBe(3);
    });

    it('should include entries at the boundaries', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ timestamp: 1000, tick: 1 }));
      logTraffic(logger, makePacket({ timestamp: 2000, tick: 2 }));
      logTraffic(logger, makePacket({ timestamp: 3000, tick: 3 }));

      const inRange = getEntriesInRange(logger, 1000, 3000);
      expect(inRange).toHaveLength(3);
    });

    it('should return empty array when no entries match', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ timestamp: 1000, tick: 1 }));
      const inRange = getEntriesInRange(logger, 5000, 6000);
      expect(inRange).toHaveLength(0);
    });

    it('should return empty array for empty logger', () => {
      const logger = createTrafficLogger('player-1');
      const inRange = getEntriesInRange(logger, 0, 1000);
      expect(inRange).toHaveLength(0);
    });

    it('should handle reversed range (start > end)', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ timestamp: 2000, tick: 1 }));
      // No entry can satisfy timestamp >= 5000 && timestamp <= 1000
      const inRange = getEntriesInRange(logger, 5000, 1000);
      expect(inRange).toHaveLength(0);
    });
  });

  describe('getTrafficSummary', () => {
    it('should return empty summary for empty logger', () => {
      const logger = createTrafficLogger('player-1');
      const summary = getTrafficSummary(logger);
      expect(summary.totalPackets).toBe(0);
      expect(summary.totalBytes).toBe(0);
      expect(summary.avgPacketSize).toBe(0);
      expect(summary.packetTypes.size).toBe(0);
      expect(summary.timeRange).toBeNull();
    });

    it('should calculate correct totals', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ payload: Buffer.alloc(100), tick: 1, timestamp: 1000 }));
      logTraffic(logger, makePacket({ payload: Buffer.alloc(200), tick: 2, timestamp: 2000 }));
      logTraffic(logger, makePacket({ payload: Buffer.alloc(300), tick: 3, timestamp: 3000 }));

      const summary = getTrafficSummary(logger);
      expect(summary.totalPackets).toBe(3);
      expect(summary.totalBytes).toBe(600);
      expect(summary.avgPacketSize).toBe(200);
    });

    it('should track unique packet types', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ type: 'movement', tick: 1 }));
      logTraffic(logger, makePacket({ type: 'chat', tick: 2 }));
      logTraffic(logger, makePacket({ type: 'movement', tick: 3 }));

      const summary = getTrafficSummary(logger);
      expect(summary.packetTypes.size).toBe(2);
      expect(summary.packetTypes.has('movement')).toBe(true);
      expect(summary.packetTypes.has('chat')).toBe(true);
    });

    it('should calculate correct time range', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ timestamp: 2000, tick: 2 }));
      logTraffic(logger, makePacket({ timestamp: 1000, tick: 1 }));
      logTraffic(logger, makePacket({ timestamp: 3000, tick: 3 }));

      const summary = getTrafficSummary(logger);
      expect(summary.timeRange!.start).toBe(1000);
      expect(summary.timeRange!.end).toBe(3000);
    });

    it('should handle single entry', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ payload: Buffer.alloc(42), tick: 1, timestamp: 1000 }));

      const summary = getTrafficSummary(logger);
      expect(summary.totalPackets).toBe(1);
      expect(summary.totalBytes).toBe(42);
      expect(summary.avgPacketSize).toBe(42);
      expect(summary.timeRange!.start).toBe(1000);
      expect(summary.timeRange!.end).toBe(1000);
    });

    it('should return a snapshot that does not share state', () => {
      const logger = createTrafficLogger('player-1');
      logTraffic(logger, makePacket({ type: 'movement', tick: 1 }));

      const summary = getTrafficSummary(logger);
      // Mutating the Set should not affect the logger
      (summary.packetTypes as Set<string>).add('fake');
      // Re-fetch and check
      const summary2 = getTrafficSummary(logger);
      expect(summary2.packetTypes.size).toBe(1);
    });
  });

  describe('MAX_LOG_ENTRIES constant', () => {
    it('should define the maximum log entries per player', () => {
      expect(MAX_LOG_ENTRIES).toBe(500);
    });
  });
});
