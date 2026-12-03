// Test for CITY-HUD-R015.3: Show waypoint progress
// CITY-HUD-R015.3

import { calculateWaypointProgress } from '../../../src/game/hud/minimap/objectives/progress';

describe('CITY-HUD-R015.3: Show waypoint progress', () => {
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
