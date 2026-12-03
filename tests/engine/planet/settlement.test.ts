import { describe, expect, it } from 'vitest'
import { createSettlement, makeSettlementSite, parseSettlement, recommendSettlement, validateSettlement } from '../../../src/engine/planet/settlement.js'
import { generateStarterSystem, terrainHeight } from '../../../src/engine/planet/starter-world.js'
import { createSettlementWalker } from '../../../src/engine/planet/settlement-walk.js'

describe('settlement geography', () => {
  const world = generateStarterSystem(42)

  it('offers viable coastal and inland footprints with stable coordinates', () => {
    const coastal = recommendSettlement(world, 'coastal')!
    const inland = recommendSettlement(world, 'inland')!
    expect(coastal).not.toEqual(inland)
    expect(validateSettlement(world, coastal)).toBeNull()
    expect(validateSettlement(world, inland)).toBeNull()
    const record = createSettlement(world, inland)
    expect(parseSettlement(world, JSON.stringify(record))).toEqual(record)
    expect(parseSettlement(generateStarterSystem(43), JSON.stringify(record))).toBeUndefined()
  })

  it('drapes a road sample to the selected planet radius and elevation', () => {
    const direction = recommendSettlement(world, 'inland')!
    const site = makeSettlementSite(world, direction)
    const point = site.frame.toBody(site.localSurfaceAt(78, 32))
    const radius = Math.hypot(...point)
    const normal = [point[0] / radius, point[1] / radius, point[2] / radius] as const
    expect(radius - world.home.radiusM).toBeCloseTo(terrainHeight(normal, world.terrainPhase), 6)
  })

  it('walks through the civic doorway, stops at the back wall, and restores the interior pose', () => {
    const record = createSettlement(world, recommendSettlement(world, 'inland')!)
    const walker = createSettlementWalker(record)
    expect(walker.inside).toBe(false)
    for (let step = 0; step < 160; step++) walker.move(1, 0, .05)
    expect(walker.inside).toBe(true)
    const rearEdge = walker.hall.anchor[1] - walker.entrance.facing * walker.hall.depth / 2
    const clearance = (walker.pose.south - rearEdge) * walker.entrance.facing
    expect(clearance).toBeGreaterThanOrEqual(.4)
    expect(clearance).toBeLessThan(.56)
    expect(createSettlementWalker(record, walker.pose).pose).toEqual(walker.pose)
    for (let step = 0; step < 110; step++) walker.move(-1, 0, .05)
    expect(walker.inside).toBe(false)
  })
})
