/**
 * @file economyControls.test.ts
 * @description The interface-facing economy controls and read-outs: tax policy, treasury
 * projection, walk speed from mood, zoning preview, demand markers, economic state, reset.
 */
// spec: CITY-WORLD-R069
import { beforeEach, describe, expect, it } from 'vitest'
import { FLEET_SNAPSHOT, fleetToConnectors } from '../../src/engine/core/ecosystem'
import * as Economy from '../../src/engine/core/economy'
import { PLOTS } from '../../src/engine/core/layout'
import { initSim, resetSim, world } from '../../src/engine/core/sim'

// The vitest fixture world seed: the seed the shipped world was generated
// under, named here so every boot reads the same world.
const SEED = 20261120

beforeEach(() => {
  Economy.clearEconomy()
  resetSim()
  initSim(fleetToConnectors(FLEET_SNAPSHOT), SEED)
  Economy.initEconomy()
})

describe('tax policy', () => {
  it('scales every zone rate from the base rate and clamps the multiplier', () => {
    Economy.setTaxPolicy(1.5)
    expect(Economy.getTaxPolicy()).toBe(1.5)
    for (const z of ['residential', 'commercial', 'industrial'] as const) {
      expect(Economy.getTaxRate(z)).toBeLessThanOrEqual(0.5)
      expect(Economy.getTaxRate(z)).toBeGreaterThan(Economy.TAX_RATE)
    }
    Economy.setTaxPolicy(99)
    expect(Economy.getTaxPolicy()).toBe(Economy.MAX_TAX_POLICY)
    Economy.setTaxPolicy(-3)
    expect(Economy.getTaxPolicy()).toBe(Economy.MIN_TAX_POLICY)
  })

  it('records each change on the policy timeline', () => {
    const before = Economy.policyTimeline.length
    Economy.setTaxPolicy(0.5)
    expect(Economy.policyTimeline.length).toBeGreaterThan(before)
  })

  it('resetEconomy returns the policy to 1 and clears the districts', () => {
    Economy.setTaxPolicy(1.8)
    Economy.resetEconomy()
    expect(Economy.getTaxPolicy()).toBe(1)
    expect(Economy.isEconomyInitialised()).toBe(false)
  })
})

describe('read-outs', () => {
  it('projects ten treasury values after the current balance', () => {
    const p = Economy.getTreasuryProjection()
    expect(p).toHaveLength(10)
    expect(p.every(Number.isFinite)).toBe(true)
  })

  it('keeps the walk speed multiplier within 0.7x to 1.2x', () => {
    const m = Economy.getWalkSpeedMultiplier()
    expect(m).toBeGreaterThanOrEqual(0.7)
    expect(m).toBeLessThanOrEqual(1.2)
  })

  it('previews the plots a zoning brush would touch', () => {
    const c = PLOTS[0]
    const preview = Economy.getZoningPreview(c.x, c.z, 1)
    expect(preview.center).toEqual({ x: c.x, z: c.z })
    expect(preview.affectedPlots).toContainEqual({ x: c.x, z: c.z })
    expect(preview.currentZones).toHaveLength(preview.affectedPlots.length)
    expect(Economy.getZoningPreview(c.x, c.z, 0).affectedPlots.length).toBeGreaterThanOrEqual(1)
    expect(Economy.getZoningPreview(1e6, 1e6, 5).affectedPlots).toEqual([])
  })

  it('returns demand markers as a copy', () => {
    for (let i = 0; i < 5; i++) Economy.tickEconomy()
    const markers = Economy.getDemandMarkers()
    expect(markers).toEqual(Economy.demandMarkers)
    markers.push({ plotIndex: -1, zoneType: 'residential', demand: 1 })
    expect(Economy.demandMarkers.some((m) => m.plotIndex === -1)).toBe(false)
  })

  it('maps every building to health, occupancy and roughness in 0..1', () => {
    const map = Economy.getBuildingHealthMap()
    const ids = Object.keys(world.buildings)
    expect(Object.keys(map).sort()).toEqual([...ids].sort())
    for (const h of Object.values(map)) {
      for (const v of [h.health, h.occupancy, h.roughness]) {
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
      }
    }
  })

  it('gathers treasury, projection, demand, mood, policy and coverage in one state', () => {
    const s = Economy.getEconomicState()
    expect(s.treasury).toBe(Economy.getTreasury())
    expect(s.treasuryProjection).toHaveLength(10)
    expect(s.mood).toBeGreaterThanOrEqual(0)
    expect(s.mood).toBeLessThanOrEqual(1)
    expect(s.taxPolicy).toBe(1)
    expect(s.servicesCoverage).toBeGreaterThanOrEqual(0)
    expect(s.servicesCoverage).toBeLessThanOrEqual(1)
  })
})
