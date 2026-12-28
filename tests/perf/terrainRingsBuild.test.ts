// spec: CITY-PERF-R012.4
/**
 * @file terrainRingsBuild.test.ts
 * @description CITY-PERF-R012.4, CITY-PERF-R012.7: one `terrainRings.update(camera)` call stays within its share of the
 * 120 fps frame, while the rings of the whole island (1,024 chunks) are built from a cold start. The camera sits at a
 * corner so every chunk is far. Creating the layer is world load and warms the noise code, so every `update` call that the
 * test times is an in-game call. The test builds the island in five passes, each from a fresh layer, and holds the pass
 * with the lowest slowest call to the budget, and the median pass to the p95 budget: a scheduler or collector pause hits
 * one pass, never all five, while a real regression slows every pass. It runs in the `perf` vitest project
 * (`pnpm run perf`, the `perf` CI job), never in the unit suite: a timing budget depends on the host. The budget comes from
 * the frame target, not from a measurement (see `research.md`).
 */
// spec: CITY-PERF-R012.7
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { createTerrainRings } from '../../src/engine/core/render3d/terrainRings'
import { CHUNK_COUNT } from '../../src/engine/core/terrain'

/** A quarter of the 8.33 ms frame of the 120 fps target (CITY-PERF-R016): the share `CITY-PERF-R014.1` gives dynamic props. */
const BUDGET_MS = 2
const PASSES = 5
const MAX_CALLS = 4 * CHUNK_COUNT * CHUNK_COUNT

function forceGC(): void {
  const gc = (globalThis as { gc?: () => void }).gc
  if (typeof gc !== 'function') throw new Error('terrainRingsBuild needs --expose-gc (NODE_OPTIONS=--expose-gc)')
  gc()
}

/** Build the island from a fresh layer; returns the p95 and the slowest of the `update` call times. */
function buildIsland(): { p95: number; slowest: number; calls: number } {
  forceGC() // the previous pass's layer is garbage; it is not this pass's allocation
  const rings = createTerrainRings({ scene: new THREE.Scene(), seed: 42, loadRadius: 1 })
  const times: number[] = []
  while (rings.rings.size < CHUNK_COUNT * CHUNK_COUNT && times.length < MAX_CALLS) {
    const start = performance.now()
    rings.update({ x: 0, z: 0 })
    times.push(performance.now() - start)
  }
  rings.dispose()
  const calls = times.length
  times.sort((a, b) => a - b)
  return { p95: times[Math.ceil(calls * 0.95) - 1], slowest: times[calls - 1], calls }
}

describe('the far terrain ring build budget', () => {
  it('ring_update_within_frame_share', () => {
    const passes = Array.from({ length: PASSES }, () => buildIsland())
    const bySlowest = [...passes].sort((a, b) => a.slowest - b.slowest)
    const byP95 = [...passes].sort((a, b) => a.p95 - b.p95)
    const slowest = bySlowest[0].slowest
    const p95 = byP95[Math.floor(PASSES / 2)].p95
    console.log(
      `terrain rings: ${passes[0].calls} update calls built the island; p95 by pass ${passes.map((p) => p.p95.toFixed(2)).join(' ')} ms, slowest by pass ${passes.map((p) => p.slowest.toFixed(2)).join(' ')} ms (budget ${BUDGET_MS} ms)`,
    )
    expect(passes[0].calls, 'the island is built within the call cap').toBeLessThan(MAX_CALLS)
    expect(slowest, `TERRAIN_RING_HITCH the best pass still had an in-game ring update of ${slowest.toFixed(2)} ms against ${BUDGET_MS} ms`).toBeLessThanOrEqual(BUDGET_MS)
    expect(p95, `TERRAIN_RING_BUDGET_EXCEEDED the median pass p95 ring update was ${p95.toFixed(2)} ms against ${BUDGET_MS} ms`).toBeLessThanOrEqual(BUDGET_MS)
  })
})
