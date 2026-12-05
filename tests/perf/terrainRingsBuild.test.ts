/**
 * @file terrainRingsBuild.test.ts
 * @description CITY-PERF-R012.4: the whole-island far terrain ring build stays within its budget. The functional
 * cases of `tests/engine/perf/terrainRings.test.ts` build only the corner chunks so the unit suite carries no timing
 * bound; this test builds the rings of all 1,024 chunks (camera at a corner, every chunk far) five times and holds the
 * median to the budget. It runs in the `perf` vitest project (`pnpm run perf`, the `perf` CI job), never in the unit
 * suite: a timing budget depends on the host.
 */
// spec: CITY-PERF-R012.4
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { createTerrainRings } from '../../src/engine/core/render3d/terrainRings'
import { CHUNK_COUNT } from '../../src/engine/core/terrain'

const SEED = 42
const RUNS = 5
/** The 5-run median on a development host was 2.46 s; the budget is that median plus 20 percent, rounded up. */
const BUDGET_MS = 3000

describe('the whole-island ring build budget', () => {
  it('island_ring_build_within_budget', () => {
    const times: number[] = []
    for (let i = 0; i < RUNS; i++) {
      const rings = createTerrainRings({ scene: new THREE.Scene(), seed: SEED, loadRadius: 1 })
      const start = performance.now()
      rings.update({ x: 0, z: 0 })
      times.push(performance.now() - start)
      expect(rings.rings.size, 'every chunk of the island has a ring').toBe(CHUNK_COUNT * CHUNK_COUNT)
      rings.dispose()
    }
    times.sort((a, b) => a - b)
    const median = times[Math.floor(RUNS / 2)]
    console.log(`terrain rings: whole-island build median ${median.toFixed(0)} ms over ${RUNS} runs (budget ${BUDGET_MS} ms)`)
    expect(median, `TERRAIN_RING_BUDGET_EXCEEDED island ring build median ${median.toFixed(0)} ms over the ${BUDGET_MS} ms budget`).toBeLessThanOrEqual(BUDGET_MS)
  })
})
