// spec: CITY-WORLD-R141
import { expect, it } from 'vitest'
import { Vector3 } from 'three'
import { drainGlobe } from '../../../src/engine/planet/drainage.js'
import { makeSettlementSite } from '../../../src/engine/planet/settlement.js'
import { createTerrainService } from '../../../src/engine/planet/terrain-service.js'
import { generateStarterSystem, terrainHeight } from '../../../src/engine/planet/starter-world.js'

const seed = 20261120
const directions = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
  [Math.SQRT1_2, Math.SQRT1_2, 0],
] as const

it('one_service_answers_mesh_contact_sites_and_drainage', () => {
  const service = createTerrainService({ seed })
  const fresh = generateStarterSystem(seed)

  // One seed names the same world as the starter recipe.
  expect(service.world).toEqual({ ...fresh, elevationAt: expect.any(Function) })
  expect(service.world.id).toContain('starter-v1')

  // The contact height answers from the same field as the mesh and the starter recipe.
  for (const direction of directions) {
    const contact = service.height(direction)
    expect(contact).toBe(service.mesh.height(new Vector3(...direction)))
    expect(contact).toBe(fresh.elevationAt(direction))
    expect(contact).toBe(terrainHeight(direction, service.world.terrainPhase))
  }

  // The site answers with the settlement site frames, for the home site and for any direction.
  const homeDirection = service.world.site.direction
  const site = service.site(homeDirection)
  const reference = makeSettlementSite(fresh, homeDirection)
  expect(site.anchor).toEqual(reference.anchor)
  expect(site.bodyPoint).toEqual(reference.bodyPoint)
  expect(site.height).toBe(reference.height)
  for (const [east, south] of [[0, 0], [37, -12], [-90, 64]] as const) {
    expect(site.localSurfaceAt(east, south)).toEqual(reference.localSurfaceAt(east, south))
    expect(site.directionAt(east, south)).toEqual(reference.directionAt(east, south))
    expect(site.elevationAt(east, south)).toBe(reference.elevationAt(east, south))
  }
  const elsewhere = service.site([0, 0, 1])
  expect(elsewhere.anchor).toEqual(makeSettlementSite(fresh, [0, 0, 1]).anchor)

  // The drainage answers with the globe drain over the same field, inside the bounded sizes.
  const map = service.drainage(12)
  const drain = drainGlobe(fresh.elevationAt, 12)
  expect(map.n).toBe(drain.n)
  expect(map.positions).toEqual(drain.positions)
  expect(map.elevation).toEqual(drain.elevation)
  expect(map.order).toEqual(drain.order)
  expect(map.down).toEqual(drain.down)
  expect(map.flow).toEqual(drain.flow)
  expect(map.outlet).toEqual(drain.outlet)
  expect(() => service.drainage(1)).toThrow('INVALID_DRAINAGE_EVENT')
  expect(() => service.drainage(193)).toThrow('INVALID_DRAINAGE_EVENT')
  expect(() => service.drainage(2.5)).toThrow('INVALID_DRAINAGE_EVENT')

  // An injected native callback names the rust recipe and the contact follows it.
  const seen: number[] = []
  const native = (moduleSeed: number, x: number, y: number, z: number) => {
    seen.push(moduleSeed)
    return x * 3 + y * 2 + z
  }
  const nativeService = createTerrainService({ seed, index: 1, nativeElevation: native })
  expect(nativeService.world.id).toContain('rust-v1/')
  expect(nativeService.world.id).toContain('/system/1')
  for (const direction of directions) {
    expect(nativeService.height(direction)).toBe(direction[0] * 3 + direction[1] * 2 + direction[2])
    expect(nativeService.mesh.height(new Vector3(...direction))).toBe(direction[0] * 3 + direction[1] * 2 + direction[2])
  }
  expect(seen.length).toBeGreaterThan(0)
  expect(seen.every(value => Number.isInteger(value) && value >= 0 && value <= 0xffffffff)).toBe(true)

  // The seed refuses as the starter recipe refuses, and teardown is the mesh teardown.
  expect(() => createTerrainService({ seed: -1 })).toThrow('INVALID_SEED')
  expect(() => createTerrainService({ seed: 1.5 })).toThrow(RangeError)
  expect(() => createTerrainService({ seed: 0x1_0000_0000 })).toThrow(RangeError)
  expect(() => service.dispose()).not.toThrow()
})
