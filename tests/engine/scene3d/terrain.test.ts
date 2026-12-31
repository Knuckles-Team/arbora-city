/**
 * @file terrain.test.ts
 * @description The seeded terrain generator (CITY-RENDER-R001).
 */
// spec: CITY-RENDER-R001
import { describe, expect, it } from 'vitest'
import { generateTerrain, maxSlope, waterFraction, type TerrainParams } from '../../../src/engine/scene3d/generators/terrain'

// The terrain recipe the suite samples: an explicit seed — the generator
// has no default world, every heightmap traces to these parameters.
const PARAMS: TerrainParams = {
  seed: 20261120,
  size: 64,
  octaves: 4,
  persistence: 0.5,
  scale: 24,
  seaLevel: 0.42,
  erosion: 12,
  talus: 0.02,
}

describe('terrain', () => {
  it('gives the same heightmap for the same parameters, and another for another seed', () => {
    const a = generateTerrain(PARAMS)
    const b = generateTerrain(PARAMS)
    expect(Array.from(a.heights)).toEqual(Array.from(b.heights))
    const c = generateTerrain({ ...PARAMS, seed: PARAMS.seed + 1 })
    expect(Array.from(c.heights)).not.toEqual(Array.from(a.heights))
  })

  it('fits its parameters in about 1 KB', () => {
    expect(new TextEncoder().encode(JSON.stringify(PARAMS)).length).toBeLessThan(1024)
  })

  it('erodes: the steepest slope falls and heights stay in range', () => {
    const raw = generateTerrain({ ...PARAMS, erosion: 0 })
    const eroded = generateTerrain({ ...PARAMS, erosion: 24 })
    expect(maxSlope(eroded)).toBeLessThan(maxSlope(raw))
    for (const h of eroded.heights) {
      expect(h).toBeGreaterThanOrEqual(-0.2)
      expect(h).toBeLessThanOrEqual(1.2)
    }
  })

  it('has both land and water', () => {
    const w = waterFraction(generateTerrain(PARAMS), PARAMS.seaLevel)
    expect(w).toBeGreaterThan(0.05)
    expect(w).toBeLessThan(0.95)
  })
})
