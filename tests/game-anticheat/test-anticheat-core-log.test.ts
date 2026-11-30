// spec: GAME-ANTICHEAT-CORE-R004
// Core behavior logging tests
import { describe, it, expect } from 'vitest';
import {
  createLogger,
  logBehavior,
  getLogEntries,
  getEntriesByType,
  MAX_LOG_ENTRIES_PER_PLAYER,
} from '../../src/anticheat/core';
import type { BehaviorLogEntry, SuspiciousBehavior } from '../../src/anticheat/core';

describe('GAME-ANTICHEAT-CORE-R004 — Behavior logging', () => {
  describe('createLogger', () => {
    it('should create a logger with empty logs', () => {
      const logger = createLogger('player-1');
      expect(logger.playerId).toBe('player-1');
      expect(logger.logs).toEqual([]);
    });
  });

  describe('logBehavior', () => {
    it('should log a suspicious behavior event', () => {
      const logger = createLogger('player-1');
      const behavior: SuspiciousBehavior = {
        playerId: 'player-1',
        behaviorType: 'speed',
        evidence: 'Speed 50 > max 20',
        severity: 'HIGH',
        timestamp: 1000,
      };
      const result = logBehavior(logger, behavior);
      expect(result.logs).toHaveLength(1);
      expect(result.logs[0].eventType).toBe('speed');
      expect(result.logs[0].details).toBe('Speed 50 > max 20');
    });

    it('should enforce maximum log entries', () => {
      const logger = createLogger('player-1');
      for (let i = 0; i < MAX_LOG_ENTRIES_PER_PLAYER + 10; i++) {
        logBehavior(logger, {
          playerId: 'player-1',
          behaviorType: 'speed',
          evidence: `event ${i}`,
          severity: 'LOW',
          timestamp: 1000 + i,
        });
      }
      expect(logger.logs.length).toBe(MAX_LOG_ENTRIES_PER_PLAYER);
      // First remaining entry is at index 10 (10 entries shifted out)
      expect(logger.logs[0].details).toBe('event 10');
    });

    it('should return the logger for chaining', () => {
      const logger = createLogger('player-1');
      const behavior: SuspiciousBehavior = {
        playerId: 'player-1',
        behaviorType: 'speed',
        evidence: 'test',
        severity: 'LOW',
        timestamp: 1000,
      };
      expect(logBehavior(logger, behavior)).toBe(logger);
    });

    it('should maintain FIFO order', () => {
      const logger = createLogger('player-1');
      logBehavior(logger, { playerId: 'player-1', behaviorType: 'a', evidence: 'first', severity: 'LOW', timestamp: 1 });
      logBehavior(logger, { playerId: 'player-1', behaviorType: 'b', evidence: 'second', severity: 'LOW', timestamp: 2 });
      logBehavior(logger, { playerId: 'player-1', behaviorType: 'c', evidence: 'third', severity: 'LOW', timestamp: 3 });
      expect(logger.logs[0].details).toBe('first');
      expect(logger.logs[1].details).toBe('second');
      expect(logger.logs[2].details).toBe('third');
    });
  });

  describe('getLogEntries', () => {
    it('should return a copy of log entries', () => {
      const logger = createLogger('player-1');
      logBehavior(logger, {
        playerId: 'player-1',
        behaviorType: 'speed',
        evidence: 'test',
        severity: 'LOW',
        timestamp: 1000,
      });
      const entries = getLogEntries(logger);
      expect(entries).toHaveLength(1);
      // Modifying returned array should not affect logger
      entries.pop();
      expect(logger.logs).toHaveLength(1);
    });

    it('should return empty array for empty logger', () => {
      const logger = createLogger('player-1');
      expect(getLogEntries(logger)).toEqual([]);
    });
  });

  describe('getEntriesByType', () => {
    it('should filter entries by event type', () => {
      const logger = createLogger('player-1');
      logBehavior(logger, {
        playerId: 'player-1',
        behaviorType: 'speed',
        evidence: 'speed test',
        severity: 'HIGH',
        timestamp: 1000,
      });
      logBehavior(logger, {
        playerId: 'player-1',
        behaviorType: 'aimbot',
        evidence: 'aim test',
        severity: 'CRITICAL',
        timestamp: 2000,
      });
      const speedEntries = getEntriesByType(logger, 'speed');
      expect(speedEntries).toHaveLength(1);
      expect(speedEntries[0].details).toBe('speed test');
    });

    it('should return empty array for unknown type', () => {
      const logger = createLogger('player-1');
      logBehavior(logger, {
        playerId: 'player-1',
        behaviorType: 'speed',
        evidence: 'speed test',
        severity: 'LOW',
        timestamp: 1000,
      });
      expect(getEntriesByType(logger, 'noclip')).toEqual([]);
    });
  });
});
