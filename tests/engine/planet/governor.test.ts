import { generateGalaxy } from '../../../src/engine/galaxy/catalog.js'
import { describe, expect, it } from 'vitest'
import { scoreGovernor } from '../../../src/engine/planet/governor.js'
import { expansionLots, initialSettlementEconomy, tickSettlementEconomy } from '../../../src/engine/planet/settlement-economy.js'
import { createSettlement, getSettlementLayout, parseSettlement, recommendSettlement } from '../../../src/engine/planet/settlement.js'
import { generateStarterSystem } from '../../../src/engine/planet/starter-world.js'

describe('settlement governor', () => {
  it('assigns different priorities when local needs change', () => {
    const pressures = { foodPressure: .9, housingPressure: .3, jobPressure: .2, reservePressure: 0, labourAvailable: .5, growth: .8 }
    const outputs = new Uint8Array(4)
    scoreGovernor(pressures, outputs, 'neural')
    expect(outputs[0]).toBe(Math.max(...outputs))
    scoreGovernor({ ...pressures, foodPressure: .05, jobPressure: .95 }, outputs, 'neural')
    expect(outputs[2]).toBe(Math.max(...outputs))
  })

  it('grows or holds only within its own population, budget and lot bounds', () => {
    let city = initialSettlementEconomy()
    const stressed = { ...city, treasury: 0, food: 0 }
    expect(tickSettlementEconomy(stressed, 'neural').builds).toEqual([])
    expect(stressed.day).toBe(0)
    for (let i = 0; i < 40; i++) city = tickSettlementEconomy(city, 'neural')
    expect(city.day).toBe(0)
    expect(city.builds.length).toBeGreaterThan(1)
    expect(city.builds.length).toBeLessThanOrEqual(expansionLots)
    expect(city.treasury).toBeGreaterThanOrEqual(0)
    expect(city.food).toBeGreaterThanOrEqual(0)
  })

  it('seeds the starting city and retains the independently changed save', () => {
    function founding(seed: number) {
      const system = generateStarterSystem(seed)
      const site = recommendSettlement(system, 'inland')!
      return { system, record: createSettlement(system, site) }
    }
    const home = generateGalaxy(42).stars[0]
    expect(generateGalaxy(42).stars[0]).toEqual(home)
    expect(generateGalaxy(402).stars[0].positionLy).not.toEqual(home.positionLy)
    const { system, record } = founding(42)
    expect(getSettlementLayout(record)).toEqual(getSettlementLayout(founding(42).record))
    expect(getSettlementLayout(record)).not.toEqual(getSettlementLayout(founding(43).record))
    const evolved = { ...record, economy: tickSettlementEconomy(record.economy, 'neural') }
    expect(parseSettlement(system, JSON.stringify(evolved))).toEqual(evolved)
    expect(founding(42).record.economy.day).toBe(0)
  })
})
