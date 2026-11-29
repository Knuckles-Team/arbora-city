// Test for GAME-HUD-MINIMAP-OBJECTIVES-R001: Place a waypoint
// GAME-HUD-MINIMAP-OBJECTIVES-R001

import { placeWaypoint, getWaypoint, isAtWaypoint } from '../../../src/game/hud/minimap/objectives/place';

describe('GAME-HUD-MINIMAP-OBJECTIVES-R001: Place a waypoint', () => {
  it('places a waypoint', () => {
    const entities: any[] = [];
    const waypoint = placeWaypoint(entities, { x: 10, y: 20 });
    expect(entities.length).toBe(1);
    expect(waypoint.type).toBe('objective');
    expect(waypoint.icon).toBe('W');
  });

  it('gets a waypoint', () => {
    const entities: any[] = [];
    const waypoint = placeWaypoint(entities, { x: 10, y: 20 });
    const found = getWaypoint(entities, waypoint.id);
    expect(found).not.toBeNull();
    expect(found?.id).toBe(waypoint.id);
  });

  it('checks if at waypoint', () => {
    const entities: any[] = [];
    placeWaypoint(entities, { x: 10, y: 20 });
    const waypoint = entities[0];
    expect(isAtWaypoint({ x: 10, y: 20 }, waypoint, 2)).toBe(true);
    expect(isAtWaypoint({ x: 20, y: 30 }, waypoint, 2)).toBe(false);
  });
});
