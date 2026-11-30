// GAME-NPC-PATROL-R001
import { describe, it, expect } from 'vitest';
import { definePatrolRoute, getRoute, getAllRoutes, assignRoute, getNpcRoute, removeRoute, clearPatrolRoutes } from '../../../src/npc/patrol/define.ts';
import type { PatrolRoute, TilePos } from '../../../src/npc/base-types';

describe('GAME-NPC-PATROL-R001 — Patrol route definition', () => {
  beforeEach(() => {
    clearPatrolRoutes();
  });

  it('should define a patrol route and return it', () => {
    const waypoints: TilePos[] = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 5 },
    ];

    const route = definePatrolRoute('guard-route', waypoints, 2, true);

    expect(route.id).toMatch(/^patrol-/);
    expect(route.name).toBe('guard-route');
    expect(route.waypoints).toEqual(waypoints);
    expect(route.speed).toBe(2);
    expect(route.loop).toBe(true);
    expect(route.currentWaypointIndex).toBe(0);
  });

  it('should use default speed and loop when not provided', () => {
    const waypoints: TilePos[] = [{ x: 0, y: 0 }];
    const route = definePatrolRoute('simple-route', waypoints);

    expect(route.speed).toBe(1);
    expect(route.loop).toBe(true);
  });

  it('should store the route and retrieve it by id', () => {
    const waypoints: TilePos[] = [{ x: 1, y: 1 }];
    const route = definePatrolRoute('get-route', waypoints);
    const fetched = getRoute(route.id);

    expect(fetched).toBeDefined();
    expect(fetched!.id).toBe(route.id);
    expect(fetched!.name).toBe('get-route');
  });

  it('should return undefined for a non-existent route id', () => {
    const result = getRoute('nonexistent-route');
    expect(result).toBeUndefined();
  });

  it('should list all defined routes', () => {
    const wp1: TilePos[] = [{ x: 0, y: 0 }];
    const wp2: TilePos[] = [{ x: 5, y: 5 }];
    definePatrolRoute('route-a', wp1);
    definePatrolRoute('route-b', wp2);

    const all = getAllRoutes();
    expect(all).toHaveLength(2);
    expect(all.map(r => r.name)).toContain('route-a');
    expect(all.map(r => r.name)).toContain('route-b');
  });

  it('should assign a route to an npc and retrieve it', () => {
    const waypoints: TilePos[] = [{ x: 0, y: 0 }, { x: 10, y: 10 }];
    definePatrolRoute('npc-route', waypoints);
    const route = definePatrolRoute('npc-route', waypoints);

    const assigned = assignRoute('npc-1', route.id);
    expect(assigned).toBe(true);

    const npcRoute = getNpcRoute('npc-1');
    expect(npcRoute).toBeDefined();
    expect(npcRoute!.id).toBe(route.id);
  });

  it('should return false when assigning a non-existent route', () => {
    const result = assignRoute('npc-99', 'fake-route-id');
    expect(result).toBe(false);
  });

  it('should return undefined for an npc with no assigned route', () => {
    const result = getNpcRoute('npc-no-route');
    expect(result).toBeUndefined();
  });

  it('should remove a route and its npc assignments', () => {
    const waypoints: TilePos[] = [{ x: 0, y: 0 }];
    const route = definePatrolRoute('removable', waypoints);
    assignRoute('npc-removable', route.id);

    const removed = removeRoute(route.id);
    expect(removed).toBe(true);

    expect(getRoute(route.id)).toBeUndefined();
    expect(getNpcRoute('npc-removable')).toBeUndefined();
  });

  it('should return false when removing a non-existent route', () => {
    const result = removeRoute('ghost-route');
    expect(result).toBe(false);
  });

  it('should remove only the route of an npc when another npc has a different route', () => {
    const wp1: TilePos[] = [{ x: 0, y: 0 }];
    const wp2: TilePos[] = [{ x: 5, y: 5 }];
    const route1 = definePatrolRoute('route-1', wp1);
    const route2 = definePatrolRoute('route-2', wp2);
    assignRoute('npc-a', route1.id);
    assignRoute('npc-b', route2.id);

    removeRoute(route1.id);

    expect(getNpcRoute('npc-a')).toBeUndefined();
    expect(getNpcRoute('npc-b')!.id).toBe(route2.id);
  });
});
