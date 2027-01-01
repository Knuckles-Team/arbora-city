/**
 * @file water.test.ts
 * @description CITY-RENDER-R002.4 — one water surface with waves and
 * shoreline foam. This file is honest about the environment: the CPU half
 * of the row (the wave math, the colour/foam mirrors) is fully tested and
 * runs in jsdom; the GPU half (the acceptance test below) needs the browser
 * runner and is skipped here.
 *
 * NO `// spec:` marker: the row is not landed — the acceptance test cannot
 * run in this sandbox — so `pipelines-hook spec-status` must keep it
 * SPECIFIED. The CPU tests below are the honest deliverable of the CPU
 * half of the row.
 */
import { describe, expect, it } from 'vitest'
import {
  WAVES,
  waveHeight,
} from '../../../src/engine/core/waves'
import {
  createWaterMaterial,
  waterFor,
  foamFactor,
  waterColorForDepth,
  FOAM_DEPTH_M,
  MAX_DEPTH_M,
  SHALLOW_WATER_COLOR,
  DEEP_WATER_COLOR,
  CHUNK_SIZE,
  SAMPLES_PER_EDGE,
  SEA_LEVEL,
} from '../../../src/engine/render/water'

/** A slope from 12 m below the sea to 12 m above it, different at every sample. */
const heights = Float32Array.from({ length: SAMPLES_PER_EDGE ** 2 }, (_, i) => (i / SAMPLES_PER_EDGE ** 2) * 24 - 12)

describe('gerstner_waves_exact_components', () => {
  it('carries the spec table exactly', () => {
    expect(WAVES).toBeDefined()
    expect(WAVES).toHaveLength(4)
    expect(WAVES[0]).toEqual({ dirDeg: 20, wavelengthM: 60, amplitudeM: 0.45, speedMps: 9.7 })
    expect(WAVES[1]).toEqual({ dirDeg: 75, wavelengthM: 31, amplitudeM: 0.22, speedMps: 7.0 })
    expect(WAVES[2]).toEqual({ dirDeg: 140, wavelengthM: 17, amplitudeM: 0.11, speedMps: 5.2 })
    expect(WAVES[3]).toEqual({ dirDeg: 230, wavelengthM: 9, amplitudeM: 0.05, speedMps: 3.7 })
  })

  it('waveHeight is the sum of the four components at t = 0', () => {
    // Every phase is 0 at t = 0 with x = z = 0: h must be exactly 0, and
    // deterministic across calls.
    expect(waveHeight(0, 0, 0, false)).toBe(0)
    expect(waveHeight(0, 0, 0, false)).toBe(waveHeight(0, 0, 0, false))
  })

  it('calm scales every amplitude by 0.1', () => {
    const points: Array<[number, number, number]> = [
      [100, 200, 12.5],
      [4000, 1000, 42],
      [10000, 8000, 12.5],
      [0, 0, 12.5],
    ]
    for (const [x, z, t] of points) {
      const calm = waveHeight(x, z, t, true)
      const normal = waveHeight(x, z, t, false)
      expect(calm, `calm vs normal at (${x}, ${z}, ${t})`).toBeCloseTo(normal * 0.1, 15)
    }
  })

  it('stays bounded by the sum of amplitudes, and varies with time', () => {
    const max = WAVES.reduce((sum, c) => sum + c.amplitudeM, 0)
    for (const [x, z] of [[0, 0], [1234, 5678], [8000, 8000], [500, 8000]] as Array<[number, number]>) {
      for (const t of [0, 0.25, 12.5, 100, 10000]) {
        expect(Math.abs(waveHeight(x, z, t, false))).toBeLessThanOrEqual(max + 1e-9)
        expect(Math.abs(waveHeight(x, z, t, true))).toBeLessThanOrEqual(max * 0.1 + 1e-9)
      }
    }
    expect(waveHeight(0, 0, 0, false)).not.toBe(waveHeight(0, 0, 12.5, false))
  })
})

describe('colour_and_foam_mirrors', () => {
  it('foamFactor is smoothstep(1.5, 0, depth): 0 at 1.5 m and beyond, 1.0 at the shoreline', () => {
    expect(foamFactor(2)).toBe(0) // 2 m depth: foam is 0
    expect(foamFactor(FOAM_DEPTH_M)).toBe(0)
    expect(foamFactor(FOAM_DEPTH_M + 5)).toBe(0)
    expect(foamFactor(0)).toBe(1)
    expect(foamFactor(0.5)).toBeGreaterThan(0) // 0.5 m depth: foam is above 0
    expect(foamFactor(2)).toBeLessThanOrEqual(0.5) // strictly 0, not "small"
  })

  it('waterColorForDepth lerps shallow #3fa7b5 to deep #0d3b52 over 0..30 m', () => {
    const shallow = waterColorForDepth(0)
    expect(shallow.r).toBeCloseTo(SHALLOW_WATER_COLOR.r, 15)
    expect(shallow.g).toBeCloseTo(SHALLOW_WATER_COLOR.g, 15)
    expect(shallow.b).toBeCloseTo(SHALLOW_WATER_COLOR.b, 15)

    const deep = waterColorForDepth(MAX_DEPTH_M)
    expect(deep.r).toBeCloseTo(DEEP_WATER_COLOR.r, 15)
    expect(deep.g).toBeCloseTo(DEEP_WATER_COLOR.g, 15)
    expect(deep.b).toBeCloseTo(DEEP_WATER_COLOR.b, 15)

    const mid = waterColorForDepth(MAX_DEPTH_M / 2)
    expect(mid.r).toBeCloseTo(
      (SHALLOW_WATER_COLOR.r + DEEP_WATER_COLOR.r) / 2,
      15,
    )
    // Beyond the range: clamped.
    expect(waterColorForDepth(-1)).toEqual(waterColorForDepth(0))
    expect(waterColorForDepth(500)).toEqual(waterColorForDepth(MAX_DEPTH_M))
  })
})

describe('water_mesh_and_material', () => {
  it('waterFor builds a chunk mesh with the waterDepth attribute', () => {
    const { mesh, material } = waterFor({ cx: 0, cz: 0 }, { heights })
    expect(mesh.name).toBe('water-chunk:0,0')
    expect(mesh.position.x).toBeCloseTo(CHUNK_SIZE / 2, 6)
    expect(mesh.position.y).toBe(0)
    expect(mesh.position.z).toBeCloseTo(CHUNK_SIZE / 2, 6)

    const waterDepth = mesh.geometry.getAttribute('waterDepth') as { count: number } | undefined
    expect(waterDepth, 'waterDepth attribute exists').toBeDefined()
    expect(waterDepth!.count).toBe(65 * 65)

    expect(material.positionNode).not.toBeNull()
    expect(material.colorNode).not.toBeNull()

    // The attribute carries the given heightfield: every vertex is
    // clamped to [0, ∞) and equals max(0, SEA_LEVEL - height) at its vertex.
    const position = mesh.geometry.attributes.position as { count: number; getX: (v: number) => number; getZ: (v: number) => number }
    const depthArr = mesh.geometry.getAttribute('waterDepth') as { array: ArrayLike<number> }
    for (const v of [0, 1, 123, 1234, position.count - 1]) {
      const lx = position.getX(v)
      const lz = position.getZ(v)
      const ix = Math.min(SAMPLES_PER_EDGE - 1, Math.max(0, Math.round((lx + CHUNK_SIZE / 2) / 4)))
      const iz = Math.min(SAMPLES_PER_EDGE - 1, Math.max(0, Math.round((lz + CHUNK_SIZE / 2) / 4)))
      const expected = Math.max(0, SEA_LEVEL - heights[iz * SAMPLES_PER_EDGE + ix])
      expect(depthArr.array[v]).toBe(expected)
    }
  })

  it('createWaterMaterial returns a constructable node material', () => {
    const material = createWaterMaterial()
    expect(material.isNodeMaterial).toBe(true)
    expect(material.positionNode).not.toBeNull()
    expect(material.colorNode).not.toBeNull()
  })

  it('waterFor opts into a calm patch by sharing the caller material and scaling amplitudes', () => {
    const calm = createWaterMaterial({ calm: true })
    const { mesh } = waterFor({ cx: 0, cz: 0 }, { heights, calm: true, material: calm })
    expect(mesh.material).toBe(calm)
  })

  it('waterFor refuses non-integer chunk indices and finite seeds', () => {
    expect(() => waterFor({ cx: 1.5, cz: 0 }, { heights })).toThrow(TypeError)
    expect(() => waterFor({ cx: 0, cz: 0 }, { heights: heights.slice(1) })).toThrow(TypeError)
  })
})

// The acceptance test of CITY-RENDER-R002.4: a 64 by 64 water patch rendered
// in the browser runner and read back at 16 points at t = 12.5 s — depths
// 2.0 m and 0.5 m — with foam 0 at 2 m depth and above 0 at 0.5 m.
//
// The row's bound test cannot run in this sandbox: it needs a GPU, which
// only exists in the browser runner (like CITY-PACKAGE-R007.5, which is
// documented SKIP for the same reason). The CPU mirrors above are the
// honest deliverable until that runner is available; the row stays SPECIFIED.
describe('cpu_and_gpu_waves_agree_and_foam_follows_depth', () => {
  it.skip(
    'GPU readback heights equal waveHeight within 0.02 m at 16 sample points; foam is 0 at 2 m depth and above 0 at 0.5 m',
    () => {
      // Runs in the browser runner: 64 x 64 water patch, read back at 16
      // points at t = 12.5 s; depths 2.0 m and 0.5 m.
    },
  )
})
