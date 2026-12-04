/**
 * @file crowd.ts
 * @description `stepCrowd(agents, dt)`: crowds avoid each other through the Detour crowd
 * (CITY-TRAFFIC-R008.3). Agents are structure-of-arrays records. The first `crowdAgents` agents in
 * ascending id order simulate in the crowd; beyond the cap, citizens move along their paths without
 * avoidance. The cap is fixed per session and never adapted by timing (CITY-PERF-R014.3).
 */
import { hypot3 } from '../nav/hypot'
import { createNavCrowd, stepCrowd as updateCrowd, type NavCrowd } from '../nav/recast/crowd'
import type { NavWorld } from '../nav/recast/navWorld'
import { WALK_SPEED, type NavPath, type NavUnavailable } from '../nav/types'

/** The crowd tick: one update at 1/20 s per tick, after physics (CITY-ARCH-R020.4). */
export const CROWD_DT = 1 / 20

/** Walking pedestrians as structure-of-arrays records. */
export interface CrowdAgents {
  count: number
  readonly id: Uint32Array
  readonly px: Float32Array
  readonly py: Float32Array
  readonly pz: Float32Array
  readonly vx: Float32Array
  readonly vy: Float32Array
  readonly vz: Float32Array
  /** The target point of each agent; `hasTarget` says whether it is set. */
  readonly tx: Float32Array
  readonly ty: Float32Array
  readonly tz: Float32Array
  readonly hasTarget: Uint8Array
  /** The path an agent follows beyond the crowd cap, from the router. */
  readonly paths: Array<NavPath | null>
  readonly pathIndex: Uint32Array
}

/** Records with room for `capacity` agents. */
export function createCrowdAgents(capacity: number): CrowdAgents {
  return {
    count: 0,
    id: new Uint32Array(capacity),
    px: new Float32Array(capacity),
    py: new Float32Array(capacity),
    pz: new Float32Array(capacity),
    vx: new Float32Array(capacity),
    vy: new Float32Array(capacity),
    vz: new Float32Array(capacity),
    tx: new Float32Array(capacity),
    ty: new Float32Array(capacity),
    tz: new Float32Array(capacity),
    hasTarget: new Uint8Array(capacity),
    paths: new Array<NavPath | null>(capacity).fill(null),
    pathIndex: new Uint32Array(capacity),
  }
}

/** Append one agent record. Returns its row. */
export function addCrowdAgent(agents: CrowdAgents, id: number, x: number, y: number, z: number): number {
  const row = agents.count++
  agents.id[row] = id
  agents.px[row] = x
  agents.py[row] = y
  agents.pz[row] = z
  agents.vx[row] = agents.vy[row] = agents.vz[row] = 0
  agents.hasTarget[row] = 0
  agents.paths[row] = null
  agents.pathIndex[row] = 0
  return row
}

/** The row of an agent id, or -1. */
export function crowdRowOf(agents: CrowdAgents, id: number): number {
  for (let row = 0; row < agents.count; row++) if (agents.id[row] === id) return row
  return -1
}

/** Remove one agent record by moving the last row into its place. */
export function removeCrowdAgent(agents: CrowdAgents, row: number): void {
  const last = --agents.count
  if (row !== last) {
    agents.id[row] = agents.id[last]
    for (const f of [agents.px, agents.py, agents.pz, agents.vx, agents.vy, agents.vz, agents.tx, agents.ty, agents.tz]) f[row] = f[last]
    agents.hasTarget[row] = agents.hasTarget[last]
    agents.paths[row] = agents.paths[last]
    agents.pathIndex[row] = agents.pathIndex[last]
  }
  agents.paths[last] = null
}

/** Point an agent at a target (and optionally the path it follows beyond the cap). */
export function setCrowdTarget(agents: CrowdAgents, row: number, x: number, y: number, z: number, path: NavPath | null = null): void {
  agents.tx[row] = x
  agents.ty[row] = y
  agents.tz[row] = z
  agents.hasTarget[row] = 1
  agents.paths[row] = path
  agents.pathIndex[row] = 0
}

/** What one `stepCrowd` call did. */
export interface CrowdStep {
  /** Agents moved by the Detour crowd. */
  readonly avoided: number
  /** Agents beyond the cap, or off the mesh, moved along their paths. */
  readonly unavoided: number
}

interface Bound {
  readonly crowd: NavCrowd
  readonly cap: number
  /** Ids in the crowd, with the target last sent for each. */
  readonly inCrowd: Map<number, string>
  /** Ids currently in the Detour crowd. */
  readonly members: Set<number>
}
let bound: Bound | null = null

/**
 * Bind the crowd of a nav world with the session's `crowdAgents` cap. Pass `null` to unbind (the
 * crowd is then refused with `NAV_UNAVAILABLE`).
 */
export function bindCrowd(world: NavWorld | null, cap: number = world?.limits.crowdAgents ?? 0): void {
  bound?.crowd.dispose()
  bound = world ? { crowd: createNavCrowd(world, cap), cap, inCrowd: new Map(), members: new Set() } : null
}

/** The bound crowd, for the chunk-change relocation of CITY-NPC-R015. */
export const boundCrowd = (): NavCrowd | null => bound?.crowd ?? null

const advanceAlongPath = (a: CrowdAgents, row: number, dt: number): void => {
  let budget = WALK_SPEED * dt
  a.vx[row] = a.vy[row] = a.vz[row] = 0
  const path = a.paths[row]
  while (budget > 1e-6) {
    let gx: number
    let gy: number
    let gz: number
    if (path && a.pathIndex[row] * 3 < path.length) {
      const i = a.pathIndex[row] * 3
      gx = path[i]
      gy = path[i + 1]
      gz = path[i + 2]
    } else if (a.hasTarget[row]) {
      gx = a.tx[row]
      gy = a.ty[row]
      gz = a.tz[row]
    } else return
    const dx = gx - a.px[row]
    const dy = gy - a.py[row]
    const dz = gz - a.pz[row]
    const d = hypot3(dx, dy, dz)
    if (d <= budget) {
      a.px[row] = gx
      a.py[row] = gy
      a.pz[row] = gz
      budget -= d
      if (path && a.pathIndex[row] * 3 < path.length) a.pathIndex[row]++
      else return
    } else {
      const f = budget / d
      a.px[row] += dx * f
      a.py[row] += dy * f
      a.pz[row] += dz * f
      a.vx[row] = (dx / d) * WALK_SPEED
      a.vy[row] = (dy / d) * WALK_SPEED
      a.vz[row] = (dz / d) * WALK_SPEED
      return
    }
  }
}

const scratch = new Float32Array(6)

/**
 * Step every walking agent one tick. Agents join the crowd in ascending id order; the first `cap`
 * simulate with avoidance. Refuses `NAV_UNAVAILABLE` when no crowd is bound.
 * @spec CITY-TRAFFIC-R008.3
 */
// spec: CITY-TRAFFIC-R008.3
export function stepCrowd(agents: CrowdAgents, dt: number = CROWD_DT): CrowdStep | NavUnavailable {
  if (!bound) return { code: 'NAV_UNAVAILABLE' }
  const { crowd, cap, inCrowd, members } = bound
  const rows = Array.from({ length: agents.count }, (_, i) => i).sort((a, b) => agents.id[a] - agents.id[b])
  const wanted = new Set<number>()
  let avoided = 0
  let unavoided = 0
  const overflow: number[] = []
  // Ascending id order: add or retarget the first `cap` agents, send the rest along their paths.
  for (const row of rows) {
    const id = agents.id[row]
    if (wanted.size >= cap) {
      overflow.push(row)
      continue
    }
    if (!crowd.has(id) && !crowd.add(id, [agents.px[row], agents.py[row], agents.pz[row]])) {
      overflow.push(row)
      continue
    }
    wanted.add(id)
    members.add(id)
    if (agents.hasTarget[row]) {
      const tag = `${agents.tx[row]},${agents.ty[row]},${agents.tz[row]}`
      if (inCrowd.get(id) !== tag) {
        crowd.setTarget(id, [agents.tx[row], agents.ty[row], agents.tz[row]])
        inCrowd.set(id, tag)
      }
    }
  }
  // Agents that left the records or fell beyond the cap leave the crowd.
  for (const id of [...members].sort((a, b) => a - b)) {
    if (!wanted.has(id)) {
      crowd.remove(id)
      inCrowd.delete(id)
      members.delete(id)
    }
  }
  updateCrowd(crowd, dt)
  for (const row of rows) {
    const id = agents.id[row]
    if (!wanted.has(id) || !crowd.read(id, scratch)) continue
    agents.px[row] = scratch[0]
    agents.py[row] = scratch[1]
    agents.pz[row] = scratch[2]
    agents.vx[row] = scratch[3]
    agents.vy[row] = scratch[4]
    agents.vz[row] = scratch[5]
    avoided++
  }
  for (const row of overflow) {
    advanceAlongPath(agents, row, dt)
    unavoided++
  }
  return { avoided, unavoided }
}
