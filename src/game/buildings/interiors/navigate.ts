// Move the player between interior rooms
// GAME-BUILDINGS-INTERIORS-R002

import { type Room, type Vector3 } from '../types';

export interface NavigationResult {
  success: boolean;
  fromRoom: string;
  toRoom: string;
  doorId: string;
  position: Vector3;
}

/**
 * Navigate interior rooms.
 * The game moves the player between interior rooms.
 */
export function navigateBetweenRooms(
  rooms: Room[],
  fromRoomId: string,
  doorId: string,
  _options?: NavigateOptions,
): NavigationResult {
  const fromRoom = rooms.find((r) => r.id === fromRoomId);

  if (!fromRoom) {
    return { success: false, fromRoom: fromRoomId, toRoom: '', doorId, position: { x: 0, y: 0, z: 0 } };
  }

  // Use the room's connectedRooms list to find the destination
  if (fromRoom.connectedRooms.length > 0) {
    const toRoomId = fromRoom.connectedRooms[0];
    const toRoom = rooms.find((r) => r.id === toRoomId);
    if (toRoom) {
      return {
        success: true,
        fromRoom: fromRoomId,
        toRoom: toRoom.id,
        doorId,
        position: getRoomCenter(toRoom),
      };
    }
  }

  // Try to find by door position proximity
  const door = fromRoom.doors.find((d) => d.id === doorId);
  if (door && door.roomId) {
    const toRoom = rooms.find((r) => r.id === door.roomId);
    if (toRoom) {
      return {
        success: true,
        fromRoom: fromRoomId,
        toRoom: toRoom.id,
        doorId,
        position: getRoomCenter(toRoom),
      };
    }
  }

  return { success: false, fromRoom: fromRoomId, toRoom: '', doorId, position: { x: 0, y: 0, z: 0 } };
}

function getRoomCenter(room: Room): Vector3 {
  return {
    x: room.position.x + room.position.width / 2,
    y: 0,
    z: room.position.depth / 2,
  };
}

export interface NavigateOptions {
  instant?: boolean;
}
