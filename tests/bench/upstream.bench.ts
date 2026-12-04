/**
 * @file upstream.bench.ts
 * @description CITY-ARCH-R020.7: one benchmark records size, start, step and
 * memory of each upstream engine at the `laptop` profile and at the `phone`
 * profile. It writes `build/bench/upstream.json`, which
 * `tests/engine/perf/upstreamBudget.test.ts` gates (CITY-PERF-R014.2).
 *
 * The recast rows run our adapters with `NAV_CONFIG`: `buildNavTile` for the 256 m tile and `createNavCrowd`
 * for the crowd, because that is the code that ships. The `library` fields keep the earlier measurement of
 * Recast and Detour with their own defaults (0.5 m cells, no avoidance tuning), for comparison.
 *
 * Node cannot throttle the CPU, so the `phone` rows are the measured time
 * times the 4 times throttle of the profile, with the phone's smaller scene
 * (100 bodies, 4 vehicles, 500 agents). The browser proof of CITY-ARCH-R020.8
 * measures the same fields under the real CDP throttle.
 */
// spec: CITY-ARCH-R020.7
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
// @ts-expect-error -- plain ES module script without type declarations
import { copyUpstream } from '../../scripts/copy-upstream.mjs'
import { Crowd, NavMesh } from 'recast-navigation'
import { generateSoloNavMesh } from 'recast-navigation/generators'
import { installTile } from '../../src/engine/core/navmesh'
import { createNavCrowd } from '../../src/engine/nav/recast/crowd'
import { createNavWorld } from '../../src/engine/nav/recast/navWorld'
import { buildNavTile } from '../../src/engine/nav/recast/tiles'
import { NAV_CONFIG, NAV_LIMITS_LAPTOP } from '../../src/engine/nav/types'
import { chunk } from '../support/navFixtures'
import { createCharacter } from '../../src/engine/physics/jolt/character'
import { createWheeled } from '../../src/engine/physics/jolt/wheeled'
import { createPhysicsWorld, stepPhysics } from '../../src/engine/physics/jolt/world'
import { bindJolt } from '../../src/engine/physics/jolt/world'
import { configureWasm, loadUpstream, resetWasmForTests } from '../../src/engine/arch/wasm'
import type { UpstreamId, UpstreamLockEntry } from '../../src/engine/arch/upstream'
import { PHYSICS_SETTINGS } from '../../src/engine/physics/types'
import { vehicleTuning } from '../../src/game/vehicles/vehicles/tuning'
import { REPO_ROOT } from '../support/kit'

/**
 * The city scene of each profile: the dynamic bodies and vehicles a frame holds near the player. A frame spends at
 * most a quarter of the draw calls of `CITY-ARCH-R016` on dynamic props (laptop 300, phone 150) and holds the 10
 * vehicles of `CITY-DRIVING`'s budget row on `laptop`, scaled by the same draw-call ratio on `phone`.
 */
export const CITY_SCENE = { laptop: { bodies: 75, vehicles: 10 }, phone: { bodies: 37, vehicles: 5 } } as const
/** The stress scene: the 200-body pile-up of the first bench (100 bodies and 4 vehicles on `phone`). */
export const STRESS_SCENE = { laptop: { bodies: 200, vehicles: 8 }, phone: { bodies: 100, vehicles: 4 } } as const

/** The CPU throttle of the `phone` profile. */
export const PHONE_THROTTLE = 4

export interface UpstreamRecord {
  engine: UpstreamId
  profile: 'laptop' | 'phone'
  wasmBytes: number
  brotliBytes: number
  startMs: number
  memoryMiB: number
  /** p95 of one tick: 3 physics substeps for jolt, one crowd update for recast. */
  stepMs: number
  /** Bodies of the city scene for jolt, agents for recast. */
  load: number
  /** The 200-body stress scene (100 bodies and 4 vehicles on `phone`), jolt only; `stepMs` is the city scene. */
  stressStepMs?: number
  /** One 256 m tile build through `buildNavTile` (recast only). */
  tileBuildMs?: number
  /** Which Jolt build ran the rows above: the single-thread module the loader serves (jolt only). */
  variant?: 'single'
  /** The threaded build measured beside it (jolt only): job threads besides the caller, start and step. It needs a cross-origin isolated page in a browser. */
  threaded?: Array<{ workers: number; startMs: number; stepMs: number }>
  /** The same measurements on the library defaults (recast only): one crowd update and one tile. */
  libraryStepMs?: number
  libraryTileBuildMs?: number
  throttle: number
}

const p95 = (xs: number[]): number => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(xs.length * 0.95))] as number
const now = (): number => performance.now()

const measureJolt = (bodies: number, vehicles: number, workerThreads = 0): number => {
  const world = createPhysicsWorld(1, { ...PHYSICS_SETTINGS.default, workerThreads })
  world.loadChunk({ chunkId: 1, terrain: { id: 1, originX: -256, originZ: -256, samples: 513, heights: new Float32Array(513 * 513) } })
  for (let i = 0; i < bodies; i++) {
    world.addBody({ id: 1000 + i, shape: { kind: 'box', halfExtents: [0.4, 0.4, 0.4] }, pose: { position: [(i % 20) * 1.5 - 15, 1 + Math.floor(i / 20) * 1.2, Math.floor(i / 20) * 0.3], rotation: [0, 0, 0, 1] }, motion: 'dynamic', layer: 32, massKg: 20 })
  }
  createCharacter(world, 3, [30, 0, 0])
  const tuning = vehicleTuning({ massKg: 1400, wheels: 4, maxTorqueNm: 350, gearRatios: [3.6, 2.2, 1.5, 1.1, 0.9, 0.75], reverseRatio: -3.5, restLengthM: 0.35, travelM: 0.3 })
  for (let v = 0; v < vehicles; v++) {
    createWheeled(world, { id: 100 + v, tuning, position: [-40 + v * 8, 1, 40], rotation: [0, 0, 0, 1], halfExtents: [0.9, 0.5, 2.2], wheelRadiusM: 0.33, wheelWidthM: 0.2, wheelbaseM: 2.7, trackM: 1.6, topSpeedMps: 55 })
  }
  for (let i = 0; i < 20; i++) for (let s = 0; s < 3; s++) stepPhysics(world, 1 / 60)
  const times: number[] = []
  for (let tick = 0; tick < 100; tick++) {
    const t0 = now()
    for (let s = 0; s < 3; s++) stepPhysics(world, 1 / 60)
    times.push(now() - t0)
  }
  world.dispose()
  return p95(times)
}

const flatGround = (size: number): { positions: Float32Array; indices: Uint32Array } => ({
  positions: new Float32Array([0, 0, 0, size, 0, 0, size, 0, size, 0, 0, size]),
  indices: new Uint32Array([0, 2, 1, 0, 3, 2]),
})
const SOLO = { cs: 0.5, ch: 0.25, walkableRadius: 0.4, walkableHeight: 2, walkableClimb: 0.4 } as const

const measureLibraryTile = (): { ms: number; navMesh: NavMesh } => {
  const { positions, indices } = flatGround(256)
  const t0 = now()
  const result = generateSoloNavMesh(positions, indices, SOLO)
  const ms = now() - t0
  if (!result.success) throw new Error('tile build failed')
  return { ms, navMesh: result.navMesh }
}

const measureLibraryCrowd = (navMesh: NavMesh, agents: number): number => {
  const crowd = new Crowd(navMesh, { maxAgents: agents, maxAgentRadius: 0.5 })
  for (let i = 0; i < agents; i++) {
    const agent = crowd.addAgent({ x: 20 + (i % 50) * 4, y: 0, z: 20 + Math.floor(i / 50) * 4 }, { radius: 0.4, height: 1.8, maxAcceleration: 8, maxSpeed: 1.5, collisionQueryRange: 2, pathOptimizationRange: 10, separationWeight: 1 })
    agent.requestMoveTarget({ x: 230 - (i % 50) * 4, y: 0, z: 230 - Math.floor(i / 50) * 4 })
  }
  for (let i = 0; i < 20; i++) crowd.update(1 / 20)
  const times: number[] = []
  for (let tick = 0; tick < 60; tick++) {
    const t0 = now()
    crowd.update(1 / 20)
    times.push(now() - t0)
  }
  crowd.destroy()
  return p95(times)
}

/** One 256 m tile through our tile builder, and the nav world that holds it. */
const measureTile = (): { ms: number; world: ReturnType<typeof createNavWorld> } => {
  const input = chunk(0, 0)
  const t0 = now()
  const tile = buildNavTile(input, NAV_CONFIG, null)
  const ms = now() - t0
  const world = createNavWorld()
  installTile(world, tile)
  return { ms, world }
}

/** p95 of one update of our crowd over the tile. */
const measureCrowd = (world: ReturnType<typeof createNavWorld>, agents: number): number => {
  const crowd = createNavCrowd(world, agents)
  for (let i = 0; i < agents; i++) {
    crowd.add(i, [20 + (i % 50) * 4, 0, 20 + Math.floor(i / 50) * 4])
    crowd.setTarget(i, [230 - (i % 50) * 4, 0, 230 - Math.floor(i / 50) * 4])
  }
  for (let i = 0; i < 20; i++) crowd.update(1 / 20)
  const times: number[] = []
  for (let tick = 0; tick < 60; tick++) {
    const t0 = now()
    crowd.update(1 / 20)
    times.push(now() - t0)
  }
  crowd.dispose()
  return p95(times)
}

/** The threaded build, started directly (the loader never serves it): its start and its step at each thread count. */
const measureThreaded = async (): Promise<Array<{ workers: number; startMs: number; stepMs: number }>> => {
  const start = (await import('../../node_modules/jolt-physics/dist/jolt-physics.multithread.wasm.js')).default as () => Promise<unknown>
  const t0 = now()
  const handle = await start()
  const startMs = now() - t0
  bindJolt({ id: 'jolt', handle, memoryBytes: 0 })
  measureJolt(STRESS_SCENE.laptop.bodies, STRESS_SCENE.laptop.vehicles) // tier-up of the module, so the first row is not slower than the rest
  return [2, 4].map((workers) => ({ workers, startMs, stepMs: measureJolt(STRESS_SCENE.laptop.bodies, STRESS_SCENE.laptop.vehicles, workers) }))
}

/** Run every measurement once and return the records for both engines and both profiles. */
export const measureUpstream = async (): Promise<UpstreamRecord[]> => {
  const dist = mkdtempSync(join(tmpdir(), 'upstream-bench-'))
  try {
    copyUpstream({ outDir: join(dist, 'upstream') })
    const lock = JSON.parse(readFileSync(join(dist, 'upstream', 'upstream.lock.json'), 'utf8')) as UpstreamLockEntry[]
    resetWasmForTests()
    configureWasm({ distDir: dist, wasmMemoryMiB: 512 })
    const records: UpstreamRecord[] = []
    const starts = {} as Record<UpstreamId, { ms: number; memoryMiB: number }>
    for (const id of ['jolt', 'recast'] as const) {
      const t0 = now()
      const instance = await loadUpstream(id)
      starts[id] = { ms: now() - t0, memoryMiB: instance.memoryBytes / (1024 * 1024) }
      if (id === 'jolt') bindJolt(instance)
    }
    const entry = (id: UpstreamId): UpstreamLockEntry => lock.find((e) => e.id === id) as UpstreamLockEntry
    const scene = (set: typeof CITY_SCENE | typeof STRESS_SCENE): Record<'laptop' | 'phone', number> => ({
      laptop: measureJolt(set.laptop.bodies, set.laptop.vehicles),
      phone: measureJolt(set.phone.bodies, set.phone.vehicles),
    })
    const jolt = scene(CITY_SCENE)
    const stress = scene(STRESS_SCENE)
    const library = measureLibraryTile()
    const libraryCrowd = { laptop: measureLibraryCrowd(library.navMesh, NAV_LIMITS_LAPTOP.crowdAgents), phone: measureLibraryCrowd(library.navMesh, 500) }
    const tile = measureTile()
    const crowd = { laptop: measureCrowd(tile.world, NAV_LIMITS_LAPTOP.crowdAgents), phone: measureCrowd(tile.world, 500) }
    tile.world.dispose()
    const threaded = await measureThreaded()
    for (const profile of ['laptop', 'phone'] as const) {
      const k = profile === 'phone' ? PHONE_THROTTLE : 1
      const base = { profile, throttle: k }
      records.push({ ...base, engine: 'jolt', wasmBytes: entry('jolt').bytes, brotliBytes: entry('jolt').brotliBytes, startMs: starts.jolt.ms * k, memoryMiB: starts.jolt.memoryMiB, stepMs: jolt[profile] * k, stressStepMs: stress[profile] * k, load: CITY_SCENE[profile].bodies, variant: 'single', ...(profile === 'laptop' ? { threaded } : {}) })
      records.push({ ...base, engine: 'recast', wasmBytes: entry('recast').bytes, brotliBytes: entry('recast').brotliBytes, startMs: starts.recast.ms * k, memoryMiB: starts.recast.memoryMiB, stepMs: crowd[profile] * k, load: profile === 'phone' ? 500 : NAV_LIMITS_LAPTOP.crowdAgents, tileBuildMs: tile.ms * k, libraryStepMs: libraryCrowd[profile] * k, libraryTileBuildMs: library.ms * k })
    }
    return records
  } finally {
    rmSync(dist, { recursive: true, force: true })
  }
}

/** Where the record is written; `CITY-PERF-R014.2` reads it. */
export const BENCH_FILE = join(REPO_ROOT, 'build', 'bench', 'upstream.json')

describe('the upstream benchmark', () => {
  // spec: CITY-ARCH-R020.7
  it('records_size_start_step_and_memory', async () => {
    const records = await measureUpstream()
    mkdirSync(join(REPO_ROOT, 'build', 'bench'), { recursive: true })
    writeFileSync(BENCH_FILE, JSON.stringify(records, null, 2))
    const stored = JSON.parse(readFileSync(BENCH_FILE, 'utf8')) as UpstreamRecord[]
    expect(stored.map((r) => `${r.engine}/${r.profile}`).sort()).toEqual(['jolt/laptop', 'jolt/phone', 'recast/laptop', 'recast/phone'])
    for (const r of stored) {
      for (const field of ['wasmBytes', 'brotliBytes', 'startMs', 'memoryMiB', 'stepMs', 'load', 'throttle'] as const) {
        expect(Number.isFinite(r[field]), `${r.engine}/${r.profile}.${field}`).toBe(true)
        expect(r[field], `${r.engine}/${r.profile}.${field}`).toBeGreaterThan(0)
      }
      if (r.engine === 'jolt') {
        expect(r.variant, `${r.engine}/${r.profile}.variant`).toBe('single')
        expect(Number.isFinite(r.stressStepMs) && (r.stressStepMs ?? 0) > 0, `${r.profile}.stressStepMs`).toBe(true)
        for (const t of r.threaded ?? []) for (const field of ['workers', 'startMs', 'stepMs'] as const) expect(t[field] > 0 && Number.isFinite(t[field]), `${r.profile}.threaded.${field}`).toBe(true)
        if (r.profile === 'laptop') expect((r.threaded ?? []).map((t) => t.workers)).toEqual([2, 4])
      }
      if (r.engine === 'recast') {
        for (const field of ['tileBuildMs', 'libraryStepMs', 'libraryTileBuildMs'] as const) expect(Number.isFinite(r[field]), `${r.engine}/${r.profile}.${field}`).toBe(true)
      }
    }
  }, 180_000)
})
