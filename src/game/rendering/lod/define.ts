// GAME-RENDERING-LOD-R001 — LOD definition
// Define LOD levels for a rendered object.

/** A single LOD level with its complexity rating. */
export interface LODLevel {
  /** LOD index: 0 = highest detail, N = lowest. */
  index: number;
  /** Simplification ratio relative to LOD 0 (0-1). */
  complexity: number;
  /** Geometry detail description. */
  description: string;
}

/** LOD configuration for an object. */
export interface LODDefinition {
  /** Object identifier. */
  objectId: string;
  /** LOD levels from highest to lowest detail. */
  levels: LODLevel[];
}

/** Default LOD definitions by complexity. */
const DEFAULT_LOD_LEVELS: LODLevel[] = [
  { index: 0, complexity: 1.0, description: 'high' },
  { index: 1, complexity: 0.6, description: 'medium' },
  { index: 2, complexity: 0.3, description: 'low' },
  { index: 3, complexity: 0.1, description: 'very-low' },
];

/** LOD definitions keyed by object ID. */
const _definitions: Map<string, LODDefinition> = new Map();

/**
 * Register an LOD definition for an object.
 * @param objectId - Object identifier.
 * @param levels - LOD level definitions.
 */
export function defineLODLevels(objectId: string, levels: LODLevel[] = DEFAULT_LOD_LEVELS): void {
  _definitions.set(objectId, { objectId, levels });
}

/**
 * Define a standard LOD set for an object.
 * @param objectId - Object identifier.
 * @param count - Number of LOD levels (up to 4).
 */
export function defineStandardLOD(objectId: string, count: number = 4): void {
  const clamped = Math.min(Math.max(count, 1), 4);
  const levels: LODLevel[] = [];
  const step = 1 / (clamped - 1 || 1);
  for (let i = 0; i < clamped; i++) {
    levels.push({
      index: i,
      complexity: clamped === 1 ? 1 : 1 - i * step,
      description: `LOD${i}`,
    });
  }
  defineLODLevels(objectId, levels);
}

/**
 * Get the LOD definition for an object.
 * @param objectId - Object identifier.
 * @returns LODDefinition or null.
 */
export function getLODDefinition(objectId: string): LODDefinition | null {
  return _definitions.get(objectId) ?? null;
}

/**
 * Get all defined LOD objects.
 */
export function getAllLODDefinitions(): LODDefinition[] {
  return Array.from(_definitions.values());
}

/**
 * Get the LOD level at a given index.
 * @param objectId - Object identifier.
 * @param index - LOD index.
 * @returns LODLevel or null.
 */
export function getLODLevel(objectId: string, index: number): LODLevel | null {
  const def = _definitions.get(objectId);
  if (!def) return null;
  return def.levels.find(l => l.index === index) ?? null;
}
