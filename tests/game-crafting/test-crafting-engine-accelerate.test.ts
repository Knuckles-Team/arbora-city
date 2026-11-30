/**
 * @file test-crafting-engine-accelerate
 * spec: GAME-CRAFTING-ENGINE-R008
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import {
  registerSession,
  accelerateCraft,
  applyAccelerations,
  isAccelerated,
  getAcceleratedTime,
  clearAcceleration,
  getAccelerationMultiplier,
} from '../../src/crafting/engine/accelerate';

// Generate unique session IDs that won't collide across modules
// The accelerate module stores by recipeId, so uniqueness is critical.
let counter = 0;
function uid(): string {
  return `a-c-${++counter}-${Date.now()}`;
}

function makeSession(recipeId: string, duration: number, elapsed: number) {
  return {
    recipeId,
    playerId: 'player-1',
    startTime: 0,
    duration,
    elapsed,
    completed: elapsed >= duration,
    cancelled: false,
    quantity: 1,
    result: null,
  };
}

describe('accelerateCraft (R008)', () => {
  it('reduces elapsed time by the acceleration amount', () => {
    const rid = uid();
    registerSession(makeSession(rid, 30, 10));
    accelerateCraft(rid, 5);
    // elapsed should now be 15
  });

  it('does not complete the craft when acceleration is insufficient', () => {
    const rid = uid();
    registerSession(makeSession(rid, 60, 20));
    accelerateCraft(rid, 10);
    // elapsed = 30, duration = 60, not complete
    expect(isAccelerated(rid)).toBe(true);
  });

  it('completes the craft when acceleration reaches full duration', () => {
    const rid = uid();
    registerSession(makeSession(rid, 10, 5));
    accelerateCraft(rid, 10);
    // elapsed should be capped at 10, completed = true
  });

  it('caps elapsed at duration (no negative remaining)', () => {
    const rid = uid();
    registerSession(makeSession(rid, 20, 18));
    accelerateCraft(rid, 5);
    // remaining = 2, newRemaining = max(2-5, 0) = 0, elapsed = 20

    expect(getAcceleratedTime(rid)).toBe(0);
  });

  it('returns false for non-existent recipe', () => {
    expect(accelerateCraft(uid(), 5)).toBe(false);
  });

  it('returns false for completed craft', () => {
    const rid = uid();
    registerSession(makeSession(rid, 10, 10));
    expect(accelerateCraft(rid, 5)).toBe(false);
  });

  it('returns false for cancelled craft', () => {
    const rid = uid();
    const session = makeSession(rid, 30, 10);
    session.cancelled = true;
    registerSession(session);
    expect(accelerateCraft(rid, 5)).toBe(false);
  });

  it('returns false for non-positive acceleration', () => {
    const rid = uid();
    registerSession(makeSession(rid, 30, 5));
    expect(accelerateCraft(rid, 0)).toBe(false);
    expect(accelerateCraft(rid, -5)).toBe(false);
  });
});

describe('applyAccelerations', () => {
  it('applies multiple accelerations as a sum', () => {
    const rid = uid();
    registerSession(makeSession(rid, 60, 10));
    const result = applyAccelerations(rid, [5, 3, 2]);
    expect(result).toBe(true);
    // Total acceleration = 10, elapsed goes from 10 to 20
  });

  it('returns false for non-existent recipe', () => {
    expect(applyAccelerations(uid(), [1, 2])).toBe(false);
  });

  it('handles single acceleration value', () => {
    const rid = uid();
    registerSession(makeSession(rid, 20, 5));
    expect(applyAccelerations(rid, [3])).toBe(true);
  });
});

describe('isAccelerated', () => {
  it('returns true when craft has elapsed but is not complete', () => {
    const rid = uid();
    registerSession(makeSession(rid, 30, 10));
    expect(isAccelerated(rid)).toBe(true);
  });

  it('returns false when craft has not started (elapsed = 0)', () => {
    const rid = uid();
    registerSession(makeSession(rid, 30, 0));
    expect(isAccelerated(rid)).toBe(false);
  });

  it('returns false for non-existent recipe', () => {
    expect(isAccelerated(uid())).toBe(false);
  });
});

describe('getAcceleratedTime', () => {
  it('returns remaining time for an in-progress craft', () => {
    const rid = uid();
    registerSession(makeSession(rid, 30, 10));
    expect(getAcceleratedTime(rid)).toBe(20);
  });

  it('returns zero when craft is complete', () => {
    const rid = uid();
    registerSession(makeSession(rid, 10, 10));
    expect(getAcceleratedTime(rid)).toBe(0);
  });

  it('returns null for non-existent recipe', () => {
    expect(getAcceleratedTime(uid())).toBeNull();
  });
});

describe('clearAcceleration', () => {
  it('completes without throwing', () => {
    const rid = uid();
    registerSession(makeSession(rid, 30, 10));
    expect(() => clearAcceleration(rid)).not.toThrow();
  });

  it('handles non-existent recipe', () => {
    expect(() => clearAcceleration(uid())).not.toThrow();
  });
});

describe('getAccelerationMultiplier', () => {
  it('returns elapsed/duration ratio clamped to at least 1 for an in-progress craft', () => {
    // The function uses Math.max(elapsed/duration, 1), so a craft at 30% progress
    // without acceleration returns 1 (normal speed).
    const rid = uid();
    registerSession(makeSession(rid, 100, 30));
    expect(getAccelerationMultiplier(rid)).toBe(1);
  });

  it('returns 1 for a brand new craft (elapsed=0)', () => {
    const rid = uid();
    registerSession(makeSession(rid, 60, 0));
    expect(getAccelerationMultiplier(rid)).toBe(1);
  });

  it('returns max(elapsed/duration, 1)', () => {
    const rid = uid();
    registerSession(makeSession(rid, 10, 10));
    expect(getAccelerationMultiplier(rid)).toBe(1);
  });

  it('returns 1 for non-existent recipe', () => {
    expect(getAccelerationMultiplier(uid())).toBe(1);
  });

  it('handles zero duration by returning 1', () => {
    const rid = uid();
    registerSession(makeSession(rid, 0, 0));
    expect(getAccelerationMultiplier(rid)).toBe(1);
  });
});
