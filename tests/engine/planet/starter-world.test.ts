import { describe, expect, it } from 'vitest'
import { createSurfaceFrame, generateStarterSystem, terrainHeight } from '../../../src/engine/planet/starter-world.js'

describe('starter system and local frame', () => {
  it('reproduces the same ordered bodies and dry site for the same seed', () => {
    const first = generateStarterSystem(42)
    expect(first).toEqual(generateStarterSystem(42))
    expect(first).not.toEqual(generateStarterSystem(43))
    expect(first.site.planetId).toBe(first.home.id)
    const orbits = first.planets.map(planet => planet.orbitM)
    expect(orbits).toEqual([...orbits].sort((a, b) => a - b))
    for (let seed = 0; seed < 100; seed++) {
      const world = generateStarterSystem(seed)
      expect(world.site.dryLand).toBe(true)
      expect(Math.hypot(...world.site.anchorM) - world.home.radiusM)
        .toBeCloseTo(terrainHeight(world.site.direction, world.terrainPhase), 6)
    }
  })

  it('round-trips centimetre offsets at planetary radii and at a pole', () => {
    const { site } = generateStarterSystem(42)
    for (const anchor of [site.anchorM, [0, 6_400_000, 0] as const]) {
      const frame = createSurfaceFrame(anchor)
      const offset = [0.01, 2.5, -0.01] as const
      const restored = frame.toLocal(frame.toBody(offset))
      for (let axis = 0; axis < 3; axis++) expect(restored[axis]).toBeCloseTo(offset[axis], 8)
    }
  })
})
