// spec: CITY-WORLD-R141
import { drainGlobe } from './drainage.js'
import { makeSettlementSite, type BodyVector } from './settlement.js'
import { createSphericalTerrain } from './spherical-terrain.js'
import { generateStarterSystem, type NativeElevation } from './starter-world.js'
import { waterFeaturesFor, type WaterFeatures } from './surface-water.js'

export interface TerrainServiceRequest {
  seed: number
  index?: number
  nativeElevation?: NativeElevation
  water?: WaterFeatures
}

export interface TerrainService {
  world: ReturnType<typeof generateStarterSystem>
  water: WaterFeatures
  mesh: ReturnType<typeof createSphericalTerrain>
  height: (direction: BodyVector) => number
  site: (direction: BodyVector) => ReturnType<typeof makeSettlementSite>
  drainage: (resolution?: number) => ReturnType<typeof drainGlobe>
  dispose: () => void
}

/**
 * One ground for the spine world: one body, one elevation source (the starter field or the
 * injected native recipe), one surface mesh, one contact height, one site-frame maker and one
 * drainage globe. Every scene reads ground through this service; no second ground owner exists
 * on the planet path. The district streets keep their planner (CITY-WORLD-R124) and read their
 * ground from the site frames this service answers.
 */
export function createTerrainService(request: TerrainServiceRequest): TerrainService {
  const { seed, index = 0, nativeElevation, water = waterFeaturesFor('low') } = request
  const world = generateStarterSystem(seed, index, nativeElevation)
  const mesh = createSphericalTerrain(world.home.radiusM, world.terrainPhase, world.elevationAt, Boolean(nativeElevation), water)
  return {
    world,
    water,
    mesh,
    height: direction => world.elevationAt(direction),
    site: direction => makeSettlementSite(world, direction),
    drainage: (resolution = 96) => drainGlobe(world.elevationAt, resolution),
    dispose: () => mesh.dispose(),
  }
}
