/**
 * @file types.ts
 * @description The navigation seam (CITY-ARCH-R020.3). Every exported function
 * of `src/engine/nav/recast/` takes and returns only these types: plain
 * numbers, typed arrays and our own ids. No upstream type or handle appears
 * here, in `src/game/`, in `SimState` or in a save.
 */

/** Our id of one crowd agent or navmesh tile. Never an upstream handle. */
export type NavId = number

/** A position in metres: x, y, z. */
export type NavVec3 = readonly [number, number, number]

/** A walking path as flat x, y, z triples. */
export type NavPath = Float32Array
