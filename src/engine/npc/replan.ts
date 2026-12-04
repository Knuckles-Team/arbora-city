/**
 * @file replan.ts
 * @description Active paths re-plan when the navmesh changes (CITY-NPC-R015). When a world edit
 * rebuilds the tile of a chunk, the simulation worker swaps the tile at a tick boundary
 * (`installTile`) and calls `onNavmeshChanged(chunkId)`. Every active path that crosses the chunk
 * re-plans in that call, through `hierRoute.find`. Crowd agents on the chunk keep their positions:
 * Detour moves each to the nearest polygon of the new tile within 1 m, and an agent farther away
 * leaves the crowd. A path that no longer exists returns `NO_ROUTE` and the walker follows
 * CITY-NPC-R014.
 */
import { boundCrowd } from '../core/crowd'
import { hierRoute, type CostHook, type HierMode, type HierRoute } from '../core/hierRoute'
import { chunkIdOf, tileOf, type ChunkId, type NavId, type NavNoRoute, type NavRect, type NavUnavailable, type NavVec3 } from '../nav/types'
import { NAV_CONFIG } from '../nav/types'

/** One walker with a route in force. */
export interface ActiveWalk {
  readonly id: NavId
  /** The walker's position now, read at re-plan time. */
  readonly position: () => NavVec3
  readonly to: NavVec3
  readonly modes: readonly HierMode[]
  readonly costHook?: CostHook
  route: HierRoute
  /** The chunks the route's points pass through. */
  chunks: ReadonlySet<ChunkId>
  /** `blocked` after a re-plan found no route: the walker then follows CITY-NPC-R014. */
  status: 'walking' | 'blocked'
}

/** The registry of active paths. */
export class WalkRegistry {
  private readonly walks = new Map<NavId, ActiveWalk>()
  /** Register a walker and plan its route. Returns the refusal when there is none. */
  start(id: NavId, position: () => NavVec3, to: NavVec3, modes: readonly HierMode[], costHook?: CostHook): ActiveWalk | NavNoRoute | NavUnavailable {
    const route = hierRoute.find(position(), to, modes, costHook)
    if ('code' in route) return route
    const walk: ActiveWalk = { id, position, to, modes, costHook, route, chunks: chunksOf(route), status: 'walking' }
    this.walks.set(id, walk)
    return walk
  }
  stop(id: NavId): boolean {
    return this.walks.delete(id)
  }
  get(id: NavId): ActiveWalk | undefined {
    return this.walks.get(id)
  }
  /** Walks in ascending id order. */
  all(): ActiveWalk[] {
    return [...this.walks.values()].sort((a, b) => a.id - b.id)
  }
}

/** The chunks a route's points pass through. */
export function chunksOf(route: HierRoute): Set<ChunkId> {
  const out = new Set<ChunkId>()
  for (const leg of route.legs) {
    for (let i = 0; i < leg.points.length; i += 3) out.add(chunkIdOf(...tileOf(leg.points[i], leg.points[i + 2])))
  }
  return out
}

/** The ground rectangle of a chunk. */
export function chunkRect(chunkId: ChunkId): NavRect {
  const [tx, tz] = chunkId.split('_').map(Number)
  const size = NAV_CONFIG.tile.tileSizeM
  return { minX: tx * size, minZ: tz * size, maxX: (tx + 1) * size, maxZ: (tz + 1) * size }
}

/** What one `onNavmeshChanged` call did. */
export interface ReplanResult {
  readonly chunkId: ChunkId
  /** Walkers whose path crossed the chunk and re-planned successfully. */
  readonly replanned: NavId[]
  /** Walkers with no way round: `NO_ROUTE`, they follow CITY-NPC-R014. */
  readonly noRoute: NavId[]
  /** Crowd agents Detour moved to the new tile. */
  readonly moved: NavId[]
  /** Crowd agents farther than 1 m from the new tile; they left the crowd. */
  readonly evicted: NavId[]
  /** Wall-clock milliseconds the call took (re-planning is bounded by 1 s). */
  readonly elapsedMs: number
}

let registry: WalkRegistry | null = null

/** Bind the registry the simulation worker re-plans (null unbinds). */
export function bindReplan(next: WalkRegistry | null): void {
  registry = next
}

/**
 * The tile of `chunkId` changed: refresh the router's walking costs, relocate the crowd agents on the
 * chunk, and re-plan every active path that crosses it.
 * @spec CITY-NPC-R015
 */
// spec: CITY-NPC-R015
export function onNavmeshChanged(chunkId: ChunkId, walks: WalkRegistry | null = registry): ReplanResult {
  const started = performance.now()
  hierRoute.router?.rebuildChunk(chunkId)
  const relocated = boundCrowd()?.relocateAgents(chunkRect(chunkId)) ?? { moved: [], evicted: [] }
  const replanned: NavId[] = []
  const noRoute: NavId[] = []
  for (const walk of walks?.all() ?? []) {
    if (!walk.chunks.has(chunkId)) continue
    const route = hierRoute.find(walk.position(), walk.to, walk.modes, walk.costHook)
    if ('code' in route) {
      walk.status = 'blocked'
      noRoute.push(walk.id)
      continue
    }
    walk.route = route
    walk.chunks = chunksOf(route)
    walk.status = 'walking'
    replanned.push(walk.id)
  }
  return { chunkId, replanned, noRoute, moved: relocated.moved, evicted: relocated.evicted, elapsedMs: performance.now() - started }
}
