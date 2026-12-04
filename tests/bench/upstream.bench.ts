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
import { measureJoltStep, p95 } from '../support/joltStep'
import { PHYSICS_SETTINGS } from '../../src/engine/physics/types'
import { bindJolt } from '../../src/engine/physics/jolt/world'
import { configureWasm, loadUpstream, resetWasmForTests } from '../../src/engine/arch/wasm'
import type { UpstreamId, UpstreamLockEntry } from '../../src/engine/arch/upstream'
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

/** One thread count of the threaded module: its start, and the p95 step of the stress scene and of the city scene. */
export interface ThreadedRow {
  workers: number
  startMs: number
  /** The stress scene. */
  stepMs: number
  /** The city scene, the one `physicsTickMs` of CITY-PERF-R014.1 budgets. */
  cityStepMs: number
}

/** `physicsTickMs` of `laptop` (CITY-PERF-R014.1), the budget the threaded city scene must meet when the page is isolated. */
export const LAPTOP_PHYSICS_TICK_MS = 2.0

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
  threaded?: ThreadedRow[]
  /** Which Jolt build ran the threaded rows (jolt, laptop only): `threaded` when the loader chose it. */
  threadedVariant?: 'threaded' | 'single'
  /** The same measurements on the library defaults (recast only): one crowd update and one tile. */
  libraryStepMs?: number
  libraryTileBuildMs?: number
  throttle: number
}

const now = (): number => performance.now()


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

/**
 * The threaded build, started through the loader the way an isolated page starts it (CITY-ARCH-R020.9): its start,
 * and the step of the city scene and of the stress scene at each thread count. Node needs no page isolation, so the
 * loader is told the page is isolated.
 */
const measureThreaded = async (dist: string): Promise<{ variant: 'threaded' | 'single'; rows: ThreadedRow[] }> => {
  resetWasmForTests()
  configureWasm({ distDir: dist, wasmMemoryMiB: 512, jobThreads: PHYSICS_SETTINGS.default.workerThreads, isolated: true })
  const t0 = now()
  const instance = await loadUpstream('jolt')
  const startMs = now() - t0
  bindJolt(instance)
  const city = CITY_SCENE.laptop
  const stress = STRESS_SCENE.laptop
  measureJoltStep(stress.bodies, stress.vehicles) // tier-up of the module, so the first row is not slower than the rest
  const rows = [2, 4].map((workers) => ({
    workers,
    startMs,
    stepMs: measureJoltStep(stress.bodies, stress.vehicles, workers),
    // The smallest of five runs: a busy host adds time but never removes it.
    cityStepMs: Math.min(...[0, 1, 2, 3, 4].map(() => measureJoltStep(city.bodies, city.vehicles, workers))),
  }))
  return { variant: instance.variant, rows }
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
    const entry = (id: UpstreamId): UpstreamLockEntry => lock.find((e) => e.id === id && e.variant !== 'threaded') as UpstreamLockEntry
    const scene = (set: typeof CITY_SCENE | typeof STRESS_SCENE): Record<'laptop' | 'phone', number> => ({
      laptop: measureJoltStep(set.laptop.bodies, set.laptop.vehicles),
      phone: measureJoltStep(set.phone.bodies, set.phone.vehicles),
    })
    const jolt = scene(CITY_SCENE)
    const stress = scene(STRESS_SCENE)
    const library = measureLibraryTile()
    const libraryCrowd = { laptop: measureLibraryCrowd(library.navMesh, NAV_LIMITS_LAPTOP.crowdAgents), phone: measureLibraryCrowd(library.navMesh, 500) }
    const tile = measureTile()
    const crowd = { laptop: measureCrowd(tile.world, NAV_LIMITS_LAPTOP.crowdAgents), phone: measureCrowd(tile.world, 500) }
    tile.world.dispose()
    const threadedRun = await measureThreaded(dist)
    for (const profile of ['laptop', 'phone'] as const) {
      const k = profile === 'phone' ? PHONE_THROTTLE : 1
      const base = { profile, throttle: k }
      records.push({ ...base, engine: 'jolt', wasmBytes: entry('jolt').bytes, brotliBytes: entry('jolt').brotliBytes, startMs: starts.jolt.ms * k, memoryMiB: starts.jolt.memoryMiB, stepMs: jolt[profile] * k, stressStepMs: stress[profile] * k, load: CITY_SCENE[profile].bodies, variant: 'single', ...(profile === 'laptop' ? { threaded: threadedRun.rows, threadedVariant: threadedRun.variant } : {}) })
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
        for (const t of r.threaded ?? []) for (const field of ['workers', 'startMs', 'stepMs', 'cityStepMs'] as const) expect(t[field] > 0 && Number.isFinite(t[field]), `${r.profile}.threaded.${field}`).toBe(true)
        if (r.profile === 'laptop') {
          expect((r.threaded ?? []).map((t) => t.workers)).toEqual([2, 4])
          // The loader chose the threaded module for the isolated run, and the budget is asserted on it (CITY-ARCH-R020.9).
          expect(r.threadedVariant, 'laptop.threadedVariant').toBe('threaded')
          // The row of the thread count the laptop profile asks for.
          const asked = (r.threaded ?? []).find((t) => t.workers === PHYSICS_SETTINGS.default.workerThreads)
          expect(asked, 'the laptop profile thread count is measured').toBeDefined()
          expect(asked?.cityStepMs, `laptop city scene on the threaded variant, ${LAPTOP_PHYSICS_TICK_MS} ms budget`).toBeLessThanOrEqual(LAPTOP_PHYSICS_TICK_MS)
        }
      }
      if (r.engine === 'recast') {
        for (const field of ['tileBuildMs', 'libraryStepMs', 'libraryTileBuildMs'] as const) expect(Number.isFinite(r[field]), `${r.engine}/${r.profile}.${field}`).toBe(true)
      }
    }
  }, 180_000)
})
