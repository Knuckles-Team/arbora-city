// Test for GAME-HUD-MINIMAP-OBJECTIVES-R002: Navigate to waypoint
// GAME-HUD-MINIMAP-OBJECTIVES-R002

import { navigateToWaypoint, getDirectionToWaypoint } from '../../../src/game/hud/minimap/objectives/navigate';

describe('GAME-HUD-MINIMAP-OBJECTIVES-R002: Navigate to waypoint', () => {
  it('navigates to waypoint', () => {
    const result = navigateToWaypoint({ x: 0, y: 0 }, { x: 10, y: 10 });
    expect(result.arrived).toBe(false);
    expect(result.distance).toBeCloseTo(Math.sqrt(200), 1);
  });

  it('detects arrival at waypoint', () => {
    const result = navigateToWaypoint({ x: 0, y: 0 }, { x: 1, y: 1 }, { threshold: 5 });
    expect(result.arrived).toBe(true);
  });

  it('gets direction vector', () => {
    const dir = getDirectionToWaypoint({ x: 0, y: 0 }, { x: 3, y: 4 });
    expect(dir.x).toBeCloseTo(0.6);
    expect(dir.y).toBeCloseTo(0.8);
  });
});
