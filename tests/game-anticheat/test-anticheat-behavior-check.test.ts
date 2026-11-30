// spec: GAME-ANTICHEAT-BEHAVIOR-R002
// Behavior threshold check tests
import { describe, it, expect } from 'vitest';
import {
  createProfile,
  trackEvent,
  checkThresholds,
  anyThresholdExceeded,
  MIN_EVENTS_FOR_CHECK,
} from '../../src/anticheat/behavior';
import type { BehaviorEvent } from '../../src/anticheat/behavior';

describe('GAME-ANTICHEAT-BEHAVIOR-R002 — Threshold checking', () => {
  const now = Date.now();

  describe('checkThresholds', () => {
    it('should return empty results with insufficient events', () => {
      const profile = createProfile('player-1');
      for (let i = 0; i < MIN_EVENTS_FOR_CHECK - 1; i++) {
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'combat',
          details: {}, timestamp: now + i, tick: i,
        });
      }
      const results = checkThresholds(profile);
      expect(results).toEqual([]);
    });

    it('should return empty results when all behavior is within thresholds', () => {
      const profile = createProfile('player-1');
      for (let i = 0; i < 10; i++) {
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'combat',
          details: { aimDelta: 2 }, timestamp: now + i * 60000, tick: i,
        });
      }
      const results = checkThresholds(profile);
      expect(results).toEqual([]);
    });

    it('should flag excessive aim accuracy', () => {
      const profile = createProfile('player-1', { maxAimDeltaPerTick: 5 });
      for (let i = 0; i < 10; i++) {
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'combat',
          details: { aimDelta: 20 }, timestamp: now + i * 60000, tick: i,
        });
      }
      const results = checkThresholds(profile);
      const aimResult = results.find(r => r.thresholdName === 'aim_accuracy');
      expect(aimResult).toBeDefined();
      expect(aimResult!.exceeded).toBe(true);
      // Player ID comes from the profile, not from events
      expect(aimResult!.playerId).toBe('player-1');
    });

    it('should flag excessive combat frequency', () => {
      const profile = createProfile('player-1', { maxCombatEventsPerMinute: 5 });
      for (let i = 0; i < 100; i++) {
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'combat',
          details: {}, timestamp: now + i * 100, tick: i,
        });
      }
      const results = checkThresholds(profile);
      const combatResult = results.find(r => r.thresholdName === 'combat_frequency');
      expect(combatResult).toBeDefined();
      expect(combatResult!.exceeded).toBe(true);
    });

    it('should flag excessive position jumps', () => {
      const profile = createProfile('player-1', { maxPositionJumpsPerMinute: 5 });
      for (let i = 0; i < 100; i++) {
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'position',
          details: {}, timestamp: now + i * 100, tick: i,
        });
      }
      const results = checkThresholds(profile);
      const posResult = results.find(r => r.thresholdName === 'position_stability');
      expect(posResult).toBeDefined();
      expect(posResult!.exceeded).toBe(true);
    });

    it('should flag excessive input rate', () => {
      const profile = createProfile('player-1', { maxInputRate: 10 });
      for (let i = 0; i < 100; i++) {
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'input',
          details: {}, timestamp: now + i * 10, tick: i,
        });
      }
      const results = checkThresholds(profile);
      const inputResult = results.find(r => r.thresholdName === 'input_rate');
      expect(inputResult).toBeDefined();
      expect(inputResult!.exceeded).toBe(true);
    });

    it('should include player ID in results', () => {
      const profile = createProfile('test-player', { maxCombatEventsPerMinute: 1 });
      for (let i = 0; i < 50; i++) {
        trackEvent(profile, {
          playerId: 'test-player', eventType: 'combat',
          details: {}, timestamp: now + i * 100, tick: i,
        });
      }
      const results = checkThresholds(profile);
      results.forEach(r => expect(r.playerId).toBe('test-player'));
    });

    it('should return result with correct current and threshold values', () => {
      const profile = createProfile('player-1', { maxInputRate: 10 });
      for (let i = 0; i < 100; i++) {
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'input',
          details: {}, timestamp: now + i * 10, tick: i,
        });
      }
      const results = checkThresholds(profile);
      const inputResult = results.find(r => r.thresholdName === 'input_rate');
      expect(inputResult).toBeDefined();
      expect(inputResult!.thresholdValue).toBe(10);
      expect(inputResult!.currentValue).toBeGreaterThan(inputResult!.thresholdValue);
    });

    it('should only check when at least 2 events of each type', () => {
      // Need >= 2 events of same type for rate calculation
      const profile = createProfile('player-1', { maxInputRate: 0.001 });
      trackEvent(profile, {
        playerId: 'player-1', eventType: 'input',
        details: {}, timestamp: now, tick: 1,
      });
      const results = checkThresholds(profile);
      const inputResult = results.find(r => r.thresholdName === 'input_rate');
      expect(inputResult).toBeUndefined();
    });

    it('should not flag aim when avg delta is below threshold', () => {
      const profile = createProfile('player-1', { maxAimDeltaPerTick: 25 });
      for (let i = 0; i < 10; i++) {
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'combat',
          details: { aimDelta: 5 }, timestamp: now + i * 60000, tick: i,
        });
      }
      const results = checkThresholds(profile);
      const aimResult = results.find(r => r.thresholdName === 'aim_accuracy');
      expect(aimResult).toBeUndefined();
    });
  });

  describe('anyThresholdExceeded', () => {
    it('should return false when no thresholds exceeded', () => {
      const profile = createProfile('player-1');
      for (let i = 0; i < MIN_EVENTS_FOR_CHECK; i++) {
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'combat',
          details: { aimDelta: 1 }, timestamp: now + i * 60000, tick: i,
        });
      }
      expect(anyThresholdExceeded(profile)).toBe(false);
    });

    it('should return true when any threshold is exceeded', () => {
      const profile = createProfile('player-1', { maxCombatEventsPerMinute: 1 });
      for (let i = 0; i < 50; i++) {
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'combat',
          details: {}, timestamp: now + i * 100, tick: i,
        });
      }
      expect(anyThresholdExceeded(profile)).toBe(true);
    });

    it('should return false with insufficient events', () => {
      const profile = createProfile('player-1');
      trackEvent(profile, {
        playerId: 'player-1', eventType: 'combat',
        details: { aimDelta: 9999 }, timestamp: now, tick: 0,
      });
      expect(anyThresholdExceeded(profile)).toBe(false);
    });

    it('should reflect multi-threshold violations', () => {
      const profile = createProfile('player-1', {
        maxCombatEventsPerMinute: 1,
        maxInputRate: 1,
      });
      for (let i = 0; i < 50; i++) {
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'combat',
          details: {}, timestamp: now + i * 100, tick: i,
        });
        trackEvent(profile, {
          playerId: 'player-1', eventType: 'input',
          details: {}, timestamp: now + i * 100, tick: i,
        });
      }
      expect(anyThresholdExceeded(profile)).toBe(true);
    });
  });
});
