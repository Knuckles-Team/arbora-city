// spec: CITY-RENDER-R008.1
// CITY-RENDER-R008.1 — LOD definition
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

// --- CITY-RENDER-R008.1: class-based levels and distances ------------------------

/** The mesh held by each of the four detail levels. */
export type LodMeshKind = 'full' | 'reduced' | 'simple' | 'billboard'

/** One level of a class: the index and the mesh it holds. */
export interface LodLevelDef {
  /** Level index, 0 = highest detail. */
  index: number
  /** Mesh kind, e.g. 'full', 'reduced', 'simple', 'billboard'. */
  mesh: string
}

/** The four levels of a class: full, reduced, simple and billboard. */
export const defaultLodLevels = (): LodLevelDef[] => [
  { index: 0, mesh: 'full' },
  { index: 1, mesh: 'reduced' },
  { index: 2, mesh: 'simple' },
  { index: 3, mesh: 'billboard' },
]

/** A class and its levels, keyed by class name. */
const classDefinitions = new Map<string, { name: string; levels: LodLevelDef[] }>()

/**
 * Register a class with its own four levels (a pack may add a class with no
 * code change). The levels must be exactly four entries with indices 0 to 3
 * and a mesh each; anything else is refused. Re-registering a class is
 * refused — the pack is additive.
 */
export function registerLodClass(name: string, levels: LodLevelDef[] = defaultLodLevels()): void {
  if (!name || !name.trim()) throw new Error('LOD_CLASS_BAD_NAME')
  if (classDefinitions.has(name)) throw new Error(`LOD_CLASS_DUPLICATE: ${name}`)
  const normalized = validateLodLevels(levels)
  classDefinitions.set(name, { name, levels: normalized })
}

/** The registered class definition, or null. */
export function getLodClass(name: string): { name: string; levels: LodLevelDef[] } | null {
  return classDefinitions.get(name) ?? null
}

/** The levels of a class — its own or the default four when unknown. */
export function lodLevels(name: string): LodLevelDef[] {
  const def = classDefinitions.get(name)
  return def ? [...def.levels] : defaultLodLevels()
}

/** Validate exactly four levels, indices 0 to 3, each with a mesh. */
function validateLodLevels(levels: LodLevelDef[]): LodLevelDef[] {
  if (!Array.isArray(levels) || levels.length !== 4) {
    throw new Error('LOD_CLASS_BAD_LEVELS: a class has exactly four levels')
  }
  const byIndex = new Map(levels.map((l) => [l.index, l]))
  if (byIndex.size !== 4) throw new Error('LOD_CLASS_BAD_LEVELS: level indices must be unique')
  const out: LodLevelDef[] = []
  for (let i = 0; i < 4; i++) {
    const level = byIndex.get(i)
    if (!level || typeof level.mesh !== 'string' || !level.mesh.trim()) {
      throw new Error(`LOD_CLASS_BAD_LEVELS: level ${i} needs a mesh`)
    }
    out.push({ index: i, mesh: level.mesh.trim() })
  }
  return out
}

/** Clear every registered class (tests only). */
export function resetLodClasses(): void {
  classDefinitions.clear()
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
