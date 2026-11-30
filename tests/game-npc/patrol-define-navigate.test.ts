// GAME-NPC-PATROL-R001,R002 — Patrol route definition and navigation
import { describe, it, expect, beforeEach } from 'vitest';
import {
  definePatrolRoute,
  getRoute,
  getAllRoutes,
  assignRoute,
  getNpcRoute,
  removeRoute,
  type PatrolRoute,
} from '../../src/npc/patrol/define.ts';
import {
  navigatePatrol,
  advanceWaypoint,
  setWaypoint,
  type PatrolNavigation,
} from '../../src/npc/patrol/navigate.ts';

beforeEach(() => {
  // Routes and NPC assignments are module-level globals with no clear function.
  // We test relative behavior within a single test rather than depending on
  // a pristine global state.
});

describe('GAME-NPC-PATROL-R001 — Patrol route definition', () => {
  describe('definePatrolRoute', () => {
    it('should create a route with defaults', () => {
      const route = definePatrolRoute('guard-loop', [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 10 },
      ]);

      expect(route.id).toMatch(/^patrol-\d+$/);
      expect(route.name).toBe('guard-loop');
      expect(route.waypoints).toHaveLength(3);
      expect(route.speed).toBe(1);
      expect(route.loop).toBe(true);
      expect(route.currentWaypointIndex).toBe(0);
    });

    it('should create a route with custom speed and loop', () => {
      const route = definePatrolRoute('slow-walk', [
        { x: 0, y: 0 },
        { x: 5, y: 5 },
      ], 0.5, false);

      expect(route.speed).toBe(0.5);
      expect(route.loop).toBe(false);
    });

    it('should increment route IDs sequentially', () => {
      const route1 = definePatrolRoute('first', [{ x: 0, y: 0 }]);
      const route2 = definePatrolRoute('second', [{ x: 1, y: 1 }]);
      const route3 = definePatrolRoute('third', [{ x: 2, y: 2 }]);

      const id1 = parseInt(route1.id.replace('patrol-', ''), 10);
      const id2 = parseInt(route2.id.replace('patrol-', ''), 10);
      const id3 = parseInt(route3.id.replace('patrol-', ''), 10);

      expect(id2).toBe(id1 + 1);
      expect(id3).toBe(id2 + 1);
    });

    it('should store the route for later retrieval', () => {
      const route = definePatrolRoute('store-test', [{ x: 0, y: 0 }]);

      expect(getRoute(route.id)).toBe(route);
    });

    it('should return the created route object', () => {
      const route = definePatrolRoute('return-test', [
        { x: 0, y: 0 },
        { x: 5, y: 0 },
      ], 2, true);

      expect(route).toMatchObject({
        id: expect.any(String),
        name: 'return-test',
        waypoints: [{ x: 0, y: 0 }, { x: 5, y: 0 }],
        speed: 2,
        loop: true,
      });
    });

    it('should handle a route with a single waypoint', () => {
      const route = definePatrolRoute('lonely-post', [{ x: 42, y: 42 }]);

      expect(route.waypoints).toHaveLength(1);
      expect(route.currentWaypointIndex).toBe(0);
    });
  });

  describe('getRoute', () => {
    it('should return the route by ID', () => {
      const route = definePatrolRoute('lookup', [{ x: 0, y: 0 }]);

      const found = getRoute(route.id);
      expect(found).toBeDefined();
      expect(found!.name).toBe('lookup');
    });
  });

  describe('assignRoute', () => {
    it('should assign a route to an NPC and return true', () => {
      const route = definePatrolRoute('assign-test', [{ x: 0, y: 0 }]);

      const result = assignRoute('npc-1', route.id);

      expect(result).toBe(true);
      expect(getNpcRoute('npc-1')).toBeDefined();
    });

    it('should return false for a non-existent route', () => {
      const result = assignRoute('npc-2', 'patrol-999');

      expect(result).toBe(false);
      expect(getNpcRoute('npc-2')).toBeUndefined();
    });

    it('should allow reassigning a route to an NPC', () => {
      const routeA = definePatrolRoute('route-a', [{ x: 0, y: 0 }]);
      const routeB = definePatrolRoute('route-b', [{ x: 5, y: 5 }]);

      assignRoute('npc-3', routeA.id);
      expect(getNpcRoute('npc-3')!.name).toBe('route-a');

      assignRoute('npc-3', routeB.id);
      expect(getNpcRoute('npc-3')!.name).toBe('route-b');
    });

    it('should allow multiple NPCs to share a route', () => {
      const route = definePatrolRoute('shared', [{ x: 0, y: 0 }]);

      assignRoute('npc-4', route.id);
      assignRoute('npc-5', route.id);

      expect(getNpcRoute('npc-4')!.name).toBe('shared');
      expect(getNpcRoute('npc-5')!.name).toBe('shared');
    });
  });

  describe('getNpcRoute', () => {
    it('should return undefined for an NPC with no route', () => {
      expect(getNpcRoute('npc-no-route')).toBeUndefined();
    });

    it('should return the assigned route', () => {
      const route = definePatrolRoute('npc-lookup', [{ x: 0, y: 0 }]);
      assignRoute('npc-lookup', route.id);

      const found = getNpcRoute('npc-lookup');

      expect(found).toBeDefined();
      expect(found!.id).toBe(route.id);
    });
  });

  describe('removeRoute', () => {
    it('should remove a route and its NPC assignments', () => {
      const route = definePatrolRoute('removable', [{ x: 0, y: 0 }]);
      assignRoute('npc-removable', route.id);

      const removed = removeRoute(route.id);

      expect(removed).toBe(true);
      expect(getRoute(route.id)).toBeUndefined();
      expect(getNpcRoute('npc-removable')).toBeUndefined();
    });

    it('should return false for a non-existent route', () => {
      const removed = removeRoute('patrol-999');
      expect(removed).toBe(false);
    });

    it('should clean up all NPCs assigned to the removed route', () => {
      const route = definePatrolRoute('multi-assign', [{ x: 0, y: 0 }]);
      assignRoute('npc-a', route.id);
      assignRoute('npc-b', route.id);
      assignRoute('npc-c', route.id);

      removeRoute(route.id);

      expect(getNpcRoute('npc-a')).toBeUndefined();
      expect(getNpcRoute('npc-b')).toBeUndefined();
      expect(getNpcRoute('npc-c')).toBeUndefined();
    });
  });
});

describe('GAME-NPC-PATROL-R002 — Patrol navigation', () => {
  describe('navigatePatrol', () => {
    it('should return null waypoints for an NPC with no route', () => {
      const nav = navigatePatrol('npc-no-route');

      expect(nav.npcId).toBe('npc-no-route');
      expect(nav.currentWaypoint).toBeNull();
      expect(nav.nextWaypoint).toBeNull();
      expect(nav.waypointsRemaining).toBe(0);
      expect(nav.completedCycles).toBe(0);
    });

    it('should return navigation info for the current waypoint', () => {
      const route = definePatrolRoute('navigate-test', [
        { x: 0, y: 0 },
        { x: 5, y: 0 },
        { x: 5, y: 5 },
      ]);
      assignRoute('npc-navigate', route.id);

      const nav = navigatePatrol('npc-navigate');

      expect(nav.npcId).toBe('npc-navigate');
      expect(nav.currentWaypoint).toEqual({ x: 0, y: 0 });
      expect(nav.nextWaypoint).toEqual({ x: 5, y: 0 });
      expect(nav.waypointsRemaining).toBe(2);
      expect(nav.completedCycles).toBe(0);
    });

    it('should report zero waypoints remaining at the last waypoint', () => {
      const route = definePatrolRoute('last-wp', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ]);
      assignRoute('npc-last', route.id);
      advanceWaypoint('npc-last'); // move to index 1

      const nav = navigatePatrol('npc-last');

      expect(nav.currentWaypoint).toEqual({ x: 1, y: 1 });
      // next wraps to 0 because loop is true
      expect(nav.nextWaypoint).toEqual({ x: 0, y: 0 });
      expect(nav.waypointsRemaining).toBe(0);
      expect(nav.completedCycles).toBe(0);
    });

    it('should return null current waypoint for an empty route', () => {
      const route = definePatrolRoute('empty-route', []);
      assignRoute('npc-empty', route.id);

      const nav = navigatePatrol('npc-empty');

      expect(nav.currentWaypoint).toBeNull();
      expect(nav.nextWaypoint).toBeNull();
      expect(nav.waypointsRemaining).toBe(0);
    });
  });

  describe('advanceWaypoint', () => {
    it('should advance to the next waypoint', () => {
      const route = definePatrolRoute('advance-test', [
        { x: 0, y: 0 },
        { x: 5, y: 0 },
        { x: 5, y: 5 },
      ]);
      assignRoute('npc-advance', route.id);

      const result = advanceWaypoint('npc-advance');

      expect(result).toBe(true);
      const nav = navigatePatrol('npc-advance');
      expect(nav.currentWaypoint).toEqual({ x: 5, y: 0 });
    });

    it('should return true for each waypoint advancement until the end', () => {
      const route = definePatrolRoute('advance-multiple', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 2 },
      ]);
      assignRoute('npc-multi-adv', route.id);

      expect(advanceWaypoint('npc-multi-adv')).toBe(true);
      expect(advanceWaypoint('npc-multi-adv')).toBe(true);
    });

    it('should return false when reaching the end of a non-looping route', () => {
      const route = definePatrolRoute('no-loop-advance', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ], 1, false);
      assignRoute('npc-no-loop-adv', route.id);

      advanceWaypoint('npc-no-loop-adv'); // index 1 (last)
      const result = advanceWaypoint('npc-no-loop-adv');

      expect(result).toBe(false);
    });

    it('should wrap to the start when the route loops', () => {
      const route = definePatrolRoute('loop-advance', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ], 1, true);
      assignRoute('npc-loop-adv', route.id);

      // Advance to last waypoint
      advanceWaypoint('npc-loop-adv');
      // Advance past it, should wrap
      const result = advanceWaypoint('npc-loop-adv');

      expect(result).toBe(true);
      const nav = navigatePatrol('npc-loop-adv');
      expect(nav.currentWaypoint).toEqual({ x: 0, y: 0 });
    });

    it('should return false for an NPC with no route', () => {
      const result = advanceWaypoint('npc-no-route-2');
      expect(result).toBe(false);
    });

    it('should stay at the last waypoint for a non-looping route', () => {
      const route = definePatrolRoute('hold-end', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ], 1, false);
      assignRoute('npc-hold-end', route.id);

      advanceWaypoint('npc-hold-end');
      advanceWaypoint('npc-hold-end');

      const nav = navigatePatrol('npc-hold-end');
      expect(nav.currentWaypoint).toEqual({ x: 1, y: 1 });
      expect(nav.waypointsRemaining).toBe(0);
    });
  });

  describe('setWaypoint', () => {
    it('should set the current waypoint index', () => {
      const route = definePatrolRoute('set-wp', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 2 },
      ]);
      assignRoute('npc-set-wp', route.id);

      const result = setWaypoint('npc-set-wp', 2);

      expect(result).toBe(true);
      const nav = navigatePatrol('npc-set-wp');
      expect(nav.currentWaypoint).toEqual({ x: 2, y: 2 });
    });

    it('should return false for an NPC with no route', () => {
      const result = setWaypoint('npc-no-route-3', 0);
      expect(result).toBe(false);
    });

    it('should return false for an invalid index', () => {
      const route = definePatrolRoute('invalid-wp', [{ x: 0, y: 0 }]);
      assignRoute('npc-invalid-wp', route.id);

      expect(setWaypoint('npc-invalid-wp', -1)).toBe(false);
      expect(setWaypoint('npc-invalid-wp', 1)).toBe(false);
    });

    it('should set waypoint to the first one', () => {
      const route = definePatrolRoute('first-wp', [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ]);
      assignRoute('npc-first-wp', route.id);
      advanceWaypoint('npc-first-wp'); // now at index 1

      setWaypoint('npc-first-wp', 0);
      const nav = navigatePatrol('npc-first-wp');
      expect(nav.currentWaypoint).toEqual({ x: 0, y: 0 });
    });
  });
});
