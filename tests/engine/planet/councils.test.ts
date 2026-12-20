// spec: CITY-WORLD-R127
import { it, expect } from 'vitest'
import { createSettlement, getSettlementLayout, makeSettlementSite, parseSettlement, recommendSettlement } from '../../../src/engine/planet/settlement.js'
import { generateStarterSystem } from '../../../src/engine/planet/starter-world.js'
import { order } from '../../../src/engine/planet/first-settlement.js'
import { buildRegion } from '../../../src/engine/planet/region.js'
import { connect } from '../../../src/engine/planet/councils.js'
import { dispatch } from '../../../src/engine/planet/freight.js'

it('councils_replays', () => {
  const world=generateStarterSystem(42)
  const start=createSettlement(world,recommendSettlement(world,'inland')!)
  const home=order(start,'road')
  const address=home.planetId+'/'+home.direction.map(n=>n.toFixed(6)).join('/')
  const cities=buildRegion(address,getSettlementLayout(home).streets,makeSettlementSite(world,home.direction).elevationAt)
  connect(home,cities)
  const town=home.councils![0]
  town.mandate='conservation'
  const loaded=dispatch(home,cities,town.id,'import')
  expect(loaded.councils![0].food).toBe(town.food-12)
  const next=order(loaded,'step')
  expect(next.councils![0].population).toBe(town.population)
  expect(next.councils![0].credits).not.toBe(town.credits)
  expect(parseSettlement(world,JSON.stringify(next))).toEqual(next)
  next.councils![0].capacity=0
  expect(parseSettlement(world,JSON.stringify(next))).toBeUndefined()
})
