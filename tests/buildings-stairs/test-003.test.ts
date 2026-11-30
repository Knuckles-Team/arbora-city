// Test for GAME-BUILDINGS-STAIRS-R003: Navigate stairs
// GAME-BUILDINGS-STAIRS-R003

import { navigateStairs } from '../../src/buildings/stairs/navigate';

describe('GAME-BUILDINGS-STAIRS-R003: Navigate stairs', () => {
  it('navigates up stairs', () => {
    const staircase: any = {
      id: 's1',
      buildingId: 'b1',
      fromFloor: 0,
      toFloor: 1,
      position: { x: 0, y: 0, z: 0 },
      width: 2,
      steps: 10,
      stepHeight: 0.3,
      stepDepth: 0.3,
      turn: 'none',
      active: true,
      direction: 'up',
    };
    const result = navigateStairs(staircase, 'up', { x: 0, y: 0, z: 0 });
    expect(result.success).toBe(true);
    expect(result.toFloor).toBe(1);
  });

  it('navigates down stairs', () => {
    const staircase: any = {
      id: 's1',
      buildingId: 'b1',
      fromFloor: 1,
      toFloor: 0,
      position: { x: 0, y: 3, z: 0 },
      width: 2,
      steps: 10,
      stepHeight: 0.3,
      stepDepth: 0.3,
      turn: 'none',
      active: true,
      direction: 'down',
    };
    const result = navigateStairs(staircase, 'down', { x: 0, y: 3, z: 0 });
    expect(result.success).toBe(true);
    // For a "down" staircase, source returns staircase.fromFloor as target
    expect(result.toFloor).toBe(0);
  });

  it('fails for inactive stairs', () => {
    const staircase: any = {
      id: 's1',
      buildingId: 'b1',
      fromFloor: 0,
      toFloor: 1,
      position: { x: 0, y: 0, z: 0 },
      width: 2,
      steps: 10,
      stepHeight: 0.3,
      stepDepth: 0.3,
      turn: 'none',
      active: false,
      direction: 'up',
    };
    const result = navigateStairs(staircase, 'up', { x: 0, y: 0, z: 0 });
    expect(result.success).toBe(false);
  });
});
