// Test for GAME-BUILDINGS-INTERIORS-R001: Generate building rooms
// GAME-BUILDINGS-INTERIORS-R001

import { generateRooms, getRoomsForBuilding, countRooms } from '../../../src/game/buildings/interiors/rooms';

describe('GAME-BUILDINGS-INTERIORS-R001: Generate building rooms', () => {
  it('generates rooms in a building', () => {
    const rooms = generateRooms('building-1', 0, {
      buildingId: 'building-1',
      floor: 0,
      floorSize: { width: 100, depth: 50 },
      roomCount: 3,
      minRoomSize: 10,
      maxRoomSize: 20,
    });
    expect(rooms.length).toBeGreaterThan(0);
    expect(rooms[0].buildingId).toBe('building-1');
  });

  it('gets rooms for a specific building', () => {
    const rooms = [
      { id: 'b1-r0', buildingId: 'b1', floor: 0 } as any,
      { id: 'b2-r0', buildingId: 'b2', floor: 0 } as any,
    ];
    const filtered = getRoomsForBuilding(rooms, 'b1', 0);
    expect(filtered.length).toBe(1);
  });

  it('counts rooms', () => {
    const rooms = [
      { id: 'b1-r0', buildingId: 'b1', floor: 0 } as any,
      { id: 'b1-r1', buildingId: 'b1', floor: 0 } as any,
      { id: 'b2-r0', buildingId: 'b2', floor: 0 } as any,
    ];
    expect(countRooms(rooms, 'b1')).toBe(2);
  });
});
