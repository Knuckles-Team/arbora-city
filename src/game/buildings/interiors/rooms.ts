// Generate interior rooms within a building structure
// GAME-BUILDINGS-INTERIORS-R001

import { type Room } from '../types';

export interface RoomLayout {
  buildingId: string;
  floor: number;
  floorSize: { width: number; depth: number };
  roomCount: number;
  minRoomSize: number;
  maxRoomSize: number;
}

export interface RoomTemplate {
  width: number;
  depth: number;
  height: number;
  type: string;
  hasDoor: boolean;
  hasWindow: boolean;
}

/**
 * Generate interior rooms within a building structure.
 * The game generates interior rooms within a building structure.
 */
export function generateRooms(
  buildingId: string,
  floor: number,
  layout: RoomLayout,
): Room[] {
  const rooms: Room[] = [];

  const roomsPerFloor = layout.floorSize.width / layout.minRoomSize;
  const roomCount = Math.min(layout.roomCount, Math.floor(roomsPerFloor));

  let x = 0;
  for (let i = 0; i < roomCount; i++) {
    const width =
      Math.random() * (layout.maxRoomSize - layout.minRoomSize) + layout.minRoomSize;
    const depth = layout.floorSize.depth * 0.8;

    const room: Room = {
      id: `${buildingId}-f${floor}-r${i}`,
      buildingId,
      floor,
      type: 'default',
      position: { x, z: 0, width, depth, height: 3 },
      doors: [],
      furniture: [],
      interactiveObjects: [],
      connectedRooms: [],
      isLit: true,
      ambientLight: 0.8,
      pointLights: [],
      spawnedNpcs: [],
    };

    rooms.push(room);
    x += width + 1; // 1 unit gap between rooms
  }

  return rooms;
}

/**
 * Get rooms for a specific building and floor.
 */
export function getRoomsForBuilding(
  allRooms: Room[],
  buildingId: string,
  floor: number,
): Room[] {
  return allRooms.filter(
    (r) => r.buildingId === buildingId && r.floor === floor,
  );
}

/**
 * Count rooms in a building.
 */
export function countRooms(allRooms: Room[], buildingId: string): number {
  return allRooms.filter((r) => r.buildingId === buildingId).length;
}
