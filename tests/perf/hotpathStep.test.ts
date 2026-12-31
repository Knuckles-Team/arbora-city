// spec: CITY-ARCH-R017
/**
 * @file hotpathStep.test.ts
 * @description CITY-ARCH-R017, the step half: with 1000 moving entities the city step allocates nothing per tick.
 * 100 warm-up ticks, then 1200 ticks; the forced-GC heap grows by at most 1 MiB. The 1300 ticks cost about 5.5 s on a
 * development host, over the unit suite's default test timeout, so the half runs in the `perf` vitest project
 * (`pnpm run perf`, the `perf` CI job) and the frame and pool halves stay in `tests/engine/arch/hotpath.test.ts`.
 * The forced GC needs `--expose-gc`, which `pnpm run perf` sets.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { FLEET_SNAPSHOT, fleetToConnectors } from '../../src/engine/core/ecosystem'
import { initSim, resetSim, spawnTestCharacter, world } from '../../src/engine/core/sim'
import { createCityRun } from '../../src/engine/runtime/cityRun'

// The vitest fixture world seed: the seed the shipped world was generated
// under, named here so every boot reads the same world.
const SEED = 20261120

const ENTITY_COUNT = 1000
const WARM_UP_TICKS = 100
const TIME_TICKS = 1200
const MAX_GROWTH_BYTES = 1024 * 1024

function forceGC(): void {
  const gc = (globalThis as { gc?: () => void }).gc
  if (typeof gc !== 'function') throw new Error('hotpathStep needs --expose-gc (NODE_OPTIONS=--expose-gc)')
  gc()
}

const heapUsed = (): number => process.memoryUsage().heapUsed

describe('CITY-ARCH-R017: the step allocates nothing per tick', () => {
  afterEach(() => {
    resetSim()
  })

  it('step_allocates_nothing', () => {
    initSim(fleetToConnectors(FLEET_SNAPSHOT), SEED)
    for (let i = 0; i < ENTITY_COUNT; i++) {
      const angle = (i / ENTITY_COUNT) * Math.PI * 2
      spawnTestCharacter(`test-${i}`, 'core', Math.cos(angle) * 40, Math.sin(angle) * 40)
    }
    // The worker drives the city through `createCityRun`; the test drives the same path, one feed per tick.
    const run = createCityRun(() => undefined)
    for (let i = 0; i < WARM_UP_TICKS; i++) run.feed(1)
    expect(world.characters).toHaveLength(17 + ENTITY_COUNT)
    forceGC()
    const before = heapUsed()
    for (let i = 0; i < TIME_TICKS; i++) run.feed(1)
    forceGC()
    const after = heapUsed()
    expect(run.tick).toBe(WARM_UP_TICKS + TIME_TICKS)
    expect(world.characters.filter((c) => c.id.startsWith('test-')).every((c) => Number.isFinite(c.pos.x))).toBe(true)
    expect(after - before).toBeLessThanOrEqual(MAX_GROWTH_BYTES)
  })
})
