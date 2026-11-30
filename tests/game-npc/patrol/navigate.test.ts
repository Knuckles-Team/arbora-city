// GAME-NPC-PATROL-R002
import { describe, it, expect, afterEach, afterAll } from 'vitest';
import { definePatrolRoute, assignRoute, getNpcRoute, clearPatrolRoutes, clearAllPatrolRoutes } from '../../../src/npc/patrol/define';
import { navigatePatrol, advanceWaypoint, setWaypoint } from '../../../src/npc/patrol/navigate';

describe('GAME-NPC-PATROL-R002', () => {
  afterAll(() => {
    clearAllPatrolRoutes();
  });
  afterEach(() => {
    clearPatrolRoutes();
  });

  it('should navigate along patrol waypoints and report correct positions', () => {
    const route = definePatrolRoute('nav-route', [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 5 },
      { x: 30, y: 0 },
    ], 1, true);
    assignRoute('nav-npc', route.id);

    const nav = navigatePatrol('nav-npc');

    expect(nav.npcId).toBe('nav-npc');
    expect(nav.currentWaypoint).toEqual({ x: 0, y: 0 });
    expect(nav.nextWaypoint).toEqual({ x: 10, y: 10 });
    expect(nav.waypointsRemaining).toBe(3);
    expect(nav.completedCycles).toBe(0);
  });

  it('should report zero waypoints remaining at the last waypoint', () => {
    const route = definePatrolRoute('single-wp-route', [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
    ], 1, true);
    assignRoute('nav-npc-2', route.id);

    // Advance to the second (last) waypoint
    advanceWaypoint('nav-npc-2');

    const nav = navigatePatrol('nav-npc-2');
    expect(nav.currentWaypoint).toEqual({ x: 5, y: 5 });
    expect(nav.nextWaypoint).toEqual({ x: 0, y: 0 }); // wraps around in loop mode
    expect(nav.waypointsRemaining).toBe(0);
  });

  it('should advance waypoint correctly on a loop route', () => {
    const route = definePatrolRoute('loop-route', [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 5 },
    ], 2, true);
    assignRoute('loop-npc', route.id);

    // Start at index 0
    let nav = navigatePatrol('loop-npc');
    expect(nav.currentWaypoint).toEqual({ x: 0, y: 0 });

    // Advance to index 1
    const advanced1 = advanceWaypoint('loop-npc');
    expect(advanced1).toBe(true);
    nav = navigatePatrol('loop-npc');
    expect(nav.currentWaypoint).toEqual({ x: 10, y: 10 });

    // Advance to index 2
    const advanced2 = advanceWaypoint('loop-npc');
    expect(advanced2).toBe(true);
    nav = navigatePatrol('loop-npc');
    expect(nav.currentWaypoint).toEqual({ x: 20, y: 5 });

    // Advance past the last – should wrap to 0 because loop=true
    const advanced3 = advanceWaypoint('loop-npc');
    expect(advanced3).toBe(true);
    nav = navigatePatrol('loop-npc');
    expect(nav.currentWaypoint).toEqual({ x: 0, y: 0 });
  });

  it('should not advance past end on a non-loop route', () => {
    const route = definePatrolRoute('no-loop-route', [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 20, y: 0 },
    ], 1, false);
    assignRoute('no-loop-npc', route.id);

    // Advance to the end
    advanceWaypoint('no-loop-npc');
    advanceWaypoint('no-loop-npc');

    // Now at index 2 (last). Advance should return false and stay at end.
    const advanced = advanceWaypoint('no-loop-npc');
    expect(advanced).toBe(false);

    const nav = navigatePatrol('no-loop-npc');
    expect(nav.currentWaypoint).toEqual({ x: 20, y: 0 });
  });

  it('should report completed cycles when looping', () => {
    const route = definePatrolRoute('cycle-route', [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
      { x: 10, y: 0 },
    ], 1, true);
    assignRoute('cycle-npc', route.id);

    // Advance through all 3 waypoints: 0→1→2→0 (1 full cycle)
    advanceWaypoint('cycle-npc'); // index 1
    advanceWaypoint('cycle-npc'); // index 2
    advanceWaypoint('cycle-npc'); // index 0 (wrapped)

    const nav = navigatePatrol('cycle-npc');
    // After wrapping back to 0, completedCycles = 1 (one full cycle completed)
    expect(nav.completedCycles).toBe(1);
  });

  it('should return null waypoints for an unassigned npc', () => {
    const nav = navigatePatrol('unassigned-npc');

    expect(nav.npcId).toBe('unassigned-npc');
    expect(nav.currentWaypoint).toBeNull();
    expect(nav.nextWaypoint).toBeNull();
    expect(nav.waypointsRemaining).toBe(0);
    expect(nav.completedCycles).toBe(0);
  });

  it('should return null waypoints for a route with no waypoints', () => {
    const route = definePatrolRoute('empty-route', []);
    assignRoute('empty-npc', route.id);

    const nav = navigatePatrol('empty-npc');
    expect(nav.currentWaypoint).toBeNull();
    expect(nav.nextWaypoint).toBeNull();
    expect(nav.waypointsRemaining).toBe(0);
  });

  it('should set waypoint to a specific index', () => {
    const route = definePatrolRoute('set-route', [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 5 },
    ], 1, true);
    assignRoute('set-npc', route.id);
    // Ensure NPC is tracked by the navigation system
    navigatePatrol('set-npc');

    const result = setWaypoint('set-npc', 2);
    expect(result).toBe(true);

    const nav = navigatePatrol('set-npc');
    expect(nav.currentWaypoint).toEqual({ x: 20, y: 5 });
  });

  it('should return false when setting an invalid waypoint index', () => {
    const route = definePatrolRoute('invalid-route', [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
    ], 1, true);
    assignRoute('invalid-npc', route.id);

    expect(setWaypoint('invalid-npc', -1)).toBe(false);
    expect(setWaypoint('invalid-npc', 5)).toBe(false);
  });
});
