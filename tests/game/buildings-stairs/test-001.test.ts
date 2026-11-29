// Test for GAME-BUILDINGS-STAIRS-R001: Generate building stairs
// GAME-BUILDINGS-STAIRS-R001

import { generateStaircase, getBuildingStaircases } from '../../../src/game/buildings/stairs/generate';

describe('GAME-BUILDINGS-STAIRS-R001: Generate building stairs', () => {
  it('generates stairs between floors', () => {
    const stairs = generateStaircase('building-1', 0, 1, {
      buildingId: 'building-1',
      fromFloor: 0,
      toFloor: 1,
      width: 2,
      stepHeight: 0.3,
      stepDepth: 0.3,
    });
    expect(stairs.buildingId).toBe('building-1');
    expect(stairs.fromFloor).toBe(0);
    expect(stairs.toFloor).toBe(1);
    expect(stairs.steps).toBe(10);
  });

  it('gets staircases for a building', () => {
    const staircases: any[] = [
      { id: 's1', buildingId: 'b1', fromFloor: 0, toFloor: 1 },
      { id: 's2', buildingId: 'b2', fromFloor: 0, toFloor: 1 },
    ];
    const result = getBuildingStaircases(staircases, 'b1');
    expect(result.length).toBe(1);
  });
});
