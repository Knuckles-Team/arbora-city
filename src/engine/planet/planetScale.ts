/**
 * @file planetScale.ts
 * @description CITY-PLANET-R020.1: the level count follows the radius and the leaf cell. The leaf cell is a world
 * constant of 0.01 m and a brick holds 16 cells on each edge, so the root cell of a brick tree is 16 x leaf. With R
 * the radius to the highest permitted ground — the mean radius plus 20 km — the count is
 * ceil(log2(2R / (16 x leaf))) + 1 and the root edge is 16 x leaf x 2^(levels - 1), so every level has an exact
 * cell size. A leaf outside 0.004 m to 0.05 m or a count above 40 refuses PLANET_SCALE_UNSUPPORTED. The recipe
 * stores the leaf, so a save never changes its tree: the leaf enters here as a parameter, never as a guess.
 */
// spec: CITY-PLANET-R020.1

/** The world constant leaf cell of a brick: 0.01 m. */
export const LEAF_CELL_M = 0.01
/** The highest permitted ground above the mean radius: 20 km. */
export const MAX_GROUND_M = 20_000
/** The cells of one brick edge. */
export const CELLS_PER_EDGE = 16

/** The smallest leaf the scale accepts: 4 mm. */
const MIN_LEAF_M = 0.004
/** The largest leaf the scale accepts: 5 cm. */
const MAX_LEAF_M = 0.05
/** The largest level count the scale accepts. */
const MAX_LEVELS = 40

/** The computed scale of one body: the `PlanetScale` of the data model. */
export interface PlanetScale {
  levels: number
  rootEdgeM: number
  leafM: number
}

/**
 * The brick-tree scale of one body: the level count over the radius to the highest permitted ground, the exact
 * root edge and the leaf the recipe stored. A leaf outside 0.004 m to 0.05 m, a radius that is not a positive
 * finite metre count, or a tree above 40 levels refuses PLANET_SCALE_UNSUPPORTED.
 */
export function planetScale(radiusM: number, leafM: number): PlanetScale {
  if (!(leafM >= MIN_LEAF_M && leafM <= MAX_LEAF_M)) throw new Error('PLANET_SCALE_UNSUPPORTED')
  if (!(Number.isFinite(radiusM) && radiusM > 0)) throw new Error('PLANET_SCALE_UNSUPPORTED')
  const r = radiusM + MAX_GROUND_M
  const levels = Math.ceil(Math.log2((2 * r) / (CELLS_PER_EDGE * leafM))) + 1
  if (levels > MAX_LEVELS) throw new Error('PLANET_SCALE_UNSUPPORTED')
  const rootEdgeM = CELLS_PER_EDGE * leafM * 2 ** (levels - 1)
  return { levels, rootEdgeM, leafM }
}