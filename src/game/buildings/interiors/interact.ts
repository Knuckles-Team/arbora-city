// Allow interaction with interior objects (doors, lockers, computers)
// GAME-BUILDINGS-INTERIORS-R004

import { type InteractiveObject, type Room } from '../types';

export interface InteractionResult {
  success: boolean;
  objectId: string;
  action: string;
  result?: string;
}

/**
 * Interact with interior objects.
 * The game allows interaction with interior objects (doors, lockers, computers).
 */
export function interactWithObject(
  room: Room,
  objectId: string,
  action: string,
  playerId: string,
): InteractionResult {
  const obj = room.interactiveObjects.find((o) => o.id === objectId);

  if (!obj) {
    return { success: false, objectId, action };
  }

  // Check if object is interactable
  if (!obj.interactable) {
    return { success: false, objectId, action };
  }

  // Check if object is locked
  if (obj.locked && !obj.playerCanInteract(playerId)) {
    return { success: false, objectId, action, result: 'locked' };
  }

  // Execute interaction
  switch (action) {
    case 'inspect':
      return { success: true, objectId, action, result: obj.description };
    case 'use':
      return { success: true, objectId, action, result: 'used' };
    case 'open':
      return { success: true, objectId, action, result: 'opened' };
    case 'close':
      return { success: true, objectId, action, result: 'closed' };
    case 'take':
      return { success: true, objectId, action, result: 'taken' };
    default:
      return { success: true, objectId, action, result: 'interacted' };
  }
}

/**
 * Get all interactable objects in a room.
 */
export function getInteractableObjects(room: Room): InteractiveObject[] {
  return room.interactiveObjects.filter((o) => o.interactable);
}
