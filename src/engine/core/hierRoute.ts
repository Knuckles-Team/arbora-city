/**
 * @file hierRoute.ts
 * @description Hierarchical routing across walking and transit, refined by Detour (CITY-TRAFFIC-R008.2).
 *
 * The top level is our graph of chunk portals, transit stops, ferry piers and airport gates, with
 * precomputed walking costs between the nodes of each chunk. A route searches it with A* over
 * (node, line) states, so a transfer costs 120 s and a wait costs half the headway. Each walking leg
 * inside loaded chunks is then refined by `findPath` of the Detour adapter. A leg through a chunk
 * that is not loaded yet keeps the node-to-node polyline until the chunk loads. A chunk whose tile
 * failed has no edges, so routes into it refuse `NO_ROUTE` (CITY-TRAFFIC-R008.8).
 */
import { hypot3 } from '../nav/hypot'
import { findPath, pathLength } from '../nav/recast/query'
import type { NavWorld } from '../nav/recast/navWorld'
import {
  chunkIdOf,
  tileOf,
  WALK_SPEED,
  type ChunkId,
  type NavNoRoute,
  type NavPath,
  type NavPolyId,
  type NavUnavailable,
  type NavVec3,
} from '../nav/types'
import { mulberry32 } from './prng'

/** How a leg moves. */
export type HierMode = 'walk' | 'ferry' | 'bus' | 'train' | 'flight'

/** A vehicle mode: every mode but walking. */
export type TransitMode = Exclude<HierMode, 'walk'>

/** Seconds a transfer between two lines costs. */
export const TRANSFER_S = 120

/** The ferry speed in metres per second. */
export const FERRY_SPEED = 5

/** Ferry headways are seeded between 6 and 12 minutes. */
export const FERRY_HEADWAY_MIN_S = 360
export const FERRY_HEADWAY_MAX_S = 720

/** One node of the top-level graph. */
export interface HierNodeInput {
  readonly id: number
  readonly kind: 'portal' | 'stop' | 'pier' | 'gate'
  readonly pos: NavVec3
  /** The chunks the node belongs to; a portal belongs to two. Defaults to the chunk of `pos`. */
  readonly chunks?: readonly ChunkId[]
}

/** One directed or paired vehicle link between two nodes. */
export interface TransitLink {
  readonly from: number
  readonly to: number
  readonly mode: TransitMode
  readonly line: string
  readonly travelS: number
  readonly headwayS: number
  readonly scenery?: boolean
}

/** A pair of `shore.pier` sockets of the layout that a ferry links. */
export interface FerryPair {
  readonly a: number
  readonly b: number
}

/** The layout a router is built from. */
export interface HierLayout {
  readonly nodes: readonly HierNodeInput[]
  readonly links?: readonly TransitLink[]
  readonly ferries?: readonly FerryPair[]
  /** The seed of the ferry headways. */
  readonly seed?: number
}

/** The polygons a cost hook marks `avoid` for one query, and their cost. */
export interface CostHookResult {
  readonly polys: readonly NavPolyId[]
  readonly cost: number
}

/** What a cost hook can ask the world. */
export interface NavProbe {
  polysNear(point: NavVec3, radius: number): NavPolyId[]
}

/** A per-citizen cost hook (`CITY-NPC-R006.3`). */
export type CostHook = (probe: NavProbe) => CostHookResult

/** One leg of a route. */
export interface HierLeg {
  readonly mode: HierMode
  readonly fromNode: number
  readonly toNode: number
  readonly from: NavVec3
  readonly to: NavVec3
  /** Walking legs: the refined points. Others: the straight line. */
  readonly points: NavPath
  readonly seconds: number
  readonly waitS: number
  readonly transferS: number
  readonly travelS: number
  readonly line?: string
  readonly scenery?: boolean
  /** True when the points come from Detour, false for an unloaded chunk's node-to-node polyline. */
  readonly refined: boolean
}

/** A route: legs from start to goal. */
export interface HierRoute {
  readonly legs: readonly HierLeg[]
  readonly seconds: number
}

/** The router. */
export interface HierRouter {
  /** `from`, `to` and the modes the traveller may use; `costHook` prices polygons for this query only. */
  find(from: NavVec3, to: NavVec3, modes: readonly HierMode[], costHook?: CostHook): HierRoute | NavNoRoute | NavUnavailable
  /** Recompute the walking costs of one chunk and its four neighbours (after its tile changed). */
  rebuildChunk(chunkId: ChunkId): void
  /** The top-level node count, for tests. */
  readonly nodeCount: number
}

interface Edge {
  readonly to: number
  readonly seconds: number
  readonly mode: HierMode
  readonly line?: string
  readonly waitS: number
  readonly transferS?: number
  readonly travelS: number
  readonly scenery?: boolean
  readonly refined: boolean
}

const dist = (a: NavVec3, b: NavVec3): number => hypot3(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/** The portal between two neighbouring chunks: the midpoint of their shared border. */
export function portalBetween(id: number, a: readonly [number, number], b: readonly [number, number], y = 0, size = 256): HierNodeInput {
  const [ax, az] = a
  const [bx, bz] = b
  if (Math.abs(ax - bx) + Math.abs(az - bz) !== 1) throw new Error('portal chunks must be neighbours')
  const pos: NavVec3 =
    ax !== bx
      ? [Math.max(ax, bx) * size, y, az * size + size / 2]
      : [ax * size + size / 2, y, Math.max(az, bz) * size]
  return { id, kind: 'portal', pos, chunks: [chunkIdOf(ax, az), chunkIdOf(bx, bz)] }
}

/** A small binary heap keyed by priority, for A*. */
class Heap<T> {
  private readonly items: Array<{ p: number; seq: number; v: T }> = []
  private seq = 0
  get size(): number {
    return this.items.length
  }
  push(p: number, v: T): void {
    const item = { p, seq: this.seq++, v }
    this.items.push(item)
    let i = this.items.length - 1
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (this.less(parent, i)) break
      ;[this.items[parent], this.items[i]] = [this.items[i], this.items[parent]]
      i = parent
    }
  }
  pop(): T | undefined {
    const top = this.items[0]
    const last = this.items.pop()
    if (!top || !last) return top?.v
    if (this.items.length > 0) {
      this.items[0] = last
      let i = 0
      for (;;) {
        const l = i * 2 + 1
        const r = l + 1
        let m = i
        if (l < this.items.length && this.less(l, m)) m = l
        if (r < this.items.length && this.less(r, m)) m = r
        if (m === i) break
        ;[this.items[m], this.items[i]] = [this.items[i], this.items[m]]
        i = m
      }
    }
    return top.v
  }
  private less(a: number, b: number): boolean {
    const x = this.items[a]
    const y = this.items[b]
    return x.p < y.p || (x.p === y.p && x.seq < y.seq)
  }
}

/**
 * Build a router over a nav world and a layout. Precomputes the walking costs of every loaded chunk.
 * @spec CITY-TRAFFIC-R008.2
 */
// spec: CITY-TRAFFIC-R008.2
export function createHierRouter(world: NavWorld, layout: HierLayout): HierRouter {
  const nodes = new Map<number, HierNodeInput & { chunks: readonly ChunkId[] }>()
  for (const node of [...layout.nodes].sort((a, b) => a.id - b.id)) {
    const [tx, tz] = tileOf(node.pos[0], node.pos[2], world.config)
    nodes.set(node.id, { ...node, chunks: node.chunks ?? [chunkIdOf(tx, tz)] })
  }
  const byChunk = new Map<ChunkId, number[]>()
  for (const node of nodes.values()) for (const c of node.chunks) (byChunk.get(c) ?? byChunk.set(c, []).get(c)!).push(node.id)

  // Walking edges per chunk: key `${u}:${v}` with u < v.
  const walk = new Map<ChunkId, Map<string, { seconds: number; refined: boolean }>>()
  const transit = new Map<number, Edge[]>()
  const addTransit = (link: TransitLink, from: number, to: number): void => {
    const a = nodes.get(from)
    const b = nodes.get(to)
    if (!a || !b) throw new Error(`transit link names an unknown node: ${from} -> ${to}`)
    const list = transit.get(from) ?? transit.set(from, []).get(from)!
    list.push({ to, seconds: link.headwayS / 2 + link.travelS, mode: link.mode, line: link.line, waitS: link.headwayS / 2, travelS: link.travelS, scenery: link.scenery, refined: false })
  }
  for (const link of layout.links ?? []) {
    addTransit(link, link.from, link.to)
    addTransit(link, link.to, link.from)
  }
  const rng = mulberry32(layout.seed ?? 1)
  for (const pair of [...(layout.ferries ?? [])].sort((x, y) => x.a - y.a || x.b - y.b)) {
    const a = nodes.get(pair.a)
    const b = nodes.get(pair.b)
    if (!a || !b) throw new Error(`ferry names an unknown pier: ${pair.a} -> ${pair.b}`)
    const headwayS = FERRY_HEADWAY_MIN_S + Math.floor(rng() * (FERRY_HEADWAY_MAX_S - FERRY_HEADWAY_MIN_S + 1))
    const link: TransitLink = { from: pair.a, to: pair.b, mode: 'ferry', line: `ferry:${pair.a}-${pair.b}`, travelS: dist(a.pos, b.pos) / FERRY_SPEED, headwayS, scenery: true }
    addTransit(link, pair.a, pair.b)
    addTransit(link, pair.b, pair.a)
  }

  const probe: NavProbe = { polysNear: (point, radius) => world.polysNear(point, radius) }

  /** The walking seconds between two points inside chunks, or null when walking is impossible. */
  const walkCost = (a: NavVec3, b: NavVec3, chunks: readonly ChunkId[]): { seconds: number; refined: boolean } | null => {
    const states = chunks.map((c) => world.chunkState(c))
    if (states.includes('failed')) return null
    if (states.every((s) => s === 'tiled')) {
      const path = findPath(world, a, b)
      return path ? { seconds: pathLength(path) / WALK_SPEED, refined: true } : null
    }
    // A chunk that is not loaded yet: the straight node-to-node polyline stands in.
    return { seconds: dist(a, b) / WALK_SPEED, refined: false }
  }

  const rebuildOne = (chunkId: ChunkId): void => {
    const ids = byChunk.get(chunkId) ?? []
    const edges = new Map<string, { seconds: number; refined: boolean }>()
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const u = nodes.get(Math.min(ids[i], ids[j]))!
        const v = nodes.get(Math.max(ids[i], ids[j]))!
        const common = u.chunks.filter((c) => v.chunks.includes(c))
        const cost = walkCost(u.pos, v.pos, common)
        if (cost) edges.set(`${u.id}:${v.id}`, cost)
      }
    }
    walk.set(chunkId, edges)
  }

  const rebuildChunk = (chunkId: ChunkId): void => {
    const [tx, tz] = chunkId.split('_').map(Number)
    for (const id of [chunkId, chunkIdOf(tx + 1, tz), chunkIdOf(tx - 1, tz), chunkIdOf(tx, tz + 1), chunkIdOf(tx, tz - 1)]) {
      if (byChunk.has(id)) rebuildOne(id)
    }
  }
  for (const chunkId of [...byChunk.keys()].sort()) rebuildOne(chunkId)

  const walkNeighbours = (id: number): Edge[] => {
    const out: Edge[] = []
    const node = nodes.get(id)!
    for (const c of node.chunks) {
      for (const [key, cost] of walk.get(c) ?? []) {
        const [u, v] = key.split(':').map(Number)
        if (u !== id && v !== id) continue
        out.push({ to: u === id ? v : u, seconds: cost.seconds, mode: 'walk', waitS: 0, travelS: cost.seconds, refined: cost.refined })
      }
    }
    return out.sort((a, b) => a.to - b.to || a.seconds - b.seconds)
  }

  const vmax = (() => {
    let best = WALK_SPEED
    for (const [fromId, edges] of transit) {
      for (const e of edges) if (e.travelS > 0) best = Math.max(best, dist(nodes.get(fromId)!.pos, nodes.get(e.to)!.pos) / e.travelS)
    }
    return best
  })()

  const find: HierRouter['find'] = (from, to, modes, costHook) => {
    const allowed = new Set<HierMode>(modes)
    const START = -1
    const GOAL = -2
    const fromChunk = chunkIdOf(...tileOf(from[0], from[2], world.config))
    const toChunk = chunkIdOf(...tileOf(to[0], to[2], world.config))
    const point = (id: number): NavVec3 => (id === START ? from : id === GOAL ? to : nodes.get(id)!.pos)

    // Edges from the temporary start node, to the temporary goal node.
    const startEdges: Edge[] = []
    const goalFrom = new Map<number, Edge>()
    if (allowed.has('walk')) {
      const direct = fromChunk === toChunk ? walkCost(from, to, [fromChunk]) : null
      if (direct) startEdges.push({ to: GOAL, seconds: direct.seconds, mode: 'walk', waitS: 0, travelS: direct.seconds, refined: direct.refined })
      for (const id of byChunk.get(fromChunk) ?? []) {
        const c = walkCost(from, nodes.get(id)!.pos, [fromChunk])
        if (c) startEdges.push({ to: id, seconds: c.seconds, mode: 'walk', waitS: 0, travelS: c.seconds, refined: c.refined })
      }
      for (const id of byChunk.get(toChunk) ?? []) {
        const c = walkCost(nodes.get(id)!.pos, to, [toChunk])
        if (c) goalFrom.set(id, { to: GOAL, seconds: c.seconds, mode: 'walk', waitS: 0, travelS: c.seconds, refined: c.refined })
      }
    }
    // Chunks that failed make their endpoints unreachable.
    if (world.chunkState(fromChunk) === 'failed' || world.chunkState(toChunk) === 'failed') return { code: 'NO_ROUTE' }

    const neighbours = (id: number): Edge[] => {
      if (id === START) return startEdges
      const out = [...walkNeighbours(id).filter(() => allowed.has('walk'))]
      for (const e of transit.get(id) ?? []) if (allowed.has(e.mode)) out.push(e)
      const g = goalFrom.get(id)
      if (g) out.push(g)
      return out
    }

    type State = { node: number; line: string | null; rode: boolean }
    const key = (s: State): string => `${s.node}|${s.line ?? ''}|${s.rode ? 1 : 0}`
    const best = new Map<string, number>([[key({ node: START, line: null, rode: false }), 0]])
    const prev = new Map<string, { from: string; edge: Edge; fromNode: number }>()
    const open = new Heap<{ state: State; g: number }>()
    const h = (id: number): number => dist(point(id), to) / vmax
    open.push(h(START), { state: { node: START, line: null, rode: false }, g: 0 })
    let goalKey: string | null = null
    while (open.size > 0) {
      const { state, g } = open.pop()!
      const sk = key(state)
      if (g > (best.get(sk) ?? Infinity)) continue
      if (state.node === GOAL) {
        goalKey = sk
        break
      }
      for (const e of neighbours(state.node)) {
        let seconds = e.seconds
        let line: string | null = null
        let transferS = 0
        let waitS = e.waitS
        if (e.mode !== 'walk') {
          line = e.line ?? null
          if (state.line === line) {
            seconds = e.travelS
            waitS = 0
          } else if (state.rode) {
            // Boarding after an earlier ride is a transfer, even with a walk in between.
            transferS = TRANSFER_S
            seconds += TRANSFER_S
          }
        }
        const next: State = { node: e.to, line, rode: state.rode || e.mode !== 'walk' }
        const nk = key(next)
        const ng = g + seconds
        if (ng < (best.get(nk) ?? Infinity) - 1e-9) {
          best.set(nk, ng)
          prev.set(nk, { from: sk, edge: { ...e, seconds, waitS, transferS }, fromNode: state.node })
          open.push(ng + h(e.to), { state: next, g: ng })
        }
      }
    }
    if (goalKey === null) return { code: 'NO_ROUTE' }

    const chain: Array<{ edge: Edge; fromNode: number }> = []
    for (let k = goalKey; prev.has(k); ) {
      const p = prev.get(k)!
      chain.push({ edge: p.edge, fromNode: p.fromNode })
      k = p.from
    }
    chain.reverse()

    // Refine the walking legs with Detour; the hook prices polygons for these queries only.
    const hook = costHook?.(probe)
    const legs: HierLeg[] = []
    for (const { edge, fromNode } of chain) {
      const a = point(fromNode)
      const b = point(edge.to)
      let points: NavPath = new Float32Array([...a, ...b])
      let refined = false
      if (edge.mode === 'walk') {
        const chunks = fromNode > 0 && edge.to > 0 ? commonChunks(fromNode, edge.to) : [fromNode === START ? fromChunk : toChunk]
        if (chunks.every((c) => world.chunkState(c) === 'tiled')) {
          const path = findPath(world, a, b, hook ? { avoid: hook.polys, avoidCost: hook.cost } : {})
          if (!path) return { code: 'NO_ROUTE' }
          points = path
          refined = true
        }
      }
      legs.push({
        mode: edge.mode,
        fromNode,
        toNode: edge.to,
        from: a,
        to: b,
        points,
        seconds: edge.seconds,
        waitS: edge.waitS,
        transferS: edge.transferS ?? 0,
        travelS: edge.travelS,
        line: edge.line,
        scenery: edge.scenery,
        refined,
      })
    }
    return { legs, seconds: legs.reduce((s, l) => s + l.seconds, 0) }
  }

  const commonChunks = (u: number, v: number): readonly ChunkId[] => {
    const a = nodes.get(u)!
    const b = nodes.get(v)!
    const common = a.chunks.filter((c) => b.chunks.includes(c))
    return common.length ? common : a.chunks
  }

  return { find, rebuildChunk, nodeCount: nodes.size }
}

let bound: HierRouter | null = null

/**
 * The one router the pedestrian planner uses. `hierRoute.find` is the public function of the row.
 * Bind the router after the nav world exists; before that, or after `recast` refused, it answers
 * `NAV_UNAVAILABLE` and nothing substitutes for it (CITY-ARCH-R020.5).
 */
export const hierRoute = {
  bind(router: HierRouter | null): void {
    bound = router
  },
  get router(): HierRouter | null {
    return bound
  },
  find(from: NavVec3, to: NavVec3, modes: readonly HierMode[], costHook?: CostHook): HierRoute | NavNoRoute | NavUnavailable {
    return bound ? bound.find(from, to, modes, costHook) : { code: 'NAV_UNAVAILABLE' }
  },
}
