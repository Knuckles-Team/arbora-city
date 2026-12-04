/**
 * @file navConfig.test.ts
 * @description CITY-TRAFFIC-R008.7: one frozen navigation configuration holds every Recast and Detour knob.
 */
// spec: CITY-TRAFFIC-R008.7
import { beforeAll, describe, expect, it } from 'vitest'
import { NAV_CONFIG, navRecipeVersion, type NavConfig } from '../../../src/engine/nav/types'
import { NavTileCache, buildNavTile } from '../../../src/engine/nav/recast/tiles'
import { chunk } from '../../support/navFixtures'
import { startRecast } from '../../support/recast'

const frozenDeep = (value: object): boolean => Object.isFrozen(value) && Object.values(value).every((v) => !v || typeof v !== 'object' || frozenDeep(v))

describe('the navigation configuration', () => {
  beforeAll(startRecast, 60_000)

  // spec: CITY-TRAFFIC-R008.7
  it('frozen_numbers_and_recipe_bump', () => {
    expect(frozenDeep(NAV_CONFIG)).toBe(true)
    expect(NAV_CONFIG.tile).toEqual({
      cellSize: 0.32,
      cellHeight: 0.05,
      tileSizeM: 256,
      walkableSlopeDeg: 40,
      walkableHeightM: 1.8,
      walkableClimbM: 0.35,
      walkableRadiusM: 0.3,
      borderCells: 4,
      maxEdgeLenM: 12,
      simplificationErrorCells: 1.3,
      minRegionAreaCells: 8,
      mergeRegionAreaCells: 20,
      vertsPerPoly: 6,
      detailSampleDistCells: 6,
      detailErrorCells: 1,
    })
    // A tile is a whole number of cells, so neighbouring tiles abut.
    expect(NAV_CONFIG.tile.tileSizeM / NAV_CONFIG.tile.cellSize).toBe(800)
    expect(NAV_CONFIG.world).toEqual({ maxTiles: 64, maxPolysPerTile: 65536 })
    expect(NAV_CONFIG.crowd).toEqual({
      radiusM: 0.3,
      heightM: 1.8,
      maxSpeed: 1.4,
      maxAcceleration: 4,
      collisionQueryRangeM: 3,
      pathOptimizationRangeM: 30,
      separationWeight: 2,
      avoidanceHorizonS: 2,
      maxNeighbours: 6,
      flags: { anticipateTurns: true, obstacleAvoidance: true, separation: true, optimizeVisibility: true, optimizeTopology: true },
    })
    expect(NAV_CONFIG.areas).toEqual({ walkCost: 1, crossingCost: 1.5 })
    expect(() => {
      ;(NAV_CONFIG.tile as { cellSize: number }).cellSize = 1
    }).toThrow()

    // One changed value changes the recipe version and invalidates the cached tile.
    const changed: NavConfig = { ...NAV_CONFIG, tile: { ...NAV_CONFIG.tile, walkableClimbM: 0.4 } }
    expect(navRecipeVersion(changed)).not.toBe(navRecipeVersion(NAV_CONFIG))
    expect(navRecipeVersion(NAV_CONFIG)).toBe(navRecipeVersion(NAV_CONFIG))
    const cache = new NavTileCache(32)
    const input = chunk(0, 0)
    const first = buildNavTile(input, NAV_CONFIG, cache)
    expect(buildNavTile(input, NAV_CONFIG, cache)).toBe(first)
    const rebuilt = buildNavTile(input, changed, cache)
    expect(rebuilt).not.toBe(first)
    expect(cache.size).toBe(2)
  }, 60_000)
})
