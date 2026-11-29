// GAME-RENDERING-LOD-R003 — LOD distance settings
// Set the distance thresholds for LOD switching.

/** Distance thresholds for LOD transitions. */
export interface LODDistances {
  /** Distance at which LOD 0 (highest detail) is used. */
  lod0: number;
  /** Distance at which LOD 1 begins. */
  lod1: number;
  /** Distance at which LOD 2 begins. */
  lod2: number;
  /** Distance at which LOD 3 (lowest) begins. */
  lod3: number;
}

/** Default LOD distance thresholds. */
const DEFAULT_DISTANCES: LODDistances = {
  lod0: 0,
  lod1: 20,
  lod2: 50,
  lod3: 100,
};

/** Distance thresholds keyed by object ID. */
const _distances: Map<string, LODDistances> = new Map();

/**
 * Set LOD distance thresholds for an object.
 * @param objectId - Object identifier.
 * @param lod1 - Distance for LOD 1 transition.
 * @param lod2 - Distance for LOD 2 transition.
 * @param lod3 - Distance for LOD 3 transition.
 */
export function setLODDistances(
  objectId: string,
  lod1: number,
  lod2: number,
  lod3: number,
): void {
  _distances.set(objectId, {
    lod0: 0,
    lod1: clamp(lod1, 1, 500),
    lod2: clamp(lod2, lod1, 500),
    lod3: clamp(lod3, lod2, 500),
  });
}

/** Get the LOD distances for an object. */
export function getLODDistances(objectId: string): number[] {
  const distances = _distances.get(objectId) ?? DEFAULT_DISTANCES;
  return [distances.lod1, distances.lod2, distances.lod3];
}

/**
 * Get full LOD distances config for an object.
 * @param objectId - Object identifier.
 * @returns LODDistances config or default.
 */
export function getFullLODDistances(objectId: string): LODDistances {
  return _distances.get(objectId) ?? { ...DEFAULT_DISTANCES };
}

/**
 * Set all distance thresholds at once.
 * @param objectId - Object identifier.
 * @param config - Full LODDistances config.
 */
export function setFullLODDistances(objectId: string, config: LODDistances): void {
  _distances.set(objectId, {
    lod0: Math.max(0, config.lod0),
    lod1: clamp(config.lod1, config.lod0 + 1, 500),
    lod2: clamp(config.lod2, config.lod1, 500),
    lod3: clamp(config.lod3, config.lod2, 500),
  });
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
