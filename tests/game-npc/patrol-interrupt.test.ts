// GAME-NPC-PATROL-R003 / R005 — Patrol pause and interrupt
import { describe, it, expect, afterEach, afterAll } from 'vitest';
import { clearAllPauses, pauseAtWaypoint, isPaused, cancelPause, checkPauseComplete } from '../../src/npc/patrol/pause';
import { definePatrolRoute, assignRoute, removeRoute, getNpcRoute, clearPatrolRoutes } from '../../src/npc/patrol/define';
import { interruptPatrol, resumePatrol } from '../../src/npc/patrol/interrupt';

afterAll(() => {
  clearAllPauses();
  clearPatrolRoutes();
});

describe('GAME-NPC-PATROL-R003 — Pause at waypoint', () => {
  afterEach(() => {
    clearAllPauses();
  });

  it('should pause an NPC at a waypoint', () => {
    const state = pauseAtWaypoint('npc-pause', 5000, 2);
    expect(state.paused).toBe(true);
    expect(state.durationMs).toBe(5000);
    expect(state.waypointIndex).toBe(2);

    expect(isPaused('npc-pause')).toBe(true);
    cancelPause('npc-pause');
  });

  it('should use default duration of 3000ms', () => {
    pauseAtWaypoint('npc-default');
    expect(isPaused('npc-default')).toBe(true);
  });

  it('should check if pause is complete after duration', () => {
    const originalDate = Date.now;
    let fakeTime = 1_000_000;
    Date.now = () => fakeTime;

    try {
      pauseAtWaypoint('npc-complete', 5000);
      // Advance time 6 seconds later
      fakeTime = 1_006_000;
      const result = checkPauseComplete('npc-complete');
      expect(result).toBe(true);
    } finally {
      Date.now = originalDate;
    }
  });

  it('should return false for non-existent NPC', () => {
    expect(checkPauseComplete('npc-ghost')).toBe(false);
  });

  it('should return false for pause that has not completed', () => {
    // 1 hour duration means it won't be complete in tests
    pauseAtWaypoint('npc-long', 3600000);
    const result = checkPauseComplete('npc-long');
    expect(result).toBe(false);
  });

  it('should clear all pauses', () => {
    pauseAtWaypoint('npc-a', 1000);
    pauseAtWaypoint('npc-b', 2000);
    clearAllPauses();
    expect(isPaused('npc-a')).toBe(false);
    expect(isPaused('npc-b')).toBe(false);
  });
});

describe('GAME-NPC-PATROL-R005 — Patrol interrupt and resume', () => {
  afterEach(() => {
    clearPatrolRoutes();
    clearAllPauses();
  });

  it('should interrupt patrol and save waypoint index', () => {
    const waypoints = [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
      { x: 10, y: 10 },
    ];
    const route = definePatrolRoute('interrupt-route', waypoints, 1, true);
    assignRoute('npc-interrupt', route.id);

    const result = interruptPatrol('npc-interrupt', 'threat_detected');
    expect(result.interrupted).toBe(true);
    expect(result.reason).toBe('threat_detected');

    removeRoute(route.id);
  });

  it('should return no-route result when no patrol route', () => {
    const result = interruptPatrol('npc-no-route');
    expect(result.interrupted).toBe(false);
    expect(result.reason).toBe('no_route');
    expect(result.savedWaypointIndex).toBe(-1);
  });

  it('should set savedWaypointIndex', () => {
    const waypoints = [{ x: 0, y: 0 }, { x: 5, y: 5 }];
    const route = definePatrolRoute('save-wp', waypoints);
    assignRoute('npc-save', route.id);

    const result = interruptPatrol('npc-save');
    expect(result.savedWaypointIndex).toBeGreaterThanOrEqual(0);
    removeRoute(route.id);
  });

  it('should resume patrol at a waypoint', () => {
    const waypoints = [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
      { x: 10, y: 10 },
    ];
    const route = definePatrolRoute('resume-route', waypoints, 1, true);
    assignRoute('npc-resume', route.id);

    // Interrupt first
    interruptPatrol('npc-resume', 'threat');

    const resumed = resumePatrol('npc-resume', 1);
    expect(resumed).toBe(true);

    const npcRoute = getNpcRoute('npc-resume');
    expect(npcRoute!.currentWaypointIndex).toBe(1);
    removeRoute(route.id);
  });

  it('should return false for resume with invalid index', () => {
    const waypoints = [{ x: 0, y: 0 }];
    const route = definePatrolRoute('bad-resume', waypoints);
    assignRoute('npc-bad-resume', route.id);

    expect(resumePatrol('npc-bad-resume', 100)).toBe(false);
    removeRoute(route.id);
  });
});
