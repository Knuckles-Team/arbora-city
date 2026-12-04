/**
 * @file query.ts
 * @description Detour path queries behind one function (CITY-TRAFFIC-R008.2). `findPath` calls
 * `NavMeshQuery.computePath` and returns the straight path as our `Float32Array` of points.
 */
import { hypot2, hypot3 } from '../hypot'
import type { QueryFilter } from 'recast-navigation'
import { NAV_AREA, type NavPath, type NavPolyId, type NavVec3 } from '../types'
import { makeFilter, worldInternals, type NavWorld } from './navWorld'

/** Options of one query. */
export interface FindPathOptions {
  /** Polygons the cost hook names: they get the `avoid` area for this query only. */
  readonly avoid?: readonly NavPolyId[]
  /** The `avoid` area cost for this query. */
  readonly avoidCost?: number
  /** The search box around each end point, in metres. */
  readonly halfExtent?: number
}

const filters = new WeakMap<NavWorld, QueryFilter>()

/** How close the last point must come to the goal for the path to count as reaching it. */
const GOAL_TOLERANCE_M = 0.75

/**
 * The straight path from `start` to `end` over the loaded tiles, or `null` when Detour finds none.
 * `avoid` polygons are marked for this query and restored after it.
 * @spec CITY-TRAFFIC-R008.2
 */
// spec: CITY-TRAFFIC-R008.2
export function findPath(world: NavWorld, start: NavVec3, end: NavVec3, options: FindPathOptions = {}): NavPath | null {
  const { navMesh, query } = worldInternals(world)
  let filter = filters.get(world)
  if (!filter) {
    filter = makeFilter(world.config)
    filters.set(world, filter)
  }
  const saved: Array<[number, number]> = []
  try {
    for (const poly of options.avoid ?? []) {
      const before = navMesh.getPolyArea(poly)
      if (before.status !== undefined && before.area !== NAV_AREA.avoid) {
        saved.push([poly, before.area])
        navMesh.setPolyArea(poly, NAV_AREA.avoid)
      }
    }
    filter.setAreaCost(NAV_AREA.avoid, options.avoidCost ?? 1)
    const h = options.halfExtent ?? 1.5
    const result = query.computePath({ x: start[0], y: start[1], z: start[2] }, { x: end[0], y: end[1], z: end[2] }, {
      filter,
      halfExtents: { x: h, y: 2, z: h },
      maxPathPolys: 512,
      maxStraightPathPoints: 512,
    })
    if (!result.success || result.path.length === 0) return null
    const last = result.path[result.path.length - 1]
    if (hypot2(last.x - end[0], last.z - end[2]) > GOAL_TOLERANCE_M) return null
    const out = new Float32Array(result.path.length * 3)
    result.path.forEach((p, i) => out.set([p.x, p.y, p.z], i * 3))
    return out
  } finally {
    // Restore in reverse order so a polygon named twice ends as it began.
    for (let i = saved.length - 1; i >= 0; i--) navMesh.setPolyArea(saved[i][0], saved[i][1])
  }
}

/** The length of a path in metres. */
export function pathLength(path: NavPath): number {
  let total = 0
  for (let i = 3; i < path.length; i += 3) total += hypot3(path[i] - path[i - 3], path[i + 1] - path[i - 2], path[i + 2] - path[i - 1])
  return total
}
