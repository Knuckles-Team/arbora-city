// Test for GAME-HUD-MINIMAP-OBJECTIVES-R004: Remove waypoint
// GAME-HUD-MINIMAP-OBJECTIVES-R004

import { removeWaypoint, clearWaypoints, hasWaypoint, getActiveWaypointId } from '../../../src/game/hud/minimap/objectives/remove';

describe('GAME-HUD-MINIMAP-OBJECTIVES-R004: Remove waypoint', () => {
  it('removes a waypoint', () => {
    const entities: any[] = [
      { id: 'wp-1', type: 'objective' },
      { id: 'e-1', type: 'player' },
    ];
    const result = removeWaypoint(entities, 'wp-1');
    expect(result.length).toBe(1);
    expect(result[0].id).toBe('e-1');
  });

  it('clears all waypoints', () => {
    const entities: any[] = [
      { id: 'wp-1', type: 'objective' },
      { id: 'wp-2', type: 'objective' },
      { id: 'e-1', type: 'player' },
    ];
    const result = clearWaypoints(entities);
    expect(result.length).toBe(1);
    expect(result[0].type).toBe('player');
  });

  it('checks if waypoint exists', () => {
    const entities: any[] = [{ id: 'wp-1', type: 'objective' }];
    expect(hasWaypoint(entities, 'wp-1')).toBe(true);
    expect(hasWaypoint(entities, 'wp-2')).toBe(false);
  });

  it('gets active waypoint id', () => {
    const entities: any[] = [
      { id: 'wp-1', type: 'objective', visible: true },
      { id: 'e-1', type: 'player' },
    ];
    const id = getActiveWaypointId(entities);
    expect(id).toBe('wp-1');
  });
});
