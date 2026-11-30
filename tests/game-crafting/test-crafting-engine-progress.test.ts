/**
 * @file test-crafting-engine-progress
 * spec: GAME-CRAFTING-ENGINE-R002
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  registerSession,
  advanceProgress,
  getProgress,
  isComplete,
  isCancelled,
  isInProgress,
  getRemainingTime,
  resetPlayerSessions,
} from '../../src/crafting/engine/progress';

// Use unique key suffixes to avoid cross-test collisions via composite keys
let keySuffix = 0;
function ukey(): string {
  return `-uc-${++keySuffix}`;
}

function makeSession(recipeId: string, playerId: string, duration: number, elapsed: number) {
  return {
    recipeId,
    playerId,
    startTime: 0,
    duration,
    elapsed,
    completed: elapsed >= duration,
    cancelled: false,
    quantity: 1,
    result: null,
  };
}

function cleanup(playerId: string): void {
  resetPlayerSessions(playerId);
}

describe('registerSession and advanceProgress (R002)', () => {
  let pid: string;
  beforeEach(() => { pid = 'p-' + ukey(); });
  afterEach(() => { cleanup(pid); });

  it('registers a session', () => {
    const rid = 'sword' + ukey();
    registerSession(makeSession(rid, pid, 10, 0));
    expect(isInProgress(rid, pid)).toBe(true);
  });

  it('advances progress by delta time', () => {
    const rid = 'bow' + ukey();
    registerSession(makeSession(rid, pid, 10, 0));
    const progress = advanceProgress(rid, pid, 3);
    expect(progress).toBe(0.3);
  });

  it('caps progress at 1.0', () => {
    const rid = 'axe' + ukey();
    registerSession(makeSession(rid, pid, 10, 8));
    const progress = advanceProgress(rid, pid, 5);
    expect(progress).toBe(1);
  });

  it('marks session complete when progress reaches 1', () => {
    const rid = 'potion' + ukey();
    registerSession(makeSession(rid, pid, 5, 0));
    advanceProgress(rid, pid, 5);
    expect(isComplete(rid, pid)).toBe(true);
  });

  it('returns null for non-existent recipe', () => {
    expect(advanceProgress('ghost' + ukey(), pid, 1)).toBeNull();
  });

  it('returns null and does not advance for completed session', () => {
    const rid = 'ring' + ukey();
    registerSession(makeSession(rid, pid, 5, 5));
    expect(advanceProgress(rid, pid, 1)).toBeNull();
  });

  it('continues advancing after partial progress', () => {
    const rid = 'staff' + ukey();
    registerSession(makeSession(rid, pid, 20, 0));
    advanceProgress(rid, pid, 5);
    expect(getProgress(rid, pid)).toBeCloseTo(0.25);

    advanceProgress(rid, pid, 10);
    expect(getProgress(rid, pid)).toBeCloseTo(0.75);
  });
});

describe('getProgress', () => {
  let pid: string;
  beforeEach(() => { pid = 'p-' + ukey(); });
  afterEach(() => { cleanup(pid); });

  it('returns current progress fraction', () => {
    const rid = 'sword' + ukey();
    registerSession(makeSession(rid, pid, 20, 5));
    expect(getProgress(rid, pid)).toBeCloseTo(0.25);
  });

  it('returns 1 for completed craft', () => {
    const rid = 'bow' + ukey();
    registerSession(makeSession(rid, pid, 10, 10));
    expect(getProgress(rid, pid)).toBe(1);
  });

  it('returns null for non-existent recipe', () => {
    expect(getProgress('ghost' + ukey(), pid)).toBeNull();
  });
});

describe('isComplete', () => {
  let pid: string;
  beforeEach(() => { pid = 'p-' + ukey(); });
  afterEach(() => { cleanup(pid); });

  it('returns true for completed craft', () => {
    const rid = 'potion' + ukey();
    registerSession(makeSession(rid, pid, 5, 5));
    expect(isComplete(rid, pid)).toBe(true);
  });

  it('returns false for in-progress craft', () => {
    const rid = 'ring' + ukey();
    registerSession(makeSession(rid, pid, 30, 10));
    expect(isComplete(rid, pid)).toBe(false);
  });

  it('returns false for non-existent recipe', () => {
    expect(isComplete('ghost' + ukey(), pid)).toBe(false);
  });
});

describe('isInProgress', () => {
  let pid: string;
  beforeEach(() => { pid = 'p-' + ukey(); });
  afterEach(() => { cleanup(pid); });

  it('returns true for active craft', () => {
    const rid = 'staff' + ukey();
    registerSession(makeSession(rid, pid, 30, 5));
    expect(isInProgress(rid, pid)).toBe(true);
  });

  it('returns false for completed craft', () => {
    const rid = 'helm' + ukey();
    registerSession(makeSession(rid, pid, 10, 10));
    expect(isInProgress(rid, pid)).toBe(false);
  });

  it('returns false for non-existent recipe', () => {
    expect(isInProgress('ghost' + ukey(), pid)).toBe(false);
  });
});

describe('getRemainingTime', () => {
  let pid: string;
  beforeEach(() => { pid = 'p-' + ukey(); });
  afterEach(() => { cleanup(pid); });

  it('returns remaining time in seconds', () => {
    const rid = 'sword' + ukey();
    registerSession(makeSession(rid, pid, 20, 5));
    expect(getRemainingTime(rid, pid)).toBe(15);
  });

  it('returns 0 when craft is complete', () => {
    const rid = 'bow' + ukey();
    registerSession(makeSession(rid, pid, 10, 10));
    expect(getRemainingTime(rid, pid)).toBe(0);
  });

  it('returns 0 when craft would be over-completed', () => {
    const rid = 'axe' + ukey();
    registerSession(makeSession(rid, pid, 5, 10));
    // duration=5, elapsed=10 => remaining = 5-10 = -5 => clamped to 0
    expect(getRemainingTime(rid, pid)).toBe(0);
  });

  it('returns null for non-existent recipe', () => {
    expect(getRemainingTime('ghost' + ukey(), pid)).toBeNull();
  });
});

describe('resetPlayerSessions', () => {
  let pid: string;
  beforeEach(() => { pid = 'p-' + ukey(); });

  it('resets all sessions for a player', () => {
    const swordKey = 'sword' + ukey();
    const bowKey = 'bow' + ukey();
    const potionKey = 'potion' + ukey();

    registerSession(makeSession(swordKey, pid, 10, 0));
    registerSession(makeSession(bowKey, pid, 20, 0));
    registerSession(makeSession(potionKey, 'other', 5, 0));

    resetPlayerSessions(pid);

    expect(isInProgress(swordKey, pid)).toBe(false);
    expect(isInProgress(bowKey, pid)).toBe(false);
    expect(isInProgress(potionKey, 'other')).toBe(true);
  });
});
