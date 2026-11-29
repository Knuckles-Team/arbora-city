// Determine if a player can see another player from an interior room
// GAME-BUILDINGS-INTERIORS-R008

import { type Room, type Vector3 } from '../types';

export interface VisibilityResult {
  visible: boolean;
  distance: number;
  lineOfSight: boolean;
}

/**
// Detect interior visibility.
 * The game determines if a player can see another player from an interior room.
 */
export function detectInteriorVisibility(
  fromRoom: Room,
  fromPosition: Vector3,
  toPosition: Vector3,
  allRooms: Room[],
  options?: VisibilityOptions,
): VisibilityResult {
  const { maxVisibilityRange = 15 } = options ?? {};

  const dx = toPosition.x - fromPosition.x;
  const dy = toPosition.y - fromPosition.y;
  const dz = toPosition.z - fromPosition.z;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

  // Check if both positions are in the same room or connected rooms
  const sameRoom = fromRoom.id === findRoomForPosition(allRooms, toPosition);
  const connectedRoom = fromRoom.connectedRooms.includes(findRoomForPosition(allRooms, toPosition));

  if (sameRoom && distance <= maxVisibilityRange) {
    return { visible: true, distance, lineOfSight: true };
  }

  if (connectedRoom && distance <= maxVisibilityRange * 2) {
    return { visible: true, distance, lineOfSight: true };
  }

  if (distance <= maxVisibilityRange) {
    return { visible: true, distance, lineOfSight: false };
  }

  return { visible: false, distance, lineOfSight: false };
}

function findRoomForPosition(
  rooms: Room[],
  position: Vector3,
): string {
  for (const room of rooms) {
    if (isWithinRoom(room, position)) {
      return room.id;
    }
  }
  return '';
}

function isWithinRoom(room: Room, position: Vector3): boolean {
  const minX = room.position.x;
  const maxX = minX + room.position.width;
  const minZ = room.position.z;
  const maxZ = minZ + room.position.depth;

  return (
    position.x >= minX &&
    position.x <= maxX &&
    position.z >= minZ &&
    position.z <= maxZ
  );
}

export interface VisibilityOptions {
  maxVisibilityRange?: number;
  ignoreDoors?: boolean;
}
