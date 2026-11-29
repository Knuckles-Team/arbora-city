// Test for GAME-BUILDINGS-STAIRS-R004: Ride an elevator
// GAME-BUILDINGS-STAIRS-R004

import { rideElevator } from '../../../src/game/buildings/stairs/ride';

describe('GAME-BUILDINGS-STAIRS-R004: Ride an elevator', () => {
  it('rides an elevator to target floor', () => {
    const elevator: any = {
      id: 'e1',
      buildingId: 'b1',
      position: { x: 0, y: 0, z: 0 },
      currentFloor: 0,
      targetFloor: 0,
      moving: false,
      doorsOpen: false,
      capacity: 8,
      currentOccupancy: 0,
      floors: [0, 1, 2],
      speed: 1,
      active: true,
    };
    const result = rideElevator(elevator, 1, { x: 0, y: 0, z: 0 });
    expect(result.success).toBe(true);
    expect(result.toFloor).toBe(1);
    expect(result.duration).toBe(1000);
  });

  it('fails for non-existent floor', () => {
    const elevator: any = {
      id: 'e1',
      buildingId: 'b1',
      position: { x: 0, y: 0, z: 0 },
      currentFloor: 0,
      targetFloor: 0,
      moving: false,
      doorsOpen: false,
      capacity: 8,
      currentOccupancy: 0,
      floors: [0, 1, 2],
      speed: 1,
      active: true,
    };
    const result = rideElevator(elevator, 5, { x: 0, y: 0, z: 0 });
    expect(result.success).toBe(false);
  });

  it('fails for inactive elevator', () => {
    const elevator: any = {
      id: 'e1',
      buildingId: 'b1',
      position: { x: 0, y: 0, z: 0 },
      currentFloor: 0,
      targetFloor: 0,
      moving: false,
      doorsOpen: false,
      capacity: 8,
      currentOccupancy: 0,
      floors: [0, 1, 2],
      speed: 1,
      active: false,
    };
    const result = rideElevator(elevator, 1, { x: 0, y: 0, z: 0 });
    expect(result.success).toBe(false);
  });
});
