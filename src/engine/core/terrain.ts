/**
 * @file terrain.ts
 * @description Seeded island terrain (CITY-PERF-R012.1). The island spans
 * 8192 x 8192 m as 32 by 32 chunks of 256 m. `generateTerrainChunk(seed, cx,
 * cz)` returns a 65 x 65 heightfield at 4 m spacing as a Float32Array — 256 m
 * per chunk / 4 m spacing = 64 intervals, 65 samples per edge.
 *
 * Height is a seeded fractal noise of 5 octaves (value noise, halving
 * amplitude per octave), scaled by a coast falloff that is 1 inside 2800 m of
 * the island centre and 0 beyond 3900 m, minus 6 m, so the coast lies between
 * them. Sea level is 0 m. District plots (the city plots of
 * `src/engine/core/layout.ts`, anchored at the island centre, (4096, 4096))
 * are flattened to their mean height with a 12 m blend beyond the footprint.
 * The function is pure: equal inputs give equal bytes, and neighbouring
 * chunks share edge samples exactly, because the height of a world point is
 * a function of the world point only. The district-plot mean is likewise a
 * function of the plot and the seed — chunk-independent.
 *
 * Determinism: the math uses only +, -, *, /, Math.floor, Math.sqrt and
 * Math.imul — no trig, no exponentials, no `**` — so the height is bit-equal
 * on every engine.
 */
// spec: CITY-PERF-R012.1

import { PLOTS, PLOT_W } from './layout'

/** The island extent in metres (square). */
export const ISLAND_SIZE = 8192
/** The island centre in metres. */
export const ISLAND_CENTRE = 4096
/** The number of chunks per side. */
export const CHUNK_COUNT = 32
/** The chunk edge in metres. */
export const CHUNK_SIZE = ISLAND_SIZE / CHUNK_COUNT
/** The spacing between height samples in metres. */
export const SAMPLE_SPACING = 4
/** Samples per chunk edge (256 m / 4 m + 1). */
export const SAMPLES_PER_EDGE = CHUNK_SIZE / SAMPLE_SPACING + 1
/** The total height sample count per chunk. */
export const SAMPLE_COUNT = SAMPLES_PER_EDGE * SAMPLES_PER_EDGE
/** The coast falloff radius (full) in metres. */
export const COAST_INNER_M = 2800
/** The coast falloff radius (zero) in metres. */
export const COAST_OUTER_M = 3900
/** The width of the coast falloff band in metres (outer - inner). */
export const COAST_BAND_M = COAST_OUTER_M - COAST_INNER_M
/** Sea level in metres. */
export const SEA_LEVEL = 0
/** The offset the noise is taken from: the coast lies at sea level. */
export const BASE_OFFSET_M = -6
/** The peak height scale of the fractal noise, in metres. */
export const NOISE_SCALE_M = 24
/** The octave count of the fractal noise. */
export const NOISE_OCTAVES = 5
/** The blend width around a plot footprint in metres. */
export const PLOT_BLEND_M = 12
/** The height sample spacing used for the plot mean, in metres. */
export const PLOT_MEAN_SPACING = 1

/** 32-bit lattice hash into [0, 1). Pure: constant-time, no state. */
function hash2(seed: number, ix: number, iz: number, octave: number): number {
  let h = (seed ^ 0x9e3779b1) >>> 0
  h = (h ^ Math.imul(ix, 0x85ebca6b)) >>> 0
  h = Math.imul(h, 0xc2b2ae35) >>> 0
  h = (h ^ Math.imul(iz, 0x27d4eb2f)) >>> 0
  h = Math.imul(h, 0x165667b1) >>> 0
  h = (h ^ Math.imul(octave, 0x9e3779b1)) >>> 0
  h = Math.imul(h, 0x27d4eb2f) >>> 0
  h = (h ^ (h >>> 16)) >>> 0
  return h / 4294967296
}

/** Smoothstep interpolation. */
function smooth(u: number): number {
  return u * u * (3 - 2 * u)
}

/** One octave of value noise at world-metre coordinates. */
function valueNoise(seed: number, x: number, z: number, octave: number): number {
  const xi = Math.floor(x)
  const zi = Math.floor(z)
  const xf = x - xi
  const zf = z - zi
  const u = smooth(xf)
  const v = smooth(zf)
  const a = hash2(seed, xi, zi, octave)
  const b = hash2(seed, xi + 1, zi, octave)
  const c = hash2(seed, xi, zi + 1, octave)
  const d = hash2(seed, xi + 1, zi + 1, octave)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

/** Seeded fractal noise of 5 octaves over world-metre coordinates. In [0, 1]. */
function fractalNoise(seed: number, x: number, z: number): number {
  let sum = 0
  let amplitude = 1
  let frequency = 0.005
  let norm = 0
  for (let o = 0; o < NOISE_OCTAVES; o++) {
    sum += valueNoise(seed, x * frequency, z * frequency, o) * amplitude
    norm += amplitude
    amplitude *= 0.5
    frequency *= 2.03
  }
  return sum / norm
}

/** The coast falloff at a world point: 1 inside 2800 m of the centre, 0 beyond 3900 m. */
function coastFalloff(x: number, z: number): number {
  const dx = x - ISLAND_CENTRE
  const dz = z - ISLAND_CENTRE
  const dist = Math.sqrt(dx * dx + dz * dz)
  if (dist <= COAST_INNER_M) return 1
  if (dist >= COAST_OUTER_M) return 0
  return 1 - (dist - COAST_INNER_M) / COAST_BAND_M
}

/** The raw height without any plot flattening. Pure in the world point. */
export function rawHeight(seed: number, x: number, z: number): number {
  return fractalNoise(seed, x, z) * NOISE_SCALE_M * coastFalloff(x, z) + BASE_OFFSET_M
}

/** One district plot anchored at the island centre (no height-dependent state). */
interface IslandPlot {
  x: number
  z: number
  half: number
}

/** The 78 district plots of the layout, anchored at the island centre. */
const ISLAND_PLOTS: readonly IslandPlot[] = PLOTS.map((p) => ({
  x: ISLAND_CENTRE + p.x,
  z: ISLAND_CENTRE + p.z,
  half: PLOT_W / 2,
}))

/**
 * The mean raw height of one plot, computed over the footprint at 1 m
 * spacing. Pure in the seed and the plot, identical for every chunk.
 * Pure, so the memo only ever reuses an identical value.
 */
const meanBySeed = new Map<number, Float64Array>()
function meanPlotHeight(seed: number, plot: IslandPlot, slot: number): number {
  // One slot per plot and seed, found by index: a per-sample string key made plot chunks ten times slower (CITY-PERF-R012.7).
  let means = meanBySeed.get(seed)
  if (means === undefined) {
    means = new Float64Array(ISLAND_PLOTS.length).fill(Number.NaN)
    meanBySeed.set(seed, means)
  }
  const cached = means[slot]
  if (!Number.isNaN(cached)) return cached
  let sum = 0
  let count = 0
  for (let dz = -plot.half; dz <= plot.half; dz += PLOT_MEAN_SPACING) {
    for (let dx = -plot.half; dx <= plot.half; dx += PLOT_MEAN_SPACING) {
      sum += rawHeight(seed, plot.x + dx, plot.z + dz)
      count++
    }
  }
  const mean = sum / count
  means[slot] = mean
  return mean
}

/** Compute the mean height of every district plot now, so no later `heightAt` pays for the first one (CITY-PERF-R012.7). */
export function warmPlotMeans(seed: number): void {
  ISLAND_PLOTS.forEach((plot, slot) => meanPlotHeight(seed, plot, slot))
}

/** The weight of a plot's flattening at a world point (1 inside the footprint, blending out over 12 m). */
function plotWeight(plot: IslandPlot, x: number, z: number): number {
  const dx = Math.max(0, plot.x - plot.half - x, x - (plot.x + plot.half))
  const dz = Math.max(0, plot.z - plot.half - z, z - (plot.z + plot.half))
  const d = Math.max(dx, dz)
  if (d <= 0) return 1
  return Math.max(0, 1 - d / PLOT_BLEND_M)
}

/** The final height of a world point: the raw height, flattened in plots. */
export function heightAt(seed: number, x: number, z: number): number {
  const raw = rawHeight(seed, x, z)
  let bestW = 0
  let bestH = 0
  for (let k = 0; k < ISLAND_PLOTS.length; k++) {
    const plot = ISLAND_PLOTS[k]
    if (Math.abs(plot.x - x) > plot.half + PLOT_BLEND_M || Math.abs(plot.z - z) > plot.half + PLOT_BLEND_M) continue
    const w = plotWeight(plot, x, z)
    if (w > bestW) {
      bestW = w
      bestH = meanPlotHeight(seed, plot, k)
    }
  }
  if (bestW <= 0) return raw
  return bestW * bestH + (1 - bestW) * raw
}

/** The ring samples per edge and the sample step of a far ring: every fourth sample of the 65 by 65 chunk (CITY-PERF-R012.4). */
export const RING_STEP = 4

/**
 * The heights of one chunk at the ring samples only (CITY-PERF-R012.7): 17 by 17 values, equal to every fourth sample of
 * `generateTerrainChunk` in both axes, computed without the other 3936 samples. `into` is an optional 289-value buffer to fill.
 */
export function generateTerrainRingHeights(seed: number, cx: number, cz: number, into?: Float32Array): Float32Array {
  if (!Number.isInteger(cx) || !Number.isInteger(cz) || cx < 0 || cx >= CHUNK_COUNT || cz < 0 || cz >= CHUNK_COUNT) {
    throw new RangeError(`chunk index out of range: (${cx}, ${cz})`)
  }
  const edge = Math.floor((SAMPLES_PER_EDGE - 1) / RING_STEP) + 1
  const out = into ?? new Float32Array(edge * edge)
  for (let j = 0; j < edge; j++) {
    const z = cz * CHUNK_SIZE + j * RING_STEP * SAMPLE_SPACING
    for (let i = 0; i < edge; i++) {
      out[j * edge + i] = heightAt(seed, cx * CHUNK_SIZE + i * RING_STEP * SAMPLE_SPACING, z)
    }
  }
  return out
}

/**
 * Generate one chunk of the island heightfield (CITY-PERF-R012.1).
 *
 * @param seed - The world seed.
 * @param cx - The chunk x index (0..31).
 * @param cz - The chunk z index (0..31).
 * @returns The 65 x 65 heightfield at 4 m spacing, row-major (j = z row).
 */
export function generateTerrainChunk(seed: number, cx: number, cz: number): Float32Array {
  if (!Number.isInteger(cx) || !Number.isInteger(cz) || cx < 0 || cx >= CHUNK_COUNT || cz < 0 || cz >= CHUNK_COUNT) {
    throw new RangeError(`chunk index out of range: (${cx}, ${cz})`)
  }
  const out = new Float32Array(SAMPLE_COUNT)
  for (let j = 0; j < SAMPLES_PER_EDGE; j++) {
    const z = cz * CHUNK_SIZE + j * SAMPLE_SPACING
    for (let i = 0; i < SAMPLES_PER_EDGE; i++) {
      const x = cx * CHUNK_SIZE + i * SAMPLE_SPACING
      out[j * SAMPLES_PER_EDGE + i] = heightAt(seed, x, z)
    }
  }
  return out
}
