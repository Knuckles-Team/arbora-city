// Test for GAME-BUILDINGS-STAIRS-R002: Place elevators
// GAME-BUILDINGS-STAIRS-R002

import { placeElevator, getBuildingElevators, elevatorCanReachFloor } from '../../../src/game/buildings/stairs/elevators';

describe('GAME-BUILDINGS-STAIRS-R002: Place elevators', () => {
  it('places an elevator', () => {
    const elevator = placeElevator('building-1', {
      buildingId: 'building-1',
      position: { x: 5, y: 0, z: 5 },
      floors: [0, 1, 2],
      capacity: 8,
      speed: 1,
    });
    expect(elevator.buildingId).toBe('building-1');
    expect(elevator.floors).toEqual([0, 1, 2]);
  });

  it('gets elevators for a building', () => {
    const elevators: any[] = [
      { id: 'e1', buildingId: 'b1', floors: [0, 1] },
      { id: 'e2', buildingId: 'b2', floors: [0, 1, 2] },
    ];
    const result = getBuildingElevators(elevators, 'b1');
    expect(result.length).toBe(1);
  });

  it('checks if elevator can reach floor', () => {
    const elevator = placeElevator('b1', {
      buildingId: 'b1',
      position: { x: 0, y: 0, z: 0 },
      floors: [0, 1, 2],
    });
    expect(elevatorCanReachFloor(elevator, 1)).toBe(true);
    expect(elevatorCanReachFloor(elevator, 5)).toBe(false);
  });
});
