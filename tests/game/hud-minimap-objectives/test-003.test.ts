// Test for GAME-HUD-MINIMAP-OBJECTIVES-R003: Show waypoint progress
// GAME-HUD-MINIMAP-OBJECTIVES-R003

import { calculateWaypointProgress } from '../../../src/game/hud/minimap/objectives/progress';

describe('GAME-HUD-MINIMAP-OBJECTIVES-R003: Show waypoint progress', () => {
  it('calculates progress', () => {
    const progress = calculateWaypointProgress(
      { x: 0, y: 0 },
      { x: 50, y: 50 },
      100,
    );
    expect(progress.distance).toBeCloseTo(Math.sqrt(5000));
    expect(progress.percentComplete).toBeGreaterThanOrEqual(0);
  });

  it('shows full progress at waypoint', () => {
    const progress = calculateWaypointProgress(
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      100,
    );
    expect(progress.percentComplete).toBe(1);
  });
});
