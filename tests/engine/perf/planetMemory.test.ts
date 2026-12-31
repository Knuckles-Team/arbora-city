// spec: CITY-PERF-R019.6
/**
 * @file planetMemory.test.ts
 * @description CITY-PERF-R019.6: memory has one table for each device class.
 * The parts of the planet view sum to the profile's ceiling -- 3200 MiB on
 * `desktop`, 1536 MiB on `laptop`. A device that offers less buffer memory
 * than its table gets a smaller ground store in steps of 128 MiB and never
 * less than 512; one below 512 MiB refuses PLANET_MEMORY_REFUSED. A missing
 * or full disk changes nothing but time, so the disk cache is a bound, not a
 * gate.
 */
import { describe, expect, it } from 'vitest'
import { planetMemoryMiB } from '../../../src/engine/core/budgets'
import { planMemory } from '../../../src/engine/core/gpuCensus'

const MIB = 1024 * 1024

/** The sum of the seven parts that make the ceiling. */
function partsSum(m: ReturnType<typeof planetMemoryMiB>): number {
  return m.ground + m.plants + m.textures + m.targets + m.water + m.air + m.reserve
}

describe('planet memory', () => {
  // spec: CITY-PERF-R019.6
  it('table_steps_and_refusal', () => {
    // The parts sum to 3200 and to 1536.
    const desktop = planetMemoryMiB('desktop')
    const laptop = planetMemoryMiB('laptop')
    expect(partsSum(desktop)).toBe(3200)
    expect(partsSum(laptop)).toBe(1536)
    expect(desktop.total).toBe(3200)
    expect(laptop.total).toBe(1536)
    expect(desktop.ground).toBe(1984)
    expect(laptop.ground).toBe(896)
    // The page's JavaScript and WebAssembly memory, and the disk cache bound.
    expect(desktop.jsWasm).toBe(1536)
    expect(laptop.jsWasm).toBe(1024)
    expect(desktop.diskCache).toBe(2048)
    expect(laptop.diskCache).toBe(2048)

    // A device offering its whole table keeps the full ground store.
    const full = planMemory('desktop', { maxBufferBytes: 3200 * MIB })
    expect(full.ground).toBe(1984)

    // An adapter with 1 GiB of buffers gets a smaller store in 128 MiB steps.
    const stepped = planMemory('desktop', { maxBufferBytes: 1024 * MIB })
    expect(stepped.ground).toBeLessThan(1984)
    expect(stepped.ground % 128).toBe(0)
    expect(stepped.ground).toBeGreaterThanOrEqual(512)
    expect(stepped.ground).toBe(1024)
    // Only the ground store steps; the other parts keep their table value.
    expect(stepped.plants).toBe(desktop.plants)
    expect(stepped.textures).toBe(desktop.textures)

    // The floor: a device offering 600 MiB steps the store down to 512, not below.
    expect(planMemory('desktop', { maxBufferBytes: 600 * MIB }).ground).toBe(512)

    // One below 512 MiB refuses PLANET_MEMORY_REFUSED.
    expect(() => planMemory('desktop', { maxBufferBytes: 511 * MIB })).toThrow('PLANET_MEMORY_REFUSED')
    expect(() => planMemory('laptop', { maxBufferBytes: 400 * MIB })).toThrow('PLANET_MEMORY_REFUSED')
  })
})
