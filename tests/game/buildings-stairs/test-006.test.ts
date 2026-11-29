// Test for GAME-BUILDINGS-STAIRS-R006: Count building floors
// GAME-BUILDINGS-STAIRS-R006

import { countBuildingFloors, getBuildingFloors } from '../../../src/game/buildings/stairs/count';

describe('GAME-BUILDINGS-STAIRS-R006: Count building floors', () => {
  it('counts floors from staircases', () => {
    const staircases: any[] = [
      { buildingId: 'b1', fromFloor: 0, toFloor: 1 },
      { buildingId: 'b1', fromFloor: 1, toFloor: 2 },
    ];
    const elevators: any[] = [];
    const count = countBuildingFloors(staircases, elevators, 'b1');
    expect(count).toBe(3); // 0, 1, 2
  });

  it('counts floors from elevators', () => {
    const staircases: any[] = [];
    const elevators: any[] = [
      { buildingId: 'b1', floors: [0, 1, 3, 5] },
    ];
    const count = countBuildingFloors(staircases, elevators, 'b1');
    expect(count).toBe(4);
  });

  it('gets all floors', () => {
    const staircases: any[] = [
      { buildingId: 'b1', fromFloor: 0, toFloor: 2 },
    ];
    const elevators: any[] = [];
    const floors = getBuildingFloors(staircases, elevators, 'b1');
    expect(floors).toEqual([0, 2]);
  });
});
