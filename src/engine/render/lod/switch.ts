// CITY-RENDER-R008.2 — LOD switching
// Switch LOD based on object distance from camera, with a hysteresis margin.

import { getLODDefinition } from './define.js';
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

/** The 10 percent margin a change back (to a finer level) must clear. */
export const HYSTERESIS_MARGIN = 0.1;

/**
 * The last level each object was set to, so a change back to a finer level can
 * be gated on the boundary the object crossed. Never consulted to decide the
 * level itself — the level is always read from the camera distance.
 */
const lastLevelByObject = new Map<string, number>();

/**
 * Determine the level for an object at a given distance: the first whose
 * distance is not exceeded by the camera distance. Pure — the previous level
 * is never read.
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
 * Switch an object to a new LOD level if the distance changes — with a
 * hysteresis margin on the way back.
 *
 * The level is always read from the camera distance of the frame, never from
 * the previous level alone. A switch to a coarser level happens as soon as the
 * distance crosses the boundary. A switch back to a finer level (an object
 * which was parked at the boundary does not flicker) needs the distance to
 * clear the boundary by the hysteresis margin: 10 percent below the boundary
 * above the finer band. An object inside the margin stays on the coarse level.
 * @param objectId - Object identifier.
 * @param distance - Current object distance.
 * @returns The new LOD state.
 */
export function switchLOD(objectId: string, distance: number): LODState {
  const raw = selectLODLevel(objectId, distance);
  const prev = lastLevelByObject.get(objectId);

  let level = raw;
  if (prev !== undefined && raw < prev) {
    const boundary = getLODDistances(objectId)[raw];
    if (boundary !== undefined && distance > boundary * (1 - HYSTERESIS_MARGIN)) {
      level = prev;
    }
  }

  lastLevelByObject.set(objectId, level);
  return {
    objectId,
    activeLevel: level,
    distance,
  };
}

/**
 * Check if LOD switch is needed for an object. Applies the same hysteresis
 * gate switchLOD applies, so the two agree.
 * @param currentLevel - Current active LOD index.
 * @param distance - Current object distance.
 * @param objectId - Object identifier.
 * @returns True if a switch is recommended.
 */
export function needsLODSwitch(currentLevel: number, distance: number, objectId: string): boolean {
  const def = getLODDefinition(objectId);
  if (!def) return false;

  const raw = selectLODLevel(objectId, distance);
  if (raw === currentLevel) return false;

  // A change back (to a finer level) needs the margin below the boundary.
  if (raw < currentLevel) {
    const boundary = getLODDistances(objectId)[raw];
    if (boundary !== undefined && distance > boundary * (1 - HYSTERESIS_MARGIN)) return false;
  }

  return true;
}

/**
 * Switch multiple objects in batch.
 * @param objects - Array of {objectId, distance} pairs.
 * @returns Array of LODState results.
 */
export function switchLODBatch(objects: { objectId: string; distance: number }[]): LODState[] {
  return objects.map(o => switchLOD(o.objectId, o.distance));
}

/** Clear the per-object hysteresis memory (tests only). */
export function resetLODState(): void {
  lastLevelByObject.clear();
}
