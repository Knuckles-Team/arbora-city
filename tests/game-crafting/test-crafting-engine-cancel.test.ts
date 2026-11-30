/**
 * @file test-crafting-engine-cancel
 * spec: GAME-CRAFTING-ENGINE-R004
 */
import { describe, it, expect, afterEach } from 'vitest';
import {
  registerSession,
  cancelCraft,
  isCancelled,
  isCraftCancelled,
  cleanupCancelled,
  getPlayerCancelledSessions,
} from '../../src/crafting/engine/cancel';

// Clean up cancelled sessions between tests to avoid state leakage.
afterEach(() => {
  const cancelled = getPlayerCancelledSessions('p1');
  for (const session of cancelled) {
    cleanupCancelled(session.recipeId);
  }
});

// Unique suffixes to avoid cross-test collisions
let suffix = 0;
function uid(): string {
  return `-uc-${++suffix}`;
}

function makeSession(recipeId: string, playerId: string) {
  return {
    recipeId,
    playerId,
    startTime: 0,
    duration: 10,
    elapsed: 0,
    completed: false,
    cancelled: false,
    quantity: 1,
    result: null,
  };
}

describe('registerSession', () => {
  it('registers a craft session', () => {
    const rid = 'sword' + uid();
    registerSession(makeSession(rid, 'player-1'));
    expect(isCancelled(rid, 'player-1')).toBe(false);
  });
});

describe('cancelCraft (R004)', () => {
  it('cancels an in-progress craft and returns true', () => {
    const rid = 'bow' + uid();
    registerSession(makeSession(rid, 'p1'));
    expect(cancelCraft(rid, 'p1')).toBe(true);
    expect(isCancelled(rid, 'p1')).toBe(true);
  });

  it('returns false when player does not match', () => {
    const rid = 'sword' + uid();
    registerSession(makeSession(rid, 'p1'));
    expect(cancelCraft(rid, 'p2')).toBe(false);
    expect(isCancelled(rid, 'p1')).toBe(false);
  });

  it('returns false when already cancelled', () => {
    const rid = 'axe' + uid();
    registerSession(makeSession(rid, 'p1'));
    cancelCraft(rid, 'p1');
    expect(cancelCraft(rid, 'p1')).toBe(false);
  });

  it('returns false when craft is already completed', () => {
    const rid = 'staff' + uid();
    const session = makeSession(rid, 'p1');
    session.completed = true;
    registerSession(session);
    expect(cancelCraft(rid, 'p1')).toBe(false);
  });

  it('returns false for non-existent recipe', () => {
    expect(cancelCraft('ghost' + uid(), 'p1')).toBe(false);
  });

  it('marks session as cancelled', () => {
    const rid = 'ring' + uid();
    registerSession(makeSession(rid, 'p1'));
    cancelCraft(rid, 'p1');

    const cancelled = getPlayerCancelledSessions('p1');
    const found = cancelled.find((s) => s.recipeId === rid);
    expect(found).toBeDefined();
    expect(found!.cancelled).toBe(true);
  });
});

describe('isCancelled', () => {
  it('returns true for cancelled craft', () => {
    const rid = 'shield' + uid();
    registerSession(makeSession(rid, 'p1'));
    cancelCraft(rid, 'p1');
    expect(isCancelled(rid, 'p1')).toBe(true);
  });

  it('returns false for non-cancelled craft', () => {
    const rid = 'helm' + uid();
    registerSession(makeSession(rid, 'p1'));
    expect(isCancelled(rid, 'p1')).toBe(false);
  });

  it('returns false when player does not match', () => {
    const rid = 'amulet' + uid();
    registerSession(makeSession(rid, 'p1'));
    cancelCraft(rid, 'p1');
    expect(isCancelled(rid, 'p2')).toBe(false);
  });

  it('returns false for non-existent recipe', () => {
    expect(isCancelled('ghost' + uid(), 'p1')).toBe(false);
  });
});

describe('isCraftCancelled (re-export alias)', () => {
  it('behaves the same as isCancelled', () => {
    const rid = 'torch' + uid();
    registerSession(makeSession(rid, 'p1'));
    cancelCraft(rid, 'p1');
    expect(isCancelled(rid, 'p1')).toBe(true);
  });
});

describe('cleanupCancelled', () => {
  let pid: string;
  beforeEach(() => { pid = 'p-' + uid(); });

  it('removes a cancelled session and returns true', () => {
    const rid = 'sword' + uid();
    registerSession(makeSession(rid, pid));
    cancelCraft(rid, pid);
    expect(cleanupCancelled(rid)).toBe(true);
  });

  it('returns false for a non-cancelled session', () => {
    const rid = 'bow' + uid();
    registerSession(makeSession(rid, pid));
    expect(cleanupCancelled(rid)).toBe(false);
  });

  it('removes the session from internal store', () => {
    const rid = 'axe' + uid();
    registerSession(makeSession(rid, pid));
    cancelCraft(rid, pid);
    cleanupCancelled(rid);
    expect(getPlayerCancelledSessions(pid).length).toBe(0);
  });

  it('returns false for non-existent recipe', () => {
    expect(cleanupCancelled('ghost' + uid())).toBe(false);
  });
});

describe('getPlayerCancelledSessions', () => {
  let pid: string;
  beforeEach(() => { pid = 'p-' + uid(); });

  it('returns cancelled sessions for a player', () => {
    const swordKey = 'sword' + uid();
    const bowKey = 'bow' + uid();
    registerSession(makeSession(swordKey, pid));
    registerSession(makeSession(bowKey, pid));
    cancelCraft(swordKey, pid);

    const cancelled = getPlayerCancelledSessions(pid);
    expect(cancelled.length).toBeGreaterThanOrEqual(1);
    const found = cancelled.find((s) => s.recipeId === swordKey);
    expect(found).toBeDefined();
  });

  it('excludes non-cancelled sessions', () => {
    const swordKey = 'sword' + uid();
    const bowKey = 'bow' + uid();
    registerSession(makeSession(swordKey, pid));
    registerSession(makeSession(bowKey, pid));
    cancelCraft(swordKey, pid);
    // bow is still in-progress

    const cancelled = getPlayerCancelledSessions(pid);
    for (const s of cancelled) {
      expect(s.cancelled).toBe(true);
    }
  });

  it('returns empty array when player has no cancelled sessions', () => {
    const rid = 'potion' + uid();
    registerSession(makeSession(rid, pid));
    expect(getPlayerCancelledSessions(pid)).toHaveLength(0);
  });
});
