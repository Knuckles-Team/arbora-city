import { describe, expect, it } from 'vitest'
import { createSettlement, makeSettlementSite, parseSettlement, recommendSettlement, validateSettlement } from '../../../src/engine/planet/settlement.js'
import { generateStarterSystem, terrainHeight } from '../../../src/engine/planet/starter-world.js'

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
})
