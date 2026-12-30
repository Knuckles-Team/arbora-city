// spec: CITY-WORLD-R032
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FLEET_SNAPSHOT, fleetToConnectors } from '../../src/engine/core/ecosystem'
import { initSim, resetSim, world } from '../../src/engine/core/sim'
import { isDryFootprint } from '../../src/engine/core/worldgen'

// The sandbox fixture the URL below declares: the mounted seed drives the
// island, the frontage sites and the dry check alike.
const SEED = 42

describe('seeded road-first city', () => {
  afterEach(() => {
    resetSim()
    vi.unstubAllEnvs()
    window.history.replaceState(null, '', '/')
  })

  it('places buildings and reserved plots on generated road frontage', () => {
    vi.stubEnv('VITE_CITY_SANDBOX', '1')
    window.history.replaceState(null, '', '/apps/city?demo=1&seed=42')
    initSim(fleetToConnectors(FLEET_SNAPSHOT), SEED)
    expect(world.roadGraph?.nodes['seed:0']).toBeDefined()
    expect(Object.values(world.buildings).length).toBeGreaterThan(7)
    for (const building of Object.values(world.buildings)) {
      expect(building.access, building.id).toBeDefined()
      const access = building.access!
      expect(world.roadGraph?.segments[access.roadId]).toBeDefined()
      expect(building.door).toEqual({ x: access.roadX, z: access.roadZ })
      expect(isDryFootprint(building, SEED)).toBe(true)
    }
    for (const plot of world.plots) expect(plot.access && world.roadGraph?.segments[plot.access.roadId]).toBeTruthy()
    for (const home of world.homes) expect(home.access && world.roadGraph?.segments[home.access.roadId]).toBeTruthy()
  })
})
