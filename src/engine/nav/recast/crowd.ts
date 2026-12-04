/**
 * @file crowd.ts
 * @description One Detour `Crowd` per nav world (CITY-TRAFFIC-R008.3). Pedestrians are agents of the
 * radius, height and speed of `NAV_CONFIG`; `stepCrowd` runs `crowd.update` once per tick. Our ids map
 * to agent slots in a private `Map`. Callers add agents in ascending id order, so slots are
 * deterministic (CITY-ARCH-R020.4).
 */
import { hypot2 } from '../hypot'
import { Crowd, type CrowdAgent } from 'recast-navigation'
import type { NavId, NavRect, NavVec3 } from '../types'
import { worldInternals, type NavWorld } from './navWorld'

/** Detour update flag bits: anticipate turns, obstacle avoidance, separation, visibility and topology optimisation. */
const FLAG_ANTICIPATE_TURNS = 1
const FLAG_OBSTACLE_AVOIDANCE = 2
const FLAG_SEPARATION = 4
const FLAG_OPTIMIZE_VIS = 8
const FLAG_OPTIMIZE_TOPO = 16

/**
 * How finely Detour samples velocities for obstacle avoidance. The horizon is `NAV_CONFIG` (`R008.7`); these
 * counts are ours: 5 directions on 1 ring over 2 refinements instead of Detour's 7 on 2 over 5. Avoidance was
 * about half of a 2000 agent update at the defaults; this costs a third less and keeps the pair distances of `R008.3`.
 */
export const AVOIDANCE_SAMPLING = Object.freeze({ adaptiveDivs: 5, adaptiveRings: 1, adaptiveDepth: 2 })

/** How far Detour may move an agent to the new tile after a chunk's mesh changes (CITY-NPC-R015). */
export const RELOCATE_RADIUS_M = 1

/** The outcome of `relocateAgents`. */
export interface RelocateResult {
  readonly moved: NavId[]
  readonly evicted: NavId[]
}

/** The crowd as game code sees it: methods over our own ids and plain numbers. */
export interface NavCrowd {
  readonly capacity: number
  /** Add an agent at a point on the mesh. Returns false when the crowd is full or the point is off the mesh. */
  add(id: NavId, position: NavVec3): boolean
  remove(id: NavId): boolean
  has(id: NavId): boolean
  count(): number
  /** Ask the agent to walk to a point. Returns false when the point is off the mesh. */
  setTarget(id: NavId, target: NavVec3): boolean
  /** Write `x, y, z, vx, vy, vz` of one agent into `out` at `offset`. Returns false for an unknown id. */
  read(id: NavId, out: Float32Array, offset?: number): boolean
  /** One Detour update of `dt` seconds. Call it through `stepCrowd`. */
  update(dt: number): void
  /** Move the agents inside `rect` to the nearest polygon of the current tile within 1 m; evict the others. */
  relocateAgents(rect: NavRect): RelocateResult
  dispose(): void
}

const toFlags = (world: NavWorld): number => {
  const f = world.config.crowd.flags
  return (
    (f.anticipateTurns ? FLAG_ANTICIPATE_TURNS : 0) |
    (f.obstacleAvoidance ? FLAG_OBSTACLE_AVOIDANCE : 0) |
    (f.separation ? FLAG_SEPARATION : 0) |
    (f.optimizeVisibility ? FLAG_OPTIMIZE_VIS : 0) |
    (f.optimizeTopology ? FLAG_OPTIMIZE_TOPO : 0)
  )
}

const vec = (p: NavVec3) => ({ x: p[0], y: p[1], z: p[2] })

/**
 * Create the crowd of a world with room for `maxAgents` agents (the `crowdAgents` cap of the profile).
 * @spec CITY-TRAFFIC-R008.3
 */
// spec: CITY-TRAFFIC-R008.3
export function createNavCrowd(world: NavWorld, maxAgents: number = world.limits.crowdAgents): NavCrowd {
  const { navMesh, query } = worldInternals(world)
  const cfg = world.config.crowd
  // Detour sizes its neighbour grid at 3 times this radius. Cells as wide as the query range keep the search to 9
  // cells per agent where 0.9 m cells made it 49, and it finds the same neighbours up to ties.
  const crowd = new Crowd(navMesh, { maxAgents, maxAgentRadius: cfg.collisionQueryRangeM / 3 })
  const avoidance = crowd.raw.getObstacleAvoidanceParams(0)
  avoidance.horizTime = cfg.avoidanceHorizonS
  avoidance.adaptiveDivs = AVOIDANCE_SAMPLING.adaptiveDivs
  avoidance.adaptiveRings = AVOIDANCE_SAMPLING.adaptiveRings
  avoidance.adaptiveDepth = AVOIDANCE_SAMPLING.adaptiveDepth
  crowd.raw.setObstacleAvoidanceParams(0, avoidance)
  const flags = toFlags(world)
  const agents = new Map<NavId, CrowdAgent>()
  const targets = new Map<NavId, NavVec3>()

  return {
    capacity: maxAgents,
    add(id, position) {
      if (agents.has(id) || agents.size >= maxAgents) return false
      const near = query.findNearestPoly(vec(position), { halfExtents: { x: 1, y: 2, z: 1 } })
      if (!near.success || !near.nearestRef) return false
      const agent = crowd.addAgent(near.nearestPoint, {
        radius: cfg.radiusM,
        height: cfg.heightM,
        maxSpeed: cfg.maxSpeed,
        maxAcceleration: cfg.maxAcceleration,
        collisionQueryRange: cfg.collisionQueryRangeM,
        pathOptimizationRange: cfg.pathOptimizationRangeM,
        separationWeight: cfg.separationWeight,
        updateFlags: flags,
        obstacleAvoidanceType: 0,
        queryFilterType: 0,
      })
      agents.set(id, agent)
      return true
    },
    remove(id) {
      const agent = agents.get(id)
      if (!agent) return false
      crowd.removeAgent(agent)
      agents.delete(id)
      targets.delete(id)
      return true
    },
    has: (id) => agents.has(id),
    count: () => agents.size,
    setTarget(id, target) {
      const agent = agents.get(id)
      if (!agent) return false
      targets.set(id, target)
      return agent.requestMoveTarget(vec(target))
    },
    read(id, out, offset = 0) {
      const agent = agents.get(id)
      if (!agent) return false
      const p = agent.position()
      const v = agent.velocity()
      out[offset] = p.x
      out[offset + 1] = p.y
      out[offset + 2] = p.z
      out[offset + 3] = v.x
      out[offset + 4] = v.y
      out[offset + 5] = v.z
      return true
    },
    relocateAgents(rect) {
      const moved: NavId[] = []
      const evicted: NavId[] = []
      for (const id of [...agents.keys()].sort((a, b) => a - b)) {
        const agent = agents.get(id)!
        const p = agent.position()
        if (p.x < rect.minX || p.x > rect.maxX || p.z < rect.minZ || p.z > rect.maxZ) continue
        const near = query.findNearestPoly(p, { halfExtents: { x: RELOCATE_RADIUS_M, y: 2, z: RELOCATE_RADIUS_M } })
        const close = near.success && near.nearestRef && hypot2(near.nearestPoint.x - p.x, near.nearestPoint.z - p.z) <= RELOCATE_RADIUS_M
        if (close) {
          agent.teleport(near.nearestPoint)
          const target = targets.get(id)
          if (target) agent.requestMoveTarget(vec(target))
          moved.push(id)
        } else {
          crowd.removeAgent(agent)
          agents.delete(id)
          targets.delete(id)
          evicted.push(id)
        }
      }
      return { moved, evicted }
    },
    dispose() {
      crowd.destroy()
      agents.clear()
      targets.clear()
    },
    update(dt) {
      crowd.update(dt)
    },
  }
}

/**
 * Run `crowd.update(dt)` once. The tick runs it at 1/20 s after physics (CITY-ARCH-R020.4).
 * @spec CITY-TRAFFIC-R008.3
 */
// spec: CITY-TRAFFIC-R008.3
export function stepCrowd(crowd: NavCrowd, dt: number): void {
  crowd.update(dt)
}
