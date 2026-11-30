// GAME-NPC-PATROL-R003,R004,R005 — Patrol pause, loop, and interrupt
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  pauseAtWaypoint,
  isPaused,
  checkPauseComplete,
  cancelPause,
  clearAllPauses,
  type PauseState,
} from '../../src/npc/patrol/pause.ts';
import {
  loopPatrolRoute,
  type LoopResult,
} from '../../src/npc/patrol/loop.ts';
import {
  interruptPatrol,
  resumePatrol,
  type PatrolInterrupt,
} from '../../src/npc/patrol/interrupt.ts';
import {
  definePatrolRoute,
  assignRoute,
  removeRoute,
} from '../../src/npc/patrol/define.ts';
import { advanceWaypoint } from '../../src/npc/patrol/navigate.ts';
import { clearAllStates } from '../../src/npc/alertness/calm.ts';

beforeEach(() => {
  clearAllPauses();
  clearAllStates();
});

describe('GAME-NPC-PATROL-R003 — Patrol pause at waypoints', () => {
  describe('pauseAtWaypoint', () => {
    it('should create a pause state with defaults', () => {
      const state = pauseAtWaypoint('npc-1');

      expect(state.npcId).toBe('npc-1');
      expect(state.paused).toBe(true);
      expect(state.durationMs).toBe(3000);
      expect(state.waypointIndex).toBe(0);
      expect(state.pauseStarted).toBeDefined();
    });

    it('should create a pause state with custom duration and waypoint', () => {
      const state = pauseAtWaypoint('npc-2', 5000, 3);

      expect(state.durationMs).toBe(5000);
      expect(state.waypointIndex).toBe(3);
      expect(state.paused).toBe(true);
    });

    it('should overwrite an existing pause for the same NPC', () => {
      pauseAtWaypoint('npc-3', 1000, 0);
      pauseAtWaypoint('npc-3', 2000, 1);

      const state = pauseAtWaypoint('npc-3', 2000, 1);
      expect(state.durationMs).toBe(2000);
      expect(state.waypointIndex).toBe(1);
    });

    it('should return the created state', () => {
      const state = pauseAtWaypoint('npc-4', 1500, 2);

      expect(state).toMatchObject({
        npcId: 'npc-4',
        paused: true,
        durationMs: 1500,
        waypointIndex: 2,
      });
      expect(typeof state.pauseStarted).toBe('number');
    });
  });

  describe('isPaused', () => {
    it('should return true for a paused NPC', () => {
      pauseAtWaypoint('npc-5');
      expect(isPaused('npc-5')).toBe(true);
    });

    it('should return false for an NPC with no pause state', () => {
      expect(isPaused('npc-nonexistent')).toBe(false);
    });
  });

  describe('checkPauseComplete', () => {
    it('should return true when the pause duration has passed', () => {
      const originalNow = Date.now;
      let mockTime = 1000000;

      vi.stubGlobal('Date', { ...Date, now: () => mockTime });

      pauseAtWaypoint('npc-7', 5000);

      // Before duration
      expect(checkPauseComplete('npc-7')).toBe(false);

      // After duration
      mockTime = 1000000 + 5001;
      expect(checkPauseComplete('npc-7')).toBe(true);
      expect(isPaused('npc-7')).toBe(false);

      vi.unstubAllGlobals();
    });

    it('should return false when the pause has not completed', () => {
      const originalNow = Date.now;
      let mockTime = 2000000;

      vi.stubGlobal('Date', { ...Date, now: () => mockTime });

      pauseAtWaypoint('npc-8', 10000);

      mockTime = 2000000 + 5000; // half the duration
      expect(checkPauseComplete('npc-8')).toBe(false);

      vi.unstubAllGlobals();
    });

    it('should return false for an NPC with no pause state', () => {
      expect(checkPauseComplete('npc-no-pause')).toBe(false);
    });
  });

  describe('cancelPause', () => {
    it('should cancel a pause for an NPC', () => {
      pauseAtWaypoint('npc-11', 5000);
      cancelPause('npc-11');

      expect(isPaused('npc-11')).toBe(false);
      expect(checkPauseComplete('npc-11')).toBe(false);
    });

    it('should be safe to call on an NPC with no pause', () => {
      expect(() => cancelPause('npc-no-pause')).not.toThrow();
      expect(isPaused('npc-no-pause')).toBe(false);
    });
  });

  describe('clearAllPauses', () => {
    it('should clear all pause states', () => {
      pauseAtWaypoint('npc-12', 1000, 0);
      pauseAtWaypoint('npc-13', 2000, 1);
      pauseAtWaypoint('npc-14', 3000, 2);

      clearAllPauses();

      expect(isPaused('npc-12')).toBe(false);
      expect(isPaused('npc-13')).toBe(false);
      expect(isPaused('npc-14')).toBe(false);
      expect(checkPauseComplete('npc-12')).toBe(false);
    });
  });
});

describe('GAME-NPC-PATROL-R004 — Patrol route looping', () => {
  describe('loopPatrolRoute', () => {
    it('should return looped false when the NPC has no route', () => {
      const result: LoopResult = loopPatrolRoute('npc-no-route');

      expect(result.npcId).toBe('npc-no-route');
      expect(result.looped).toBe(false);
      expect(result.loopCount).toBe(0);
    });

    it('should return looped false when the route does not loop', () => {
      const route = definePatrolRoute('no-loop-route', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ], 1, false);
      assignRoute('npc-no-loop', route.id);

      const result = loopPatrolRoute('npc-no-loop');

      expect(result.looped).toBe(false);
      expect(result.loopCount).toBe(0);
    });

    it('should loop when the NPC reaches the last waypoint on a looping route', () => {
      const route = definePatrolRoute('loop-route', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 2 },
      ], 1, true);
      assignRoute('npc-loop-route', route.id);

      // Advance to the last waypoint (index 2)
      advanceWaypoint('npc-loop-route'); // index 1
      advanceWaypoint('npc-loop-route'); // index 2 (last)

      expect(route.currentWaypointIndex).toBe(2);

      const result: LoopResult = loopPatrolRoute('npc-loop-route');

      expect(result.npcId).toBe('npc-loop-route');
      expect(result.looped).toBe(true);
      expect(result.loopCount).toBe(1);
      expect(route.currentWaypointIndex).toBe(0);
    });

    it('should return looped false when the NPC has not reached the last waypoint', () => {
      const route = definePatrolRoute('mid-loop-route', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 2 },
      ], 1, true);
      assignRoute('npc-mid-loop', route.id);

      // Still at index 0, not at the end
      const result = loopPatrolRoute('npc-mid-loop');

      expect(result.looped).toBe(false);
      expect(result.loopCount).toBe(0);
    });

    it('should return looped false when the route is not looping', () => {
      const route = definePatrolRoute('single-loop-check', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ], 1, false);
      assignRoute('npc-single-loop', route.id);

      // Even at the last waypoint, non-loop routes shouldn't loop
      const result = loopPatrolRoute('npc-single-loop');

      expect(result.looped).toBe(false);
    });

    it('should work for routes with a single waypoint', () => {
      const route = definePatrolRoute('single-wp-loop', [
        { x: 0, y: 0 },
      ], 1, true);
      assignRoute('npc-single-wp', route.id);

      // At index 0, and length is 1, so currentWaypointIndex (0) >= length-1 (0)
      const result: LoopResult = loopPatrolRoute('npc-single-wp');

      expect(result.looped).toBe(true);
      expect(result.loopCount).toBe(1);
      expect(route.currentWaypointIndex).toBe(0);
    });
  });
});

describe('GAME-NPC-PATROL-R005 — Patrol interrupt and resume', () => {
  describe('interruptPatrol', () => {
    it('should interrupt patrol and save the current waypoint index', () => {
      const route = definePatrolRoute('interrupt-route', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 2 },
      ], 1, true);
      assignRoute('npc-interrupt', route.id);

      advanceWaypoint('npc-interrupt'); // index 1
      const savedIndex = route.currentWaypointIndex;

      const result: PatrolInterrupt = interruptPatrol('npc-interrupt', 'threat_detected');

      expect(result.npcId).toBe('npc-interrupt');
      expect(result.interrupted).toBe(true);
      expect(result.reason).toBe('threat_detected');
      expect(result.savedWaypointIndex).toBe(savedIndex);
      expect(route.currentWaypointIndex).toBe(3); // route.waypoints.length
    });

    it('should return interrupted false when the NPC has no route', () => {
      const result: PatrolInterrupt = interruptPatrol('npc-no-route-2');

      expect(result.interrupted).toBe(false);
      expect(result.reason).toBe('no_route');
      expect(result.savedWaypointIndex).toBe(-1);
    });

    it('should save the savedWaypointIndex correctly', () => {
      const route = definePatrolRoute('save-wp', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ], 1, true);
      assignRoute('npc-save-wp', route.id);

      // At index 0 (start)
      const result: PatrolInterrupt = interruptPatrol('npc-save-wp');

      expect(result.savedWaypointIndex).toBe(0);
      expect(route.currentWaypointIndex).toBe(2);
    });

    it('should work with the default reason', () => {
      const route = definePatrolRoute('default-reason', [
        { x: 0, y: 0 },
      ], 1, true);
      assignRoute('npc-default', route.id);

      const result: PatrolInterrupt = interruptPatrol('npc-default');

      expect(result.reason).toBe('threat_detected');
    });
  });

  describe('resumePatrol', () => {
    it('should resume patrol at the specified waypoint index', () => {
      const route = definePatrolRoute('resume-route', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 2 },
      ], 1, true);
      assignRoute('npc-resume', route.id);

      // Advance and interrupt
      advanceWaypoint('npc-resume'); // index 1
      interruptPatrol('npc-resume');
      expect(route.currentWaypointIndex).toBe(3);

      const result = resumePatrol('npc-resume', 1);

      expect(result).toBe(true);
      expect(route.currentWaypointIndex).toBe(1);
    });

    it('should return false for an NPC with no route', () => {
      const result = resumePatrol('npc-no-route-3', 0);
      expect(result).toBe(false);
    });

    it('should return false for an invalid waypoint index', () => {
      const route = definePatrolRoute('invalid-resume', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ], 1, true);
      assignRoute('npc-invalid-resume', route.id);

      expect(resumePatrol('npc-invalid-resume', -1)).toBe(false);
      expect(resumePatrol('npc-invalid-resume', 2)).toBe(false);
    });

    it('should resume at waypoint 0', () => {
      const route = definePatrolRoute('resume-zero', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ], 1, true);
      assignRoute('npc-resume-zero', route.id);

      advanceWaypoint('npc-resume-zero'); // index 1
      interruptPatrol('npc-resume-zero'); // index 2 (last)

      resumePatrol('npc-resume-zero', 0);

      expect(route.currentWaypointIndex).toBe(0);
    });

    it('should resume at the last waypoint index', () => {
      const route = definePatrolRoute('resume-last', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ], 1, true);
      assignRoute('npc-resume-last', route.id);

      advanceWaypoint('npc-resume-last'); // index 1 (last)
      interruptPatrol('npc-resume-last'); // index 2

      resumePatrol('npc-resume-last', 1);

      expect(route.currentWaypointIndex).toBe(1);
    });

    it('should not modify the route when the index is invalid', () => {
      const route = definePatrolRoute('no-modify-resume', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ], 1, true);
      assignRoute('npc-no-modify', route.id);

      resumePatrol('npc-no-modify', -1);

      expect(route.currentWaypointIndex).toBe(0);
    });
  });

  describe('interrupt and resume flow', () => {
    it('should allow a full interrupt-then-resume cycle', () => {
      const route = definePatrolRoute('full-cycle', [
        { x: 0, y: 0 },
        { x: 5, y: 0 },
        { x: 5, y: 5 },
      ], 1, true);
      assignRoute('npc-cycle', route.id);

      advanceWaypoint('npc-cycle'); // index 1

      const interruptResult = interruptPatrol('npc-cycle', 'enemy_sighted');
      expect(interruptResult.interrupted).toBe(true);
      expect(interruptResult.savedWaypointIndex).toBe(1);
      expect(route.currentWaypointIndex).toBe(3);

      const resumeResult = resumePatrol('npc-cycle', 1);
      expect(resumeResult).toBe(true);
      expect(route.currentWaypointIndex).toBe(1);
    });

    it('should handle interrupt on a single-waypoint route', () => {
      const route = definePatrolRoute('single-interrupt', [
        { x: 42, y: 42 },
      ], 1, true);
      assignRoute('npc-single-interrupt', route.id);

      const result: PatrolInterrupt = interruptPatrol('npc-single-interrupt');

      expect(result.interrupted).toBe(true);
      expect(result.savedWaypointIndex).toBe(0);
      expect(route.currentWaypointIndex).toBe(1);

      const resume = resumePatrol('npc-single-interrupt', 0);
      expect(resume).toBe(true);
      expect(route.currentWaypointIndex).toBe(0);
    });
  });
});
