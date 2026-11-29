// Test for GAME-BUILDINGS-STAIRS-R005: Call an elevator
// GAME-BUILDINGS-STAIRS-R005

import { callElevator } from '../../../src/game/buildings/stairs/call';

describe('GAME-BUILDINGS-STAIRS-R005: Call an elevator', () => {
  it('calls nearest elevator', () => {
    const elevators: any[] = [
      { id: 'e1', buildingId: 'b1', currentFloor: 0, speed: 1, floors: [0, 1, 2], active: true },
      { id: 'e2', buildingId: 'b1', currentFloor: 5, speed: 1, floors: [0, 1, 2, 3, 4, 5], active: true },
    ];
    const result = callElevator(elevators, 0, 'up');
    expect(result.success).toBe(true);
    expect(result.elevatorId).toBe('e1');
  });

  it('returns failure when no elevators', () => {
    const result = callElevator([], 0, 'up');
    expect(result.success).toBe(false);
  });
});
