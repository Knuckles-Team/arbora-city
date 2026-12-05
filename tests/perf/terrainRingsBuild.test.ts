/**
 * @file terrainRingsBuild.test.ts
 * @description CITY-PERF-R012.4, CITY-PERF-R012.7: one `terrainRings.update(camera)` call stays within its share of the
 * 120 fps frame, while the rings of the whole island (1,024 chunks) are built from a cold start. The camera sits at a
 * corner so every chunk is far. The test calls `update` until every chunk has a ring and holds the 95th percentile of the
 * call times to the budget, the same percentile the 120 fps target uses (CITY-PERF-R016); the slowest call is printed. It runs in the `perf` vitest project (`pnpm run perf`, the `perf` CI job), never in the unit suite: a timing
 * budget depends on the host. The budget comes from the frame target, not from a measurement (see `research.md`).
 */
// spec: CITY-PERF-R012.4, CITY-PERF-R012.7
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { createTerrainRings } from '../../src/engine/core/render3d/terrainRings'
import { CHUNK_COUNT } from '../../src/engine/core/terrain'

/** A quarter of the 8.33 ms frame of the 120 fps target (CITY-PERF-R016): the share `CITY-PERF-R014.1` gives dynamic props. */
const BUDGET_MS = 2
const MAX_CALLS = 4 * CHUNK_COUNT * CHUNK_COUNT

describe('the far terrain ring build budget', () => {
  it('ring_update_within_frame_share', () => {
    const rings = createTerrainRings({ scene: new THREE.Scene(), seed: 42, loadRadius: 1 })
    const times: number[] = []
    let calls = 0
    while (rings.rings.size < CHUNK_COUNT * CHUNK_COUNT && calls < MAX_CALLS) {
      const start = performance.now()
      rings.update({ x: 0, z: 0 })
      times.push(performance.now() - start)
      calls++
    }
    rings.dispose()
    times.sort((a, b) => a - b)
    const p95 = times[Math.min(times.length - 1, Math.ceil(times.length * 0.95) - 1)]
    const slowest = times[times.length - 1]
    console.log(`terrain rings: ${calls} update calls built the island, p95 ${p95.toFixed(2)} ms, slowest ${slowest.toFixed(2)} ms (budget ${BUDGET_MS} ms p95)`)
    expect(calls, 'the island is built within the call cap').toBeLessThan(MAX_CALLS)
    expect(p95, `TERRAIN_RING_BUDGET_EXCEEDED the p95 ring update took ${p95.toFixed(2)} ms against ${BUDGET_MS} ms`).toBeLessThanOrEqual(BUDGET_MS)
  })
})
