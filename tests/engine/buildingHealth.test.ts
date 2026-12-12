/**
 * @file buildingHealth.test.ts
 * @description Economic-health tint and demand markers (CITY-WORLD-R102.1, R101.1).
 */
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { FLEET_SNAPSHOT, fleetToConnectors } from '../../src/engine/core/ecosystem'
import { clearEconomy, demandMarkers, getBuildingHealthMap, initEconomy, setServiceBudget, tickEconomy } from '../../src/engine/core/economy'
import { createBuildings, healthTint } from '../../src/engine/core/render3d/buildings'
import { occupancyMultiplier } from '../../src/engine/core/render3d/windowEmissive'
import { buildCityCore, isMesh } from '../../src/engine/core/render3d/scene'
import { initSim, resetSim, world } from '../../src/engine/core/sim'
import { stepCity } from '../../src/engine/runtime/cityRun'
import { mulberry32 } from '../../src/engine/core/prng'

function wallMaterials(scene: THREE.Scene): THREE.MeshStandardMaterial[] {
  const out: THREE.MeshStandardMaterial[] = []
  scene.traverse((o) => {
    if (!isMesh(o)) return
    const m = o.material
    if (!Array.isArray(m) && m instanceof THREE.MeshStandardMaterial && m.side === THREE.DoubleSide && m.emissiveMap)
      out.push(m)
  })
  return out
}

describe('wall tint (R102.1)', () => {
  // spec: CITY-WORLD-R102.1
  it('tints once as a multiplier on the archetype colour and never overwrites per frame', () => {
    resetSim()
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    const scene = new THREE.Scene()
    buildCityCore(scene)
    const api = createBuildings(scene, world, null)
    api.syncBuildings()
    const walls = wallMaterials(scene)
    expect(walls.length).toBeGreaterThan(0)
    const base = walls.map((m) => m.color.clone())
    for (const b of Object.values(world.buildings)) b.economicHealth = 0.5
    api.update(0.016, 0)
    // Walls that belong to a building take the tint; scenery walls keep their colour.
    const tinted = walls.flatMap((m, i) => {
      const expected = base[i].clone().multiplyScalar(healthTint(0.5))
      const isTinted = Math.abs(m.color.r - expected.r) < 1e-4 && Math.abs(m.color.g - expected.g) < 1e-4
      const isBase = Math.abs(m.color.r - base[i].r) < 1e-4 && Math.abs(m.color.g - base[i].g) < 1e-4
      expect(isTinted || isBase).toBe(true)
      return isTinted && !isBase ? [i] : []
    })
    expect(tinted.length).toBeGreaterThan(0)
    const probe = tinted[0]
    // An unchanged health is not re-applied: a colour set elsewhere survives the next frame.
    walls[probe].color.setHex(0xff0000)
    api.update(0.016, 0)
    expect(walls[probe].color.getHex()).toBe(0xff0000)
    // A changed health tints again from the archetype colour, not from the last tint.
    for (const b of Object.values(world.buildings)) b.economicHealth = 1
    api.update(0.016, 0)
    expect(walls[probe].color.r).toBeCloseTo(base[probe].r)
  })
})

describe('demand markers (R101.1)', () => {
  // spec: CITY-WORLD-R101.1
  it('are rebuilt each economy tick, never accumulated', () => {
    resetSim()
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    demandMarkers.push({ plotIndex: -1, zoneType: 'residential', demand: 9 })
    tickEconomy()
    expect(demandMarkers.some((marker) => marker.plotIndex === -1)).toBe(false)
    const first = demandMarkers.length
    for (let i = 0; i < 20; i++) tickEconomy()
    expect(demandMarkers.length).toBeLessThanOrEqual(Math.max(first, world.plots.length * 3))
  })
})

describe('occupancy lifecycle (R103)', () => {
  // spec: CITY-WORLD-R103
  it('occupancy_lifecycle', () => {
    // The window-emissive multiplier for every lifecycle state (R066).
    expect(occupancyMultiplier('vacant')).toBe(0)
    expect(occupancyMultiplier('construction')).toBe(0.3)
    expect(occupancyMultiplier('new')).toBe(0.7)
    expect(occupancyMultiplier('mature')).toBe(1)
    expect(occupancyMultiplier('declining')).toBe(0.3)
    expect(occupancyMultiplier('abandoned')).toBe(0)
    expect(occupancyMultiplier(undefined)).toBe(1) // unknown states read as mature

    // The economy's health map mirrors the same lifecycle (R102).
    resetSim()
    initSim(fleetToConnectors(FLEET_SNAPSHOT))
    const target = Object.values(world.buildings)[0]
    const occupancyFor = (state: 'new' | 'mature' | 'declining' | 'abandoned'): number => {
      target.occupancyState = state
      return getBuildingHealthMap()[target.id].occupancy
    }
    expect(occupancyFor('new')).toBe(0.6)
    expect(occupancyFor('mature')).toBe(1)
    expect(occupancyFor('declining')).toBe(0.4)
    expect(occupancyFor('abandoned')).toBe(0)

    // Under-funding walks the building down its lifecycle: the gate holds
    // for 5 ticks, then health erodes 0.005 × dtReal per frame and the
    // occupancy state follows it through declining into abandoned.
    clearEconomy()
    initEconomy(mulberry32(42))
    setServiceBudget('fire', 0)
    target.role = 'fire'
    target.economicHealth = 0.36
    target.occupancyState = 'new'
    const health = (): number => target.economicHealth ?? 0

    for (let i = 0; i < 4; i++) stepCity(1, 0.5)
    expect(target.occupancyState).toBe('new') // the 5-tick gate holds
    expect(health()).toBe(0.36)

    for (let i = 0; i < 6; i++) stepCity(1, 0.5)
    expect(health()).toBeLessThan(0.35)
    expect(target.occupancyState).toBe('declining')

    for (let i = 0; i < 80; i++) stepCity(1, 0.5)
    expect(health()).toBeLessThan(0.2)
    expect(target.occupancyState).toBe('abandoned')
  })
})
