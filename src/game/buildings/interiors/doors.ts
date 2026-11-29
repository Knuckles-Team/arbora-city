// Open and close doors between rooms and building entrances
// GAME-BUILDINGS-INTERIORS-R005

import { type DoorState, type Room } from '../types';
import { openDoor as doorsOpenDoor } from '../doors/open';
import { closeDoor as doorsCloseDoor } from '../doors/close';

export interface RoomDoorAction {
  room: Room;
  doorId: string;
  door: DoorState;
  action: 'open' | 'close';
  result: boolean;
}

/**
 * Open and close doors between rooms.
 * The game opens and closes doors between rooms and building entrances.
 */
export function openInteriorDoor(
  room: Room,
  doorId: string,
  playerId?: string,
): RoomDoorAction {
  const door = room.doors.find((d) => d.id === doorId);

  if (!door) {
    return { room, doorId, door: createDefaultDoor(doorId), action: 'open', result: false };
  }

  const opened = doorsOpenDoor(door, { playerId });
  return { room, doorId, door: opened, action: 'open', result: opened.isOpen };
}

/**
 * Close an interior door.
 */
export function closeInteriorDoor(
  room: Room,
  doorId: string,
): RoomDoorAction {
  const door = room.doors.find((d) => d.id === doorId);

  if (!door) {
    return { room, doorId, door: createDefaultDoor(doorId), action: 'close', result: false };
  }

  const closed = doorsCloseDoor(door, { trigger: 'player' });
  return { room, doorId, door: closed, action: 'close', result: !closed.isOpen };
}

function createDefaultDoor(doorId: string): DoorState {
  return {
    id: doorId,
    buildingId: '',
    position: { x: 0, y: 0, z: 0 },
    rotation: 0,
    isOpen: false,
    isLocked: false,
    locked: false,
    jammed: false,
    jammedAt: 0,
    health: 100,
    destroyed: false,
    canOpen: true,
    canClose: true,
    canLock: true,
    canUnlock: true,
    canJam: true,
    canUnjam: true,
    canDestroy: true,
    playerCanInteract: true,
  };
}
