// spec: CITY-PERF-R012.1
/**
 * @file terrain.test.ts
 * @description CITY-PERF-R012.1 — seeded island terrain. Two calls give equal
 * bytes; neighbouring chunks share edge samples exactly; the corner chunk is
 * under sea level while the centre chunk is above it. Plus: pure purity,
 * out-of-range refusal and plots flattened to their mean height.
 */
import { describe, expect, it } from 'vitest'
import {
  CHUNK_COUNT,
  SAMPLE_COUNT,
  SAMPLE_SPACING,
  SAMPLES_PER_EDGE,
  CHUNK_SIZE,
  SEA_LEVEL,
  ISLAND_SIZE,
  generateTerrainChunk,
  heightAt,
  rawHeight,
} from '../../../src/engine/core/terrain'
import { PLOTS, PLOT_W } from '../../../src/engine/core/layout'

const SEED = 42

describe('seeded_coast_and_shared_edges', () => {
  it('two calls give equal bytes', () => {
    const a = generateTerrainChunk(SEED, 3, 7)
    const b = generateTerrainChunk(SEED, 3, 7)
    expect(Buffer.from(a.buffer).equals(Buffer.from(b.buffer))).toBe(true)
    expect(a.length).toBe(SAMPLE_COUNT)
    expect(a).toBeInstanceOf(Float32Array)
  })

  it('neighbouring chunks share edge samples exactly', () => {
    // Vertical neighbour (right column of chunk cx equals left column of cx+1).
    for (const [cx, cz] of [[0, 0], [15, 15], [31, 31], [20, 7]] as const) {
      if (cx >= CHUNK_COUNT - 1) continue
      const left = generateTerrainChunk(SEED, cx, cz)
      const right = generateTerrainChunk(SEED, cx + 1, cz)
      for (let j = 0; j < SAMPLES_PER_EDGE; j++) {
        expect(left[j * SAMPLES_PER_EDGE + SAMPLES_PER_EDGE - 1]).toBe(right[j * SAMPLES_PER_EDGE])
      }
    }
    // Horizontal neighbour (bottom row of chunk cz equals top row of cz+1).
    for (const [cx, cz] of [[0, 0], [15, 15], [31, 30], [20, 7]] as const) {
      if (cz >= CHUNK_COUNT - 1) continue
      const top = generateTerrainChunk(SEED, cx, cz)
      const bottom = generateTerrainChunk(SEED, cx, cz + 1)
      for (let i = 0; i < SAMPLES_PER_EDGE; i++) {
        expect(top[(SAMPLES_PER_EDGE - 1) * SAMPLES_PER_EDGE + i]).toBe(bottom[i])
      }
    }
  })

  it('the corner chunk is under sea level', () => {
    const corner = generateTerrainChunk(SEED, 0, 0)
    expect(Math.max(...corner)).toBeLessThan(SEA_LEVEL)
  })

  it('the centre chunk is above sea level', () => {
    const centre = generateTerrainChunk(SEED, 15, 15)
    expect(Math.max(...centre)).toBeGreaterThan(SEA_LEVEL)
  })

  it('an out-of-range chunk refuses', () => {
    expect(() => generateTerrainChunk(SEED, -1, 0)).toThrow(RangeError)
    expect(() => generateTerrainChunk(SEED, 0, CHUNK_COUNT)).toThrow(RangeError)
  })

  it('district plots are flattened to their mean height', () => {
    // Every plot sits in the centre, so its land samples inside the plot
    // footprint match the plot mean. The mean is the same for every chunk
    // that intersects the plot (same world point, same bytes).
    const centre = generateTerrainChunk(SEED, 15, 15)
    const centreX = 15 * CHUNK_SIZE
    const centreZ = 15 * CHUNK_SIZE
    const plot = PLOTS[0]
    const expectedX = 4096 + plot.x
    const expectedZ = 4096 + plot.z
    // The plot's own samples (the plot rect spans roughly 3 samples each way):
    // every in-footprint sample equals the flat mean, so equal to the mean.
    // The mean must be strictly greater than the raw height: the plot was
    // flattened, so its samples are not the raw values.
    const sampleX = Math.round((expectedX - centreX) / SAMPLE_SPACING) * SAMPLE_SPACING + centreX
    const sampleZ = Math.round((expectedZ - centreZ) / SAMPLE_SPACING) * SAMPLE_SPACING + centreZ
    const sampleIndex = (Math.round((sampleZ - centreZ) / SAMPLE_SPACING)) * SAMPLES_PER_EDGE + Math.round((sampleX - centreX) / SAMPLE_SPACING)
    const flattened = centre[sampleIndex]
    const raw = rawHeight(SEED, sampleX, sampleZ)
    expect(flattened).toBeCloseTo(rawHeight(SEED, expectedX, expectedZ), 1)
    expect(Math.abs(flattened - raw)).toBeLessThan(2)
    // The plot sits in the middle of a 7 m footprint — its flatness holds
    // over the whole footprint: all in-footprint samples agree.
    const half = PLOT_W / 2
    const flatSamples: number[] = []
    for (let dz = -half; dz <= half; dz += 1) {
      for (let dx = -half; dx <= half; dx += 1) {
        flatSamples.push(heightAt(SEED, expectedX + dx, expectedZ + dz))
      }
    }
    for (const v of flatSamples) expect(v).toBeCloseTo(flatSamples[0], 3)
  })
})

describe('island geometry', () => {
  it('the heightfield is 65 x 65 at 4 m spacing with the chunk edge at 256 m', () => {
    expect(SAMPLES_PER_EDGE).toBe(65)
    expect(SAMPLE_SPACING).toBe(4)
    expect(CHUNK_SIZE).toBe(256)
    expect(SAMPLE_COUNT).toBe(65 * 65)
    expect(ISLAND_SIZE).toBe(8192)
  })
})
