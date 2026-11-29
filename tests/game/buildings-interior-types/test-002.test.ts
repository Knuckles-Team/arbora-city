// Test for GAME-BUILDINGS-INTERIOR-TYPES-R002: Connect rooms
// GAME-BUILDINGS-INTERIOR-TYPES-R002

import { connectRooms, getValidConnections, canConnect } from '../../../src/game/buildings/interior-types';

describe('GAME-BUILDINGS-INTERIOR-TYPES-R002: Connect rooms', () => {
  it('creates a room connection', () => {
    const connection = connectRooms('office', 'lobby', 'door');
    expect(connection.fromRoomType).toBe('office');
    expect(connection.toRoomType).toBe('lobby');
    expect(connection.connectionType).toBe('door');
  });

  it('gets valid connections for a room type', () => {
    const connections = [
      connectRooms('office', 'lobby', 'door'),
      connectRooms('office', 'storage', 'corridor'),
      connectRooms('residential', 'lobby', 'door'),
    ];
    const valid = getValidConnections('office', connections);
    expect(valid.length).toBe(2);
  });

  it('checks if rooms can connect', () => {
    const connections = [
      connectRooms('office', 'lobby', 'door'),
    ];
    expect(canConnect('office', 'lobby', connections)).toBe(true);
    expect(canConnect('office', 'parking', connections)).toBe(false);
  });
});
