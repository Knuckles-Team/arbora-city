// GAME-RENDERING-LOD-R002 — LOD switching
// Switch LOD based on object distance from camera.

import { getLODDefinition, getLODLevel } from './define.js';
import { getLODDistances } from './distances.js';

/** Current LOD state for an object. */
export interface LODState {
  /** Object identifier. */
  objectId: string;
  /** Currently active LOD index. */
  activeLevel: number;
  /** Object distance from camera. */
  distance: number;
}

/**
 * Determine the optimal LOD level for an object at a given distance.
 * @param objectId - Object identifier.
 * @param distance - Object distance from camera.
 * @returns Optimal LOD index.
 */
export function selectLODLevel(objectId: string, distance: number): number {
  const def = getLODDefinition(objectId);
  if (!def) return 0;

  const distances = getLODDistances(objectId);
  if (distances.length === 0) return Math.min(def.levels.length - 1, 3);

  for (let i = 0; i < distances.length; i++) {
    if (distance < distances[i]) {
      return Math.min(i, def.levels.length - 1);
    }
  }

  return Math.min(def.levels.length - 1, 3);
}

/**
 * Switch an object to a new LOD level if the distance changes.
 * @param objectId - Object identifier.
 * @param distance - Current object distance.
 * @returns The new LOD state.
 */
export function switchLOD(objectId: string, distance: number): LODState {
  const newLevel = selectLODLevel(objectId, distance);

  return {
    objectId,
    activeLevel: newLevel,
    distance,
  };
}

/**
 * Check if LOD switch is needed for an object.
 * @param currentLevel - Current active LOD index.
 * @param distance - Current object distance.
 * @param objectId - Object identifier.
 * @returns True if a switch is recommended.
 */
export function needsLODSwitch(currentLevel: number, distance: number, objectId: string): boolean {
  const def = getLODDefinition(objectId);
  if (!def) return false;

  const newLevel = selectLODLevel(objectId, distance);
  return newLevel !== currentLevel;
}

/**
 * Switch multiple objects in batch.
 * @param objects - Array of {objectId, distance} pairs.
 * @returns Array of LODState results.
 */
export function switchLODBatch(objects: { objectId: string; distance: number }[]): LODState[] {
  return objects.map(o => switchLOD(o.objectId, o.distance));
}
