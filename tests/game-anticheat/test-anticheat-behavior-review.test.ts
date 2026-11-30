// spec: GAME-ANTICHEAT-BEHAVIOR-R004
// Behavior review tests
import { describe, it, expect, beforeEach } from 'vitest';
import {
  createProfile,
  createReview,
  completeReview,
  actionReview,
  resolveAllFlags,
  getReviewSummary,
  filterByStatus,
  getForPlayer,
} from '../../src/anticheat/behavior';
import type { BehaviorReviewEntry } from '../../src/anticheat/behavior';

describe('GAME-ANTICHEAT-BEHAVIOR-R004 — Behavior review', () => {
  const now = Date.now();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  describe('createReview', () => {
    it('should create a PENDING review entry', () => {
      const profile = createProfile('player-1');
      const entry = createReview(profile);
      expect(entry.playerId).toBe('player-1');
      expect(entry.reviewStatus).toBe('PENDING');
      expect(entry.reviewedBy).toBeNull();
      expect(entry.reviewedAt).toBeNull();
      expect(entry.notes).toBe('');
    });

    it('should copy flags from the profile', () => {
      const profile = createProfile('player-1');
      profile.flags.push({
        playerId: 'player-1', flagType: 'speed', severity: 'HIGH',
        evidence: 'test', timestamp: now, resolved: false,
      });
      const entry = createReview(profile);
      expect(entry.flags).toHaveLength(1);
    });

    it('should create a new events array copy', () => {
      const profile = createProfile('player-1');
      profile.events.push({
        playerId: 'player-1', eventType: 'combat',
        details: {}, timestamp: now, tick: 1,
      });
      const entry = createReview(profile);
      entry.profile.events.push({
        playerId: 'player-1', eventType: 'test',
        details: {}, timestamp: now + 100, tick: 2,
      });
      // Original profile should not be affected
      expect(profile.events).toHaveLength(1);
      expect(entry.profile.events).toHaveLength(2);
    });

    it('should create independent review entries from same profile', () => {
      const profile = createProfile('player-1');
      const entry1 = createReview(profile);
      const entry2 = createReview(profile);
      entry1.reviewStatus = 'REVIEWED';
      expect(entry2.reviewStatus).toBe('PENDING');
    });
  });

  describe('completeReview', () => {
    it('should set review status to REVIEWED', () => {
      const entry: BehaviorReviewEntry = {
        playerId: 'player-1', flags: [], profile: {
          playerId: 'player-1', events: [], thresholds: {
            maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60,
            maxPositionJumpsPerMinute: 20, maxInputRate: 60,
            minReactionTimeMs: 150, maxReactionTimeMs: 500,
          }, flags: [], lastUpdated: now,
        }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '',
      };
      const result = completeReview(entry, 'mod-1', 'Checked replay footage.');
      expect(result.reviewStatus).toBe('REVIEWED');
      expect(result.reviewedBy).toBe('mod-1');
      expect(result.reviewedAt).toBeDefined();
      expect(result.notes).toBe('Checked replay footage.');
    });

    it('should return the entry for chaining', () => {
      const entry: BehaviorReviewEntry = {
        playerId: 'player-1', flags: [], profile: {
          playerId: 'player-1', events: [], thresholds: {
            maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60,
            maxPositionJumpsPerMinute: 20, maxInputRate: 60,
            minReactionTimeMs: 150, maxReactionTimeMs: 500,
          }, flags: [], lastUpdated: now,
        }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '',
      };
      expect(completeReview(entry, 'm', '')).toBe(entry);
    });
  });

  describe('actionReview', () => {
    it('should set status to ACTIONED', () => {
      const entry: BehaviorReviewEntry = {
        playerId: 'player-1', flags: [], profile: {
          playerId: 'player-1', events: [], thresholds: {
            maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60,
            maxPositionJumpsPerMinute: 20, maxInputRate: 60,
            minReactionTimeMs: 150, maxReactionTimeMs: 500,
          }, flags: [], lastUpdated: now,
        }, reviewStatus: 'REVIEWED', reviewedBy: 'mod-1', reviewedAt: 1000, notes: 'test',
      };
      const result = actionReview(entry);
      expect(result.reviewStatus).toBe('ACTIONED');
    });

    it('should update reviewedAt timestamp', () => {
      const entry: BehaviorReviewEntry = {
        playerId: 'player-1', flags: [], profile: {
          playerId: 'player-1', events: [], thresholds: {
            maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60,
            maxPositionJumpsPerMinute: 20, maxInputRate: 60,
            minReactionTimeMs: 150, maxReactionTimeMs: 500,
          }, flags: [], lastUpdated: now,
        }, reviewStatus: 'REVIEWED', reviewedBy: 'mod-1', reviewedAt: 1000, notes: 'test',
      };
      vi.setSystemTime(now + 1000);
      actionReview(entry);
      expect(entry.reviewedAt).toBeGreaterThan(1000);
    });

    it('should work from PENDING state', () => {
      const entry: BehaviorReviewEntry = {
        playerId: 'player-1', flags: [], profile: {
          playerId: 'player-1', events: [], thresholds: {
            maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60,
            maxPositionJumpsPerMinute: 20, maxInputRate: 60,
            minReactionTimeMs: 150, maxReactionTimeMs: 500,
          }, flags: [], lastUpdated: now,
        }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '',
      };
      const result = actionReview(entry);
      expect(result.reviewStatus).toBe('ACTIONED');
    });
  });

  describe('resolveAllFlags', () => {
    it('should resolve all active flags', () => {
      const entry: BehaviorReviewEntry = {
        playerId: 'player-1', flags: [
          { playerId: 'p1', flagType: 'speed', severity: 'LOW', evidence: 'e', timestamp: now, resolved: false },
          { playerId: 'p1', flagType: 'aimbot', severity: 'HIGH', evidence: 'e', timestamp: now, resolved: false },
        ], profile: {
          playerId: 'player-1', events: [], thresholds: {
            maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60,
            maxPositionJumpsPerMinute: 20, maxInputRate: 60,
            minReactionTimeMs: 150, maxReactionTimeMs: 500,
          }, flags: [], lastUpdated: now,
        }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '',
      };
      resolveAllFlags(entry);
      entry.flags.forEach(f => expect(f.resolved).toBe(true));
    });

    it('should not affect already resolved flags', () => {
      const entry: BehaviorReviewEntry = {
        playerId: 'player-1', flags: [
          { playerId: 'p1', flagType: 'speed', severity: 'LOW', evidence: 'e', timestamp: now, resolved: true },
        ], profile: {
          playerId: 'player-1', events: [], thresholds: {
            maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60,
            maxPositionJumpsPerMinute: 20, maxInputRate: 60,
            minReactionTimeMs: 150, maxReactionTimeMs: 500,
          }, flags: [], lastUpdated: now,
        }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '',
      };
      resolveAllFlags(entry);
      expect(entry.flags[0].resolved).toBe(true);
    });

    it('should handle empty flags array', () => {
      const entry: BehaviorReviewEntry = {
        playerId: 'player-1', flags: [], profile: {
          playerId: 'player-1', events: [], thresholds: {
            maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60,
            maxPositionJumpsPerMinute: 20, maxInputRate: 60,
            minReactionTimeMs: 150, maxReactionTimeMs: 500,
          }, flags: [], lastUpdated: now,
        }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '',
      };
      expect(() => resolveAllFlags(entry)).not.toThrow();
    });
  });

  describe('getReviewSummary', () => {
    it('should return correct summary', () => {
      const entry: BehaviorReviewEntry = {
        playerId: 'player-1', flags: [
          { playerId: 'p1', flagType: 'speed', severity: 'LOW', evidence: 'e', timestamp: now, resolved: false },
          { playerId: 'p1', flagType: 'aimbot', severity: 'HIGH', evidence: 'e', timestamp: now, resolved: true },
        ], profile: {
          playerId: 'player-1', events: [], thresholds: {
            maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60,
            maxPositionJumpsPerMinute: 20, maxInputRate: 60,
            minReactionTimeMs: 150, maxReactionTimeMs: 500,
          }, flags: [], lastUpdated: now,
        }, reviewStatus: 'REVIEWED', reviewedBy: 'mod-1', reviewedAt: 1000, notes: 'checked',
      };
      const summary = getReviewSummary(entry);
      expect(summary.playerId).toBe('player-1');
      expect(summary.totalFlags).toBe(2);
      expect(summary.activeFlags).toBe(1);
      expect(summary.resolvedFlags).toBe(1);
      expect(summary.reviewStatus).toBe('REVIEWED');
      expect(summary.reviewedBy).toBe('mod-1');
      expect(summary.notes).toBe('checked');
    });

    it('should return zeros for empty flags', () => {
      const entry: BehaviorReviewEntry = {
        playerId: 'player-1', flags: [], profile: {
          playerId: 'player-1', events: [], thresholds: {
            maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60,
            maxPositionJumpsPerMinute: 20, maxInputRate: 60,
            minReactionTimeMs: 150, maxReactionTimeMs: 500,
          }, flags: [], lastUpdated: now,
        }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '',
      };
      const summary = getReviewSummary(entry);
      expect(summary.totalFlags).toBe(0);
      expect(summary.activeFlags).toBe(0);
      expect(summary.resolvedFlags).toBe(0);
    });
  });

  describe('filterByStatus', () => {
    it('should filter entries by status', () => {
      const entries: BehaviorReviewEntry[] = [
        { playerId: 'p1', flags: [], profile: { playerId: 'p1', events: [], thresholds: { maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60, maxPositionJumpsPerMinute: 20, maxInputRate: 60, minReactionTimeMs: 150, maxReactionTimeMs: 500 }, flags: [], lastUpdated: now }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '' },
        { playerId: 'p2', flags: [], profile: { playerId: 'p2', events: [], thresholds: { maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60, maxPositionJumpsPerMinute: 20, maxInputRate: 60, minReactionTimeMs: 150, maxReactionTimeMs: 500 }, flags: [], lastUpdated: now }, reviewStatus: 'REVIEWED', reviewedBy: 'm', reviewedAt: 1000, notes: '' },
        { playerId: 'p3', flags: [], profile: { playerId: 'p3', events: [], thresholds: { maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60, maxPositionJumpsPerMinute: 20, maxInputRate: 60, minReactionTimeMs: 150, maxReactionTimeMs: 500 }, flags: [], lastUpdated: now }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '' },
      ];
      const pending = filterByStatus(entries, 'PENDING');
      expect(pending).toHaveLength(2);
      pending.forEach(e => expect(e.reviewStatus).toBe('PENDING'));
    });

    it('should return empty for no matches', () => {
      const entries: BehaviorReviewEntry[] = [
        { playerId: 'p1', flags: [], profile: { playerId: 'p1', events: [], thresholds: { maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60, maxPositionJumpsPerMinute: 20, maxInputRate: 60, minReactionTimeMs: 150, maxReactionTimeMs: 500 }, flags: [], lastUpdated: now }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '' },
      ];
      expect(filterByStatus(entries, 'ACTIONED')).toEqual([]);
    });
  });

  describe('getForPlayer', () => {
    it('should return entries for a specific player', () => {
      const entries: BehaviorReviewEntry[] = [
        { playerId: 'p1', flags: [], profile: { playerId: 'p1', events: [], thresholds: { maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60, maxPositionJumpsPerMinute: 20, maxInputRate: 60, minReactionTimeMs: 150, maxReactionTimeMs: 500 }, flags: [], lastUpdated: now }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '' },
        { playerId: 'p2', flags: [], profile: { playerId: 'p2', events: [], thresholds: { maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60, maxPositionJumpsPerMinute: 20, maxInputRate: 60, minReactionTimeMs: 150, maxReactionTimeMs: 500 }, flags: [], lastUpdated: now }, reviewStatus: 'REVIEWED', reviewedBy: 'm', reviewedAt: 1000, notes: '' },
      ];
      const results = getForPlayer(entries, 'p1');
      expect(results).toHaveLength(1);
      expect(results[0].playerId).toBe('p1');
    });

    it('should return empty for unknown player', () => {
      const entries: BehaviorReviewEntry[] = [
        { playerId: 'p1', flags: [], profile: { playerId: 'p1', events: [], thresholds: { maxAimDeltaPerTick: 15, maxCombatEventsPerMinute: 60, maxPositionJumpsPerMinute: 20, maxInputRate: 60, minReactionTimeMs: 150, maxReactionTimeMs: 500 }, flags: [], lastUpdated: now }, reviewStatus: 'PENDING', reviewedBy: null, reviewedAt: null, notes: '' },
      ];
      expect(getForPlayer(entries, 'unknown')).toEqual([]);
    });
  });
});
