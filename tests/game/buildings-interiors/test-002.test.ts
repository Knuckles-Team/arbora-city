// Test for GAME-BUILDINGS-INTERIORS-R002: Navigate interior rooms
// GAME-BUILDINGS-INTERIORS-R002

import { navigateBetweenRooms } from '../../../src/game/buildings/interiors/navigate';

describe('GAME-BUILDINGS-INTERIORS-R002: Navigate interior rooms', () => {
  it('navigates between connected rooms', () => {
    const rooms: any[] = [
      { id: 'room-1', connectedRooms: ['room-2'], position: { x: 0, z: 0, width: 10, depth: 10 }, doors: [] },
      { id: 'room-2', connectedRooms: ['room-1'], position: { x: 10, z: 0, width: 10, depth: 10 }, doors: [] },
    ];
    const result = navigateBetweenRooms(rooms, 'room-1', 'door-1');
    expect(result.success).toBe(true);
    expect(result.toRoom).toBe('room-2');
  });

  it('returns failure for non-existent room', () => {
    const rooms: any[] = [];
    const result = navigateBetweenRooms(rooms, 'room-1', 'door-1');
    expect(result.success).toBe(false);
  });
});
