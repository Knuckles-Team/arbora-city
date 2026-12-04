/**
 * @file recast.digest.ts
 * @description The Recast half of the CITY-ARCH-R020.4 cross-runtime digest scene: a crowd of agents
 * steps a fixed number of ticks over one tile with props, and the run folds a SHA-256 of every tick's
 * poses (1 cm and 16-bit fixed point, as a save holds them) into one digest. The Jolt half lives in
 * its own file; the joined proof (`upstreamDeterminism`) concatenates the two digests.
 *
 * Nothing here reads files or Node modules, so the browser suite can import it: the caller starts
 * `recast` through `loadUpstream('recast')` first, and the scene needs only engine code.
 */
import { CROWD_DT, addCrowdAgent, bindCrowd, createCrowdAgents, setCrowdTarget, stepCrowd, type CrowdAgents } from '../../../src/engine/core/crowd'
import { buildNavmesh, installTile, isNavTileFailure } from '../../../src/engine/core/navmesh'
import { createNavWorld } from '../../../src/engine/nav/recast/navWorld'
import { sha256Hex } from '../../../src/engine/nav/sha256'
import type { NavBox, NavTileInput } from '../../../src/engine/nav/types'

/** The scene numbers of `CITY-ARCH-R020.4` for the crowd: 500 agents; the tick count is 1200. */
export const RECAST_SCENE = Object.freeze({ agents: 500, ticks: 1200, resumeTicks: 600, tileSizeM: 256 })

/** One agent's record in a save: id, then x, y, z and the target, in centimetres. */
export interface RecastAgentRecord {
  readonly id: number
  readonly pos: readonly [number, number, number]
  readonly target: readonly [number, number, number]
}

/** The result of one scene run. */
export interface RecastDigestResult {
  readonly ticks: number
  readonly agents: number
  /** Lower-case hex SHA-256 over every tick's fixed-point poses. */
  readonly digest: string
  /** The final records, the shape a save holds. */
  readonly records: readonly RecastAgentRecord[]
}

const cm = (v: number): number => Math.round(v * 100)

/** The tile: ground with its skirt and a lattice of 3 by 3 m props, so agents must steer around them. */
const sceneTile = (): NavTileInput => {
  const size = RECAST_SCENE.tileSizeM
  const skirt = 2
  const blockers: NavBox[] = []
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) blockers.push({ min: [40 + i * 32, 0, 40 + j * 32], max: [43 + i * 32, 3, 43 + j * 32] })
  return {
    chunkId: '0_0',
    tx: 0,
    tz: 0,
    positions: new Float32Array([-skirt, 0, -skirt, size + skirt, 0, -skirt, size + skirt, 0, size + skirt, -skirt, 0, size + skirt]),
    indices: new Uint32Array([0, 2, 1, 0, 3, 2]),
    blockers,
    doors: [],
  }
}

/** Start from fresh records: agents on a lattice, each aimed at the mirrored lattice point. */
export const freshRecords = (agents: number): RecastAgentRecord[] =>
  Array.from({ length: agents }, (_, id) => {
    const col = id % 25
    const row = Math.floor(id / 25)
    const x = 12 + col * 9.6
    const z = 12 + row * 12
    return { id, pos: [x, 0, z] as const, target: [244 - col * 9.6, 0, 244 - row * 12] as const }
  })

const poseBytes = (agents: CrowdAgents): Uint8Array => {
  const out = new Int16Array(agents.count * 6)
  const order = Array.from({ length: agents.count }, (_, i) => i).sort((a, b) => agents.id[a] - agents.id[b])
  order.forEach((row, i) => {
    out.set([cm(agents.px[row]), cm(agents.py[row]), cm(agents.pz[row]), cm(agents.vx[row]), cm(agents.vy[row]), cm(agents.vz[row])], i * 6)
  })
  return new Uint8Array(out.buffer)
}

/**
 * Run the scene from records for `ticks` crowd ticks of 1/20 s and return the digest. `recast` must be
 * started. Agents join the crowd in ascending id order, as `CITY-ARCH-R020.4` requires.
 */
export function runRecastScene(records: readonly RecastAgentRecord[], ticks: number): RecastDigestResult {
  const world = createNavWorld({ limits: { crowdAgents: 2000, navTileBuildMs: 1e9 } })
  try {
    const built = buildNavmesh(sceneTile(), { cache: null, limits: { crowdAgents: 2000, navTileBuildMs: 1e9 } })
    if (isNavTileFailure(built)) throw new Error(`scene tile failed: ${built.reason}`)
    installTile(world, built)
    bindCrowd(world, 2000)
    const agents = createCrowdAgents(records.length)
    for (const r of [...records].sort((a, b) => a.id - b.id)) {
      const row = addCrowdAgent(agents, r.id, ...r.pos)
      setCrowdTarget(agents, row, ...r.target)
    }
    let digest: Uint8Array<ArrayBuffer> = new Uint8Array(32)
    for (let tick = 0; tick < ticks; tick++) {
      const moved = stepCrowd(agents, CROWD_DT)
      if ('code' in moved) throw new Error(moved.code)
      digest = hexToBytes(sha256Hex(digest, poseBytes(agents)))
    }
    const finals = Array.from({ length: agents.count }, (_, row) => ({
      id: agents.id[row],
      // A save holds 1 cm fixed point, never an upstream state blob.
      pos: [cm(agents.px[row]) / 100, cm(agents.py[row]) / 100, cm(agents.pz[row]) / 100] as const,
      target: [agents.tx[row], agents.ty[row], agents.tz[row]] as const,
    })).sort((a, b) => a.id - b.id)
    return { ticks, agents: agents.count, digest: bytesToHex(digest), records: finals }
  } finally {
    bindCrowd(null)
    world.dispose()
  }
}

/** The full scene: 500 agents for 1200 ticks from fresh records. */
export const runRecastDigestScene = (): RecastDigestResult => runRecastScene(freshRecords(RECAST_SCENE.agents), RECAST_SCENE.ticks)

/** Load a save (the records of an earlier run) and step it `ticks` more. */
export const resumeRecastScene = (save: readonly RecastAgentRecord[], ticks: number = RECAST_SCENE.resumeTicks): RecastDigestResult => runRecastScene(save, ticks)

const bytesToHex = (bytes: Uint8Array): string => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
const hexToBytes = (hex: string): Uint8Array<ArrayBuffer> => {
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return out
}
