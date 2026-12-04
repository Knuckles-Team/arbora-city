/**
 * @file ids.ts
 * @description Identifiers of the state contracts (CITY-ARCH-R001). An
 * identifier is a pure function of the parent id, the child type and a
 * stable index, so it is stable across engines and replay: the same
 * (parent, type, index) triple yields one id in any number of calls.
 *
 * Commissioned entities, edits and scheduled events persist their ids; generated
 * state rebuilds from the recipe. Geometry, caches and particle state are
 * rebuildable and never carry ids.
 *
 * The recipe id used as a parent is derived from the recipe seed — the one
 * number the recipe is stored as (`recipe:<seed>`). The recipe version and save
 * schema version are separate numbers; no record here carries either, and the
 * save-schema rows (CITY-RUNTIME-R003.1, CITY-RUNTIME-R004.2) own the fixture for
 * each previously supported save version.
 */
// spec: CITY-ARCH-R001

/** The recipe id of a world recipe: the parent id every generated entity nests under. */
export function recipeId(seed: number): string {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new TypeError(`recipeId: seed must be an unsigned 32-bit integer, got ${seed}`)
  }
  return `recipe:${seed}`
}

/**
 * The one identifier of the state contracts (CITY-ARCH-R001). Pure: the same
 * parent, type and index give one id in 1000 calls. The index is a stable
 * ordinal — never an array position that changes when an earlier element is
 * dropped; an id whose index is dropped changes contract-visible identity.
 */
export function childId(parentId: string, childType: string, index: number): string {
  if (parentId.length === 0) throw new TypeError('childId: parentId must be a non-empty string')
  if (childType.length === 0) throw new TypeError('childId: childType must be a non-empty string')
  if (!Number.isInteger(index) || index < 0) {
    throw new TypeError(`childId: index must be a non-negative integer, got ${index}`)
  }
  return `${parentId}/${childType}/${index}`
}
