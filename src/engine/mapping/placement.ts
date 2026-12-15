/**
 * @file placement.ts
 * @description The city-facing placement entry (CITY-MAPPING-R005.3): entity
 * text embeds to a deterministic 2D point and snaps to lots, so every lot holds
 * exactly one entity and the total squared displacement is minimised. Growing
 * the entity set by one entity and re-placing keeps the placed city within the
 * add-one stability budget (CITY-MAPPING-R005.4).
 */
// spec: CITY-MAPPING-R005.3, CITY-MAPPING-R005.4
import { embedEntity } from './embed'
import { snapPoints } from './snap'

/** A placed entity: text to embed, or an explicit embedding pair used as-is. */
export interface PlacementEntity {
  text?: string
  embedding?: readonly number[]
}

/** The lot grid: a `cols`×`rows` lattice of lots with an optional row-major mask of usable lots. */
export interface LotGrid {
  cols: number
  rows: number
  mask?: readonly boolean[]
}

/** One placement: `lotOf[i]` is the lattice index `row · cols + col` of entity `i`'s lot, `cost` the total squared displacement in grid units. */
export interface PlacementResult {
  lotOf: Int32Array
  cost: number
}

/**
 * Place every entity on one lot of `grid`: the entities embed (R005.1), snap
 * onto the usable lots (R005.2) and come back as one lattice index per entity
 * with the total squared displacement. Surplus lots stay empty; more entities
 * than usable lots refuse LOT_OVERFLOW; zero entities give an empty assignment.
 */
// spec: CITY-MAPPING-R005
export function placeEntities(entities: readonly PlacementEntity[], grid: LotGrid, opts: { seed?: number; window?: number } = {}): PlacementResult {
  const points = new Float64Array(entities.length * 2)
  for (let i = 0; i < entities.length; i++) {
    const [x, y] = embedEntity(entities[i])
    points[i * 2] = x
    points[i * 2 + 1] = y
  }
  const snapped = snapPoints(points, grid, opts)
  return { lotOf: snapped.lotOf, cost: snapped.cost }
}
