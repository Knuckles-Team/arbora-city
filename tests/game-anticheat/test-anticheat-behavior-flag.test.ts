// spec: GAME-ANTICHEAT-BEHAVIOR-R003
// Behavior flag tests
import { describe, it, expect, beforeEach } from 'vitest';
import {
  createProfile,
  flagSuspiciousBehavior,
  determineSeverity,
  flagFromEvent,
  resolveFlag,
  getActiveFlags,
  getFlagCountsBySeverity,
} from '../../src/anticheat/behavior';
import type { BehaviorCheckResult, BehaviorFlag } from '../../src/anticheat/behavior';

describe('GAME-ANTICHEAT-BEHAVIOR-R003 — Flag management', () => {
  const now = Date.now();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  describe('flagSuspiciousBehavior', () => {
    it('should create flags for exceeded thresholds', () => {
      const profile = createProfile('player-1');
      const results: BehaviorCheckResult[] = [
        { exceeded: true, thresholdName: 'aim_accuracy', currentValue: 30, thresholdValue: 15, playerId: 'player-1' },
        { exceeded: true, thresholdName: 'combat_frequency', currentValue: 120, thresholdValue: 60, playerId: 'player-1' },
        { exceeded: false, thresholdName: 'input_rate', currentValue: 30, thresholdValue: 60, playerId: 'player-1' },
      ];
      const flags = flagSuspiciousBehavior(profile, results);
      expect(flags).toHaveLength(2);
      expect(flags[0].flagType).toBe('aim_accuracy');
      expect(flags[1].flagType).toBe('combat_frequency');
    });

    it('should skip non-exceeded results', () => {
      const profile = createProfile('player-1');
      const results: BehaviorCheckResult[] = [
        { exceeded: false, thresholdName: 'aim_accuracy', currentValue: 5, thresholdValue: 15, playerId: 'player-1' },
      ];
      const flags = flagSuspiciousBehavior(profile, results);
      expect(flags).toHaveLength(0);
    });

    it('should respect cooldown and skip duplicate flags', () => {
      const profile = createProfile('player-1');
      const results: BehaviorCheckResult[] = [
        { exceeded: true, thresholdName: 'aim_accuracy', currentValue: 30, thresholdValue: 15, playerId: 'player-1' },
      ];

      flagSuspiciousBehavior(profile, results);
      // Same type should be skipped due to cooldown
      const flags2 = flagSuspiciousBehavior(profile, results);
      expect(flags2).toHaveLength(0);
      // Profile should have exactly 1 flag
      expect(profile.flags).toHaveLength(1);
    });

    it('should allow re-flag after cooldown expires', () => {
      const profile = createProfile('player-1');
      const results: BehaviorCheckResult[] = [
        { exceeded: true, thresholdName: 'aim_accuracy', currentValue: 30, thresholdValue: 15, playerId: 'player-1' },
      ];

      flagSuspiciousBehavior(profile, results);
      // Advance past cooldown (30000ms default)
      vi.setSystemTime(now + 31000);
      const flags2 = flagSuspiciousBehavior(profile, results);
      expect(flags2).toHaveLength(1);
      expect(profile.flags).toHaveLength(2);
    });

    it('should accept custom cooldown config', () => {
      // Use real timers for this specific test to avoid fake-timer timing issues
      vi.useRealTimers();
      const profile = createProfile('player-1');
      const results: BehaviorCheckResult[] = [
        { exceeded: true, thresholdName: 'aim_accuracy', currentValue: 30, thresholdValue: 15, playerId: 'player-1' },
      ];

      flagSuspiciousBehavior(profile, results, { flagCooldownMs: 0 });
      // Zero cooldown means re-flag is allowed immediately
      const flags2 = flagSuspiciousBehavior(profile, results, { flagCooldownMs: 0 });
      expect(flags2).toHaveLength(1);
      expect(profile.flags).toHaveLength(2);
      vi.useFakeTimers();
    });

    it('should include evidence string in flag', () => {
      const profile = createProfile('player-1');
      const results: BehaviorCheckResult[] = [
        { exceeded: true, thresholdName: 'aim_accuracy', currentValue: 30, thresholdValue: 15, playerId: 'player-1' },
      ];
      const flags = flagSuspiciousBehavior(profile, results);
      expect(flags[0].evidence).toBe('aim_accuracy: 30 exceeds 15');
    });

    it('should assign severity based on exceedance ratio', () => {
      const profile = createProfile('player-1');
      const results: BehaviorCheckResult[] = [
        { exceeded: true, thresholdName: 'aim_accuracy', currentValue: 45, thresholdValue: 15, playerId: 'player-1' }, // ratio 3 → CRITICAL
      ];
      const flags = flagSuspiciousBehavior(profile, results);
      expect(flags[0].severity).toBe('CRITICAL');
    });
  });

  describe('determineSeverity', () => {
    it('should return CRITICAL when ratio >= 3', () => {
      expect(determineSeverity({
        exceeded: true, thresholdName: 'test', currentValue: 300, thresholdValue: 100, playerId: 'p1',
      })).toBe('CRITICAL');
    });

    it('should return HIGH when ratio >= 2', () => {
      expect(determineSeverity({
        exceeded: true, thresholdName: 'test', currentValue: 200, thresholdValue: 100, playerId: 'p1',
      })).toBe('HIGH');
      // ratio exactly 2
      expect(determineSeverity({
        exceeded: true, thresholdName: 'test', currentValue: 20, thresholdValue: 10, playerId: 'p1',
      })).toBe('HIGH');
    });

    it('should return MEDIUM when ratio >= 1.5', () => {
      expect(determineSeverity({
        exceeded: true, thresholdName: 'test', currentValue: 150, thresholdValue: 100, playerId: 'p1',
      })).toBe('MEDIUM');
      // ratio 21/15 = 1.4, which is < 1.5, so should be LOW
      expect(determineSeverity({
        exceeded: true, thresholdName: 'test', currentValue: 23, thresholdValue: 15, playerId: 'p1',
      })).toBe('MEDIUM');
    });

    it('should return LOW when ratio < 1.5', () => {
      expect(determineSeverity({
        exceeded: true, thresholdName: 'test', currentValue: 140, thresholdValue: 100, playerId: 'p1',
      })).toBe('LOW');
      // ratio 1.0
      expect(determineSeverity({
        exceeded: true, thresholdName: 'test', currentValue: 15, thresholdValue: 15, playerId: 'p1',
      })).toBe('LOW');
    });
  });

  describe('flagFromEvent', () => {
    it('should create a flag directly from an event', () => {
      const profile = createProfile('player-1');
      const flag = flagFromEvent(profile, 'speed', 'Speed 50 > max 20', 'HIGH');
      expect(flag.flagType).toBe('speed');
      expect(flag.severity).toBe('HIGH');
      expect(flag.evidence).toBe('Speed 50 > max 20');
      expect(flag.resolved).toBe(false);
      expect(profile.flags).toContain(flag);
    });

    it('should default severity to LOW', () => {
      const profile = createProfile('player-1');
      const flag = flagFromEvent(profile, 'speed', 'test');
      expect(flag.severity).toBe('LOW');
    });

    it('should assign correct player ID', () => {
      const profile = createProfile('player-2');
      const flag = flagFromEvent(profile, 'speed', 'test', 'CRITICAL');
      expect(flag.playerId).toBe('player-2');
    });
  });

  describe('resolveFlag', () => {
    it('should resolve an active flag', () => {
      const profile = createProfile('player-1');
      flagFromEvent(profile, 'speed', 'test', 'HIGH');
      const result = resolveFlag(profile, 'speed');
      expect(result).toBe(true);
      expect(profile.flags[0].resolved).toBe(true);
    });

    it('should return false for non-existent flag type', () => {
      const profile = createProfile('player-1');
      flagFromEvent(profile, 'speed', 'test', 'HIGH');
      const result = resolveFlag(profile, 'noclip');
      expect(result).toBe(false);
    });

    it('should not resolve already resolved flags', () => {
      const profile = createProfile('player-1');
      flagFromEvent(profile, 'speed', 'test', 'HIGH');
      resolveFlag(profile, 'speed');
      const result = resolveFlag(profile, 'speed');
      expect(result).toBe(false);
    });

    it('should only resolve the first unresolved flag of the given type', () => {
      const profile = createProfile('player-1');
      flagFromEvent(profile, 'speed', 'first', 'LOW');
      flagFromEvent(profile, 'speed', 'second', 'HIGH');
      resolveFlag(profile, 'speed');
      expect(profile.flags[0].resolved).toBe(true);
      expect(profile.flags[1].resolved).toBe(false);
    });
  });

  describe('getActiveFlags', () => {
    it('should return only unresolved flags', () => {
      const profile = createProfile('player-1');
      flagFromEvent(profile, 'speed', 'test', 'LOW');
      flagFromEvent(profile, 'aimbot', 'test', 'HIGH');
      resolveFlag(profile, 'speed');
      const active = getActiveFlags(profile);
      expect(active).toHaveLength(1);
      expect(active[0].flagType).toBe('aimbot');
    });

    it('should return empty array when all resolved', () => {
      const profile = createProfile('player-1');
      flagFromEvent(profile, 'speed', 'test', 'LOW');
      resolveFlag(profile, 'speed');
      expect(getActiveFlags(profile)).toEqual([]);
    });

    it('should return empty array for profile with no flags', () => {
      const profile = createProfile('player-1');
      expect(getActiveFlags(profile)).toEqual([]);
    });
  });

  describe('getFlagCountsBySeverity', () => {
    it('should count active flags by severity', () => {
      const profile = createProfile('player-1');
      flagFromEvent(profile, 'speed', 'low test', 'LOW');
      flagFromEvent(profile, 'aimbot', 'high test', 'HIGH');
      flagFromEvent(profile, 'noclip', 'critical test', 'CRITICAL');
      const counts = getFlagCountsBySeverity(profile);
      expect(counts).toEqual({ LOW: 1, MEDIUM: 0, HIGH: 1, CRITICAL: 1 });
    });

    it('should not count resolved flags', () => {
      const profile = createProfile('player-1');
      flagFromEvent(profile, 'speed', 'test', 'HIGH');
      flagFromEvent(profile, 'aimbot', 'test', 'LOW');
      resolveFlag(profile, 'speed');
      const counts = getFlagCountsBySeverity(profile);
      expect(counts).toEqual({ LOW: 1, MEDIUM: 0, HIGH: 0, CRITICAL: 0 });
    });

    it('should return zero counts for empty profile', () => {
      const profile = createProfile('player-1');
      const counts = getFlagCountsBySeverity(profile);
      expect(counts).toEqual({ LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 });
    });
  });
});
