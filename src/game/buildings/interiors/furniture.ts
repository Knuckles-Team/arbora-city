// Place furniture objects in an interior room
// GAME-BUILDINGS-INTERIORS-R003

import { type Furniture, type Room } from '../types';

export interface FurniturePlacement {
  roomId: string;
  type: string;
  position: { x: number; z: number };
  rotation?: number;
  scale?: number;
}

/**
 * Place interior furniture.
 * The game places furniture objects in an interior room.
 */
export function placeFurniture(
  room: Room,
  placement: FurniturePlacement,
): Room {
  const furniture: Furniture = {
    id: `furn-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: placement.type,
    position: { x: placement.position.x, y: 0, z: placement.position.z },
    rotation: placement.rotation ?? 0,
    scale: placement.scale ?? 1,
    interactable: false,
    occupied: false,
  };

  return {
    ...room,
    furniture: [...room.furniture, furniture],
  };
}

/**
 * Remove furniture from a room.
 */
export function removeFurniture(room: Room, furnitureId: string): Room {
  return {
    ...room,
    furniture: room.furniture.filter((f) => f.id !== furnitureId),
  };
}

/**
 * Count furniture in a room.
 */
export function countFurniture(room: Room): number {
  return room.furniture.length;
}

/**
 * Get furniture by type.
 */
export function getFurnitureByType(
  room: Room,
  type: string,
): Furniture[] {
  return room.furniture.filter((f) => f.type === type);
}
