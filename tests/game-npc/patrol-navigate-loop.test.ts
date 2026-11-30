// GAME-NPC-PATROL-R002 / R004 — Patrol navigation and looping
import { describe, it, expect, beforeEach } from 'vitest';
import type { TilePos } from '../../src/npc/base-types.ts';

describe('GAME-NPC-PATROL-R002 — Patrol navigation', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should navigate along patrol waypoints', async () => {
    const { definePatrolRoute, assignRoute, removeRoute, clearPatrolRoutes } =
      await import('../../src/npc/patrol/define.ts');
    const { navigatePatrol, advanceWaypoint } =
      await import('../../src/npc/patrol/navigate.ts');

    const waypoints: TilePos[] = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 5 },
    ];
    const route = definePatrolRoute('nav-route', waypoints, 2, true);
    assignRoute('npc-nav', route.id);

    const nav = navigatePatrol('npc-nav');
    expect(nav.npcId).toBe('npc-nav');
    expect(nav.currentWaypoint).toEqual({ x: 0, y: 0 });
    expect(nav.nextWaypoint).toEqual({ x: 10, y: 10 });
    expect(nav.waypointsRemaining).toBe(2);

    advanceWaypoint('npc-nav');
    advanceWaypoint('npc-nav');
    advanceWaypoint('npc-nav');
    clearPatrolRoutes();
  });

  it('should return null waypoints for NPC without a route', async () => {
    const { navigatePatrol } = await import('../../src/npc/patrol/navigate.ts');

    const nav = navigatePatrol('npc-no-route');
    expect(nav.currentWaypoint).toBeNull();
    expect(nav.nextWaypoint).toBeNull();
    expect(nav.waypointsRemaining).toBe(0);
  });

  it('should return completedCycles', async () => {
    const { definePatrolRoute, assignRoute, removeRoute } =
      await import('../../src/npc/patrol/define.ts');
    const { navigatePatrol, advanceWaypoint } =
      await import('../../src/npc/patrol/navigate.ts');

    const waypoints: TilePos[] = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
    ];
    const route = definePatrolRoute('cycle-route', waypoints, 1, true);
    assignRoute('npc-cycle', route.id);

    let nav = navigatePatrol('npc-cycle');
    expect(nav.completedCycles).toBe(0);

    advanceWaypoint('npc-cycle');
    advanceWaypoint('npc-cycle');
    // Back at start
    nav = navigatePatrol('npc-cycle');
    expect(nav.completedCycles).toBe(1);

    removeRoute(route.id);
  });

  it('should advance to the next waypoint', async () => {
    const { definePatrolRoute, assignRoute, removeRoute } =
      await import('../../src/npc/patrol/define.ts');
    const { advanceWaypoint } =
      await import('../../src/npc/patrol/navigate.ts');

    const waypoints: TilePos[] = [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
      { x: 10, y: 10 },
    ];
    const route = definePatrolRoute('adv-route', waypoints, 1, true);
    assignRoute('npc-adv', route.id);

    const result = advanceWaypoint('npc-adv');
    expect(result).toBe(true);

    removeRoute(route.id);
  });

  it('should stop at end when not looping', async () => {
    const { definePatrolRoute, assignRoute, removeRoute, getNpcRoute } =
      await import('../../src/npc/patrol/define.ts');
    const { advanceWaypoint } =
      await import('../../src/npc/patrol/navigate.ts');

    const waypoints: TilePos[] = [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
    ];
    const route = definePatrolRoute('no-loop-route', waypoints, 1, false);
    assignRoute('npc-no-loop', route.id);

    advanceWaypoint('npc-no-loop');
    const result = advanceWaypoint('npc-no-loop');
    expect(result).toBe(false); // Reached end

    removeRoute(route.id);
  });

  it('should set a specific waypoint index', async () => {
    const { definePatrolRoute, assignRoute, removeRoute, getNpcRoute } =
      await import('../../src/npc/patrol/define.ts');
    const { setWaypoint } =
      await import('../../src/npc/patrol/navigate.ts');

    const waypoints: TilePos[] = [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
      { x: 10, y: 10 },
    ];
    const route = definePatrolRoute('wp-route', waypoints, 1, true);
    assignRoute('npc-wp', route.id);

    expect(setWaypoint('npc-wp', 1)).toBe(true);
    const npcRoute = getNpcRoute('npc-wp');
    expect(npcRoute!.currentWaypointIndex).toBe(1);
    removeRoute(route.id);
  });

  it('should return false for invalid waypoint index', async () => {
    const { definePatrolRoute, assignRoute, removeRoute } =
      await import('../../src/npc/patrol/define.ts');
    const { setWaypoint } =
      await import('../../src/npc/patrol/navigate.ts');

    const waypoints: TilePos[] = [{ x: 0, y: 0 }];
    const route = definePatrolRoute('bad-wp', waypoints);
    assignRoute('npc-bad-wp', route.id);

    expect(setWaypoint('npc-bad-wp', -1)).toBe(false);
    expect(setWaypoint('npc-bad-wp', 100)).toBe(false);
    removeRoute(route.id);
  });
});

describe('GAME-NPC-PATROL-R004 — Loop patrol route', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('should loop when at last waypoint', async () => {
    const { definePatrolRoute, assignRoute, removeRoute, getNpcRoute } =
      await import('../../src/npc/patrol/define.ts');
    const { loopPatrolRoute } = await import('../../src/npc/patrol/loop.ts');

    const waypoints: TilePos[] = [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
    ];
    const route = definePatrolRoute('loop-route', waypoints, 1, true);
    assignRoute('npc-loop', route.id);

    // Set to last waypoint
    let npcRoute = getNpcRoute('npc-loop');
    npcRoute!.currentWaypointIndex = 1;

    const result = loopPatrolRoute('npc-loop');
    expect(result.looped).toBe(true);
    expect(result.loopCount).toBe(1);

    removeRoute(route.id);
  });

  it('should not loop when not at last waypoint', async () => {
    const { definePatrolRoute, assignRoute, removeRoute, getNpcRoute } =
      await import('../../src/npc/patrol/define.ts');
    const { loopPatrolRoute } = await import('../../src/npc/patrol/loop.ts');

    const waypoints: TilePos[] = [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
      { x: 10, y: 10 },
    ];
    const route = definePatrolRoute('no-loop-yet', waypoints, 1, true);
    assignRoute('npc-no-loop', route.id);

    const result = loopPatrolRoute('npc-no-loop');
    expect(result.looped).toBe(false);
    expect(result.loopCount).toBe(0);
    removeRoute(route.id);
  });

  it('should not loop for non-looping route', async () => {
    const { definePatrolRoute, assignRoute, removeRoute, getNpcRoute } =
      await import('../../src/npc/patrol/define.ts');
    const { loopPatrolRoute } = await import('../../src/npc/patrol/loop.ts');

    const waypoints: TilePos[] = [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
    ];
    const route = definePatrolRoute('no-loop-route', waypoints, 1, false);
    assignRoute('npc-no-loop-route', route.id);

    let npcRoute = getNpcRoute('npc-no-loop-route');
    npcRoute!.currentWaypointIndex = 1;

    const result = loopPatrolRoute('npc-no-loop-route');
    expect(result.looped).toBe(false);
    removeRoute(route.id);
  });

  it('should return false for NPC without route', async () => {
    const { loopPatrolRoute } = await import('../../src/npc/patrol/loop.ts');
    const result = loopPatrolRoute('npc-no-route');
    expect(result.looped).toBe(false);
    expect(result.loopCount).toBe(0);
  });
});
