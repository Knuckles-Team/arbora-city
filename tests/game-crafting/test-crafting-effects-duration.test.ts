/**
 * @file test-crafting-effects-duration
 * spec: GAME-CRAFTING-EFFECTS-R002
 */
import { describe, it, expect } from 'vitest';
import {
  setDuration,
  getRemainingDuration,
  isActive,
  updateDurations,
  getActiveDurations,
  clearAllDurations,
} from '../../src/crafting/effects/duration';
import { afterEach } from 'vitest';

// Clean up duration state between tests to avoid cross-test pollution.
afterEach(() => {
  clearAllDurations();
});

// Clear state before each test
beforeEach(() => {
  clearAllDurations();
});

describe('setDuration (R002)', () => {
  it('sets duration for an effect and returns true', () => {
    expect(setDuration('test-effect', 30, 1_000_000)).toBe(true);
  });

  it('rejects negative duration', () => {
    expect(setDuration('neg-effect', -1, 1_000_000)).toBe(false);
  });

  it('allows zero duration (permanent)', () => {
    expect(setDuration('perm-effect', 0, 1_000_000)).toBe(true);
  });

  it('overwrites existing duration for the same effect', () => {
    setDuration('overwrite', 10, 1_000_000);
    setDuration('overwrite', 20, 2_000_000);

    // After 5 seconds from the second set, remaining should be 15
    expect(getRemainingDuration('overwrite', 2_005_000)).toBe(15);
  });
});

describe('getRemainingDuration', () => {
  it('returns the remaining duration in seconds', () => {
    setDuration('rem-test', 60, 1_000_000);
    expect(getRemainingDuration('rem-test', 1_000_000)).toBe(60);
  });

  it('subtracts elapsed time', () => {
    setDuration('elapsed', 30, 1_000_000);
    // After 10 seconds (10_000 ms)
    expect(getRemainingDuration('elapsed', 1_010_000)).toBe(20);
  });

  it('caps at 0 when effect has expired', () => {
    setDuration('expired', 5, 1_000_000);
    // After 10 seconds (10_000 ms)
    expect(getRemainingDuration('expired', 1_010_000)).toBe(0);
  });

  it('returns 0 for non-existent effect', () => {
    expect(getRemainingDuration('ghost', 1_000_000)).toBe(0);
  });
});

describe('isActive', () => {
  it('returns true when effect has remaining time', () => {
    setDuration('active', 30, 1_000_000);
    expect(isActive('active', 1_005_000)).toBe(true);
  });

  it('returns false when effect has expired', () => {
    setDuration('expired-effect', 5, 1_000_000);
    expect(isActive('expired-effect', 1_010_000)).toBe(false);
  });

  it('returns false for non-existent effect', () => {
    expect(isActive('ghost', 1_000_000)).toBe(false);
  });

  it('returns false at exactly the expiry time', () => {
    setDuration('boundary', 10, 1_000_000);
    // At exactly 10 seconds
    expect(isActive('boundary', 1_010_000)).toBe(false);
  });
});

describe('updateDurations', () => {
  it('returns empty array when no effects have expired', () => {
    setDuration('fresh', 60, 1_000_000);
    expect(updateDurations(1_001_000)).toHaveLength(0);
  });

  it('returns IDs of expired effects', () => {
    setDuration('expire-now', 5, 1_000_000);
    setDuration('still-active', 60, 1_000_000);

    // After 10 seconds - the first should be expired
    const expired = updateDurations(1_010_000);
    expect(expired).toContain('expire-now');
    expect(expired).not.toContain('still-active');
  });

  it('removes expired effects from the store', () => {
    setDuration('remove-me', 5, 1_000_000);
    updateDurations(1_010_000);
    expect(getRemainingDuration('remove-me', 1_010_000)).toBe(0);
  });

  it('handles multiple expired effects at once', () => {
    setDuration('exp-1', 5, 1_000_000);
    setDuration('exp-2', 3, 1_000_000);
    setDuration('exp-3', 2, 1_000_000);

    const expired = updateDurations(1_010_000);
    expect(expired).toContain('exp-1');
    expect(expired).toContain('exp-2');
    expect(expired).toContain('exp-3');
  });
});

describe('getActiveDurations', () => {
  it('returns only non-expired effects', () => {
    setDuration('active-1', 60, 1_000_000);
    setDuration('expired-1', 2, 1_000_000);

    const active = getActiveDurations(1_005_000);
    const activeIds = active.map((a) => a.effectId);
    expect(activeIds).toContain('active-1');
    expect(activeIds).not.toContain('expired-1');
  });

  it('includes remaining time', () => {
    setDuration('time-test', 30, 1_000_000);
    const active = getActiveDurations(1_005_000);
    expect(active.length).toBeGreaterThan(0);

    const entry = active.find((a) => a.effectId === 'time-test');
    expect(entry).not.toBeNull();
    expect(entry!.remaining).toBeCloseTo(25, 1);
  });

  it('returns empty array when all effects expired', () => {
    // Use unique ID to avoid collision with other tests
    const eid = 'all-expired-' + Date.now();
    setDuration(eid, 2, 1_000_000);
    const active = getActiveDurations(1_010_000);
    expect(active).toHaveLength(0);
  });
});

describe('clearAllDurations', () => {
  it('removes all active durations', () => {
    setDuration('clear-1', 30, 1_000_000);
    setDuration('clear-2', 60, 1_000_000);

    clearAllDurations();
    expect(getRemainingDuration('clear-1', 1_000_000)).toBe(0);
    expect(getRemainingDuration('clear-2', 1_000_000)).toBe(0);
  });

  it('handles being called when no effects exist', () => {
    expect(() => clearAllDurations()).not.toThrow();
  });
});
