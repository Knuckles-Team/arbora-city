import { Mesh, Vector3 } from 'three'
import { createSphericalTerrain } from '../../../src/engine/planet/spherical-terrain.js'
import { describe, expect, it } from 'vitest'
import { createSurfaceFrame, generateStarterSystem, terrainHeight } from '../../../src/engine/planet/starter-world.js'

describe('starter system and local frame', () => {
  it('reproduces the same ordered bodies and dry site for the same seed', () => {
    const first = generateStarterSystem(42)
    const repeated = generateStarterSystem(42)
    expect(first).toEqual({ ...repeated, elevationAt: expect.any(Function) })
    expect(first.site).not.toEqual(generateStarterSystem(43).site)
    expect(first.elevationAt(first.site.direction)).toBe(repeated.elevationAt(first.site.direction))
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

  it('uses the spherical elevation field for globe and close-range tile vertices', () => {
    const world = generateStarterSystem(42)
    const terrain = createSphericalTerrain(world.home.radiusM, world.terrainPhase)
    const origin = new Vector3(...world.site.anchorM)
    const direction = new Vector3(...world.site.direction)
    const point = new Vector3()
    try {
      let maxDetail = 0
      for (const distance of [world.home.radiusM * 3, 35]) {
        const eye = origin.clone().addScaledVector(direction, distance)
        for (let pass = 0; pass < 25 && terrain.update(eye, origin, 1 / distance, 700); pass++) {
          // Allow the synchronous preview to admit its bounded tile work each frame.
        }
        const drawn = terrain.group.children.filter((mesh): mesh is Mesh => mesh instanceof Mesh && mesh.visible)
        expect(drawn.length).toBeGreaterThan(0)
        const detail = Math.max(...drawn.map(mesh => Number(mesh.userData.id.split('/')[1])))
        if (distance < 100) expect(detail).toBeGreaterThan(maxDetail)
        maxDetail = detail
        for (const mesh of drawn) {
          const positions = mesh.geometry.getAttribute('position')
          for (const index of [0, 84, 168]) {
            point.fromBufferAttribute(positions, index).addScaledVector(mesh.position, distance).add(origin)
            const radius = point.length()
            point.normalize()
            expect(Math.abs(radius - world.home.radiusM - Math.max(0, terrain.height(point)))).toBeLessThan(1)
          }
        }
      }
    } finally {
      terrain.dispose()
    }
  })
})
