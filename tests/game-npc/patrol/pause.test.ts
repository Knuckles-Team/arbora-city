// GAME-NPC-PATROL-R003
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('GAME-NPC-PATROL-R003 — Patrol pause at waypoint', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should set an npc as paused at a waypoint', async () => {
    const { pauseAtWaypoint, isPaused } = await import('../../../src/npc/patrol/pause');

    const state = pauseAtWaypoint('pause-npc', 5000, 2);

    expect(state.npcId).toBe('pause-npc');
    expect(state.paused).toBe(true);
    expect(state.durationMs).toBe(5000);
    expect(state.waypointIndex).toBe(2);
    expect(state.pauseStarted).toBeTypeOf('number');
    expect(isPaused('pause-npc')).toBe(true);
  });

  it('should use default duration of 3000ms when not specified', async () => {
    const { pauseAtWaypoint } = await import('../../../src/npc/patrol/pause');

    const state = pauseAtWaypoint('default-npc');
    expect(state.durationMs).toBe(3000);
  });

  it('should use default waypoint index of 0 when not specified', async () => {
    const { pauseAtWaypoint } = await import('../../../src/npc/patrol/pause');

    const state = pauseAtWaypoint('default-wp-npc', 5000);
    expect(state.waypointIndex).toBe(0);
  });

  it('should report an npc as not paused initially', async () => {
    const { isPaused } = await import('../../../src/npc/patrol/pause');

    const result = isPaused('not-paused-npc');
    expect(result).toBe(false);
  });

  it('should return true from checkPauseComplete after duration', async () => {
    // Override Date.now for this test so we can control time.
    const originalDate = Date.now;
    let fakeTime = 1_000_000;
    Date.now = () => fakeTime;

    try {
      const { pauseAtWaypoint, checkPauseComplete } = await import('../../../src/npc/patrol/pause');

      pauseAtWaypoint('timer-npc', 1000);
      // Simulate time passing
      fakeTime = 1_001_001; // More than 1000ms later

      const completed = checkPauseComplete('timer-npc');
      expect(completed).toBe(true);
    } finally {
      Date.now = originalDate;
    }
  });

  it('should return false from checkPauseComplete before duration', async () => {
    const originalDate = Date.now;
    let fakeTime = 1_000_000;
    Date.now = () => fakeTime;

    try {
      const { pauseAtWaypoint, checkPauseComplete } = await import('../../../src/npc/patrol/pause');

      pauseAtWaypoint('timer-npc', 1000);
      fakeTime = 1_000_500; // Only 500ms later, under 1000ms duration

      const completed = checkPauseComplete('timer-npc');
      expect(completed).toBe(false);
    } finally {
      Date.now = originalDate;
    }
  });

  it('should return false for checkPauseComplete on an unpaused npc', async () => {
    const { checkPauseComplete } = await import('../../../src/npc/patrol/pause');

    const result = checkPauseComplete('unpaused-npc');
    expect(result).toBe(false);
  });

  it('should cancel a pause when cancelPause is called', async () => {
    const { pauseAtWaypoint, isPaused, cancelPause } = await import('../../../src/npc/patrol/pause');

    pauseAtWaypoint('cancel-npc', 5000);
    expect(isPaused('cancel-npc')).toBe(true);

    cancelPause('cancel-npc');
    expect(isPaused('cancel-npc')).toBe(false);
  });

  it('should clear all pauses', async () => {
    const { pauseAtWaypoint, isPaused, clearAllPauses } = await import('../../../src/npc/patrol/pause');

    pauseAtWaypoint('npc-1', 2000);
    pauseAtWaypoint('npc-2', 3000);
    pauseAtWaypoint('npc-3', 4000);

    expect(isPaused('npc-1')).toBe(true);
    expect(isPaused('npc-2')).toBe(true);
    expect(isPaused('npc-3')).toBe(true);

    clearAllPauses();

    expect(isPaused('npc-1')).toBe(false);
    expect(isPaused('npc-2')).toBe(false);
    expect(isPaused('npc-3')).toBe(false);
  });

  it('should allow overwriting a pause on the same npc', async () => {
    const { pauseAtWaypoint, isPaused, checkPauseComplete } = await import('../../../src/npc/patrol/pause');

    const originalDate = Date.now;
    let fakeTime = 1_000_000;
    Date.now = () => fakeTime;

    try {
      pauseAtWaypoint('overwrite-npc', 10000, 0);
      expect(isPaused('overwrite-npc')).toBe(true);

      // Overwrite with a new, shorter pause
      pauseAtWaypoint('overwrite-npc', 500, 1);
      const newState = pauseAtWaypoint('overwrite-npc', 500, 1);
      expect(newState.waypointIndex).toBe(1);

      // The shorter pause should complete after 500ms
      fakeTime = 1_000_501;
      expect(checkPauseComplete('overwrite-npc')).toBe(true);
    } finally {
      Date.now = originalDate;
    }
  });
});
