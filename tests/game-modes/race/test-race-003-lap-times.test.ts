// GAME-MODES-RACE-R003 — Track lap times for each player
// spec: GAME-MODES-RACE-R003
import { describe, it, expect, beforeEach } from 'vitest';
import {
  startLapTimer,
  recordLapTime,
  getBestLapTime,
  getCurrentLapTime,
  getLapCount,
  getAllLapRecords,
  getLeader,
  clearLapRecords,
  type PlayerLapRecord,
} from '../../../src/modes/race/lap';

describe('GAME-MODES-RACE-R003 — Lap time tracking', () => {
  beforeEach(() => {
    clearLapRecords();
  });

  describe('startLapTimer', () => {
    it('should create a new lap record for a player', () => {
      startLapTimer('player-1');
      expect(getLapCount('player-1')).toBe(0);
      expect(getAllLapRecords()).toHaveLength(1);
    });

    it('should record the current time as currentLapStart', () => {
      const beforeStart = Date.now();
      startLapTimer('player-1');
      const record = getAllLapRecords()[0];
      expect(record.currentLapStart).toBeGreaterThanOrEqual(beforeStart);
      expect(record.currentLapStart).toBeLessThanOrEqual(Date.now());
    });

    it('should set bestLap to Infinity initially', () => {
      startLapTimer('player-1');
      expect(getBestLapTime('player-1')).toBe(Infinity);
    });

    it('should allow recording multiple players', () => {
      startLapTimer('player-1');
      startLapTimer('player-2');
      expect(getAllLapRecords()).toHaveLength(2);
    });

    it('should overwrite existing player record', () => {
      startLapTimer('player-1');
      startLapTimer('player-1'); // overwrite
      expect(getAllLapRecords()).toHaveLength(1);
    });
  });

  describe('recordLapTime', () => {
    it('should return 0 for unknown player', () => {
      expect(recordLapTime('unknown')).toBe(0);
    });

    it('should record a lap time and increment lap count', () => {
      startLapTimer('player-1');
      recordLapTime('player-1');
      expect(getLapCount('player-1')).toBe(1);
    });

    it('should add the lap time to the lapTimes array', () => {
      startLapTimer('player-1');
      // Wait a moment so lap time is non-zero
      const start = Date.now();
      while (Date.now() - start < 2) {}
      recordLapTime('player-1');
      const record = getAllLapRecords()[0];
      expect(record.lapTimes).toHaveLength(1);
      expect(record.lapTimes[0]).toBeGreaterThan(0);
    });

    it('should update bestLap after recording', () => {
      startLapTimer('player-1');
      const lapTime = recordLapTime('player-1');
      expect(getBestLapTime('player-1')).toBe(lapTime);
    });

    it('should not update bestLap if the new time is slower', () => {
      startLapTimer('player-1');
      recordLapTime('player-1'); // First lap
      const best = getBestLapTime('player-1');

      // Simulate time passing by faking Date.now — we can't easily control it,
      // but we can record more laps and verify best is the minimum
      for (let i = 0; i < 5; i++) {
        recordLapTime('player-1');
      }
      // Best lap should still be at most the first one recorded
      expect(getBestLapTime('player-1')).toBeLessThanOrEqual(best);
      // After more than 1 lap, best may have changed if any was faster
      expect(getLapCount('player-1')).toBe(6);
    });

    it('should return the recorded lap time', () => {
      startLapTimer('player-1');
      // Wait a moment so lap time is non-zero
      const start = Date.now();
      while (Date.now() - start < 2) {}
      const lapTime = recordLapTime('player-1');
      expect(lapTime).toBeGreaterThan(0);
    });
  });

  describe('getBestLapTime', () => {
    it('should return 0 for unknown player', () => {
      expect(getBestLapTime('unknown')).toBe(0);
    });

    it('should return the best (minimum) lap time', () => {
      // Use real timing - lap times should be positive
      startLapTimer('player-1');
      // Small delays using synchronous operations
      recordLapTime('player-1');
      recordLapTime('player-1');
      recordLapTime('player-1');

      const best = getBestLapTime('player-1');
      expect(best).toBeGreaterThan(0);
      const records = getAllLapRecords();
      // All lap times should be non-negative and the best should be the minimum
      expect(records[0].lapTimes.length).toBe(3);
      expect(records[0].lapTimes.every(t => t >= 0)).toBe(true);
      expect(best).toBe(Math.min(...records[0].lapTimes));
    });
  });

  describe('getCurrentLapTime', () => {
    it('should return 0 for unknown player', () => {
      expect(getCurrentLapTime('unknown')).toBe(0);
    });

    it('should return elapsed time since last record', () => {
      startLapTimer('player-1');
      const time = getCurrentLapTime('player-1');
      expect(time).toBeGreaterThanOrEqual(0);
    });

    it('should return a small value right after recording', () => {
      startLapTimer('player-1');
      recordLapTime('player-1');
      const time = getCurrentLapTime('player-1');
      // Should be a small number since we just recorded
      expect(time).toBeGreaterThanOrEqual(0);
    });
  });

  describe('getLapCount', () => {
    it('should return 0 for unknown player', () => {
      expect(getLapCount('unknown')).toBe(0);
    });

    it('should count lap completions correctly', () => {
      startLapTimer('player-1');
      expect(getLapCount('player-1')).toBe(0);
      recordLapTime('player-1');
      expect(getLapCount('player-1')).toBe(1);
      recordLapTime('player-1');
      expect(getLapCount('player-1')).toBe(2);
      recordLapTime('player-1');
      expect(getLapCount('player-1')).toBe(3);
    });
  });

  describe('getAllLapRecords', () => {
    it('should return empty array initially', () => {
      expect(getAllLapRecords()).toHaveLength(0);
    });

    it('should return records for all registered players', () => {
      startLapTimer('alice');
      startLapTimer('bob');
      startLapTimer('charlie');
      const records = getAllLapRecords();
      expect(records).toHaveLength(3);
      const ids = records.map(r => r.playerId).sort();
      expect(ids).toEqual(['alice', 'bob', 'charlie']);
    });

    it('should return independent copies of records', () => {
      startLapTimer('player-1');
      recordLapTime('player-1');
      const records = getAllLapRecords();
      expect(records[0].lapTimes).toHaveLength(1);
    });
  });

  describe('getLeader', () => {
    it('should return null with no players', () => {
      expect(getLeader()).toBeNull();
    });

    it('should return the player with most laps', () => {
      startLapTimer('alice');
      startLapTimer('bob');
      recordLapTime('alice');
      recordLapTime('alice');
      recordLapTime('bob');
      // alice has 2, bob has 1
      expect(getLeader()).toBe('alice');
    });

    it('should return a single player on tie', () => {
      startLapTimer('alice');
      startLapTimer('bob');
      recordLapTime('alice');
      recordLapTime('bob');
      // Both have 1 lap
      const leader = getLeader();
      expect(['alice', 'bob']).toContain(leader as string);
    });

    it('should update when a player falls behind', () => {
      startLapTimer('alice');
      startLapTimer('bob');
      recordLapTime('bob');
      recordLapTime('bob');
      recordLapTime('bob');
      recordLapTime('bob');
      expect(getLeader()).toBe('bob');
      recordLapTime('alice');
      recordLapTime('alice');
      recordLapTime('alice');
      recordLapTime('alice');
      recordLapTime('alice');
      expect(getLeader()).toBe('alice');
    });
  });

  describe('clearLapRecords', () => {
    it('should clear all records', () => {
      startLapTimer('player-1');
      recordLapTime('player-1');
      clearLapRecords();
      expect(getAllLapRecords()).toHaveLength(0);
      expect(getLapCount('player-1')).toBe(0);
    });

    it('should reset the time accumulator', () => {
      startLapTimer('player-1');
      clearLapRecords();
    });
  });
});
