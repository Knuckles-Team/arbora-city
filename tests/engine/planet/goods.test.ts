// spec: CITY-WORLD-R128
import { it, expect } from 'vitest'
import { createSettlement, getSettlementLayout, makeSettlementSite, parseSettlement, recommendSettlement } from '../../../src/engine/planet/settlement.js'
import { generateStarterSystem } from '../../../src/engine/planet/starter-world.js'
import { order } from '../../../src/engine/planet/first-settlement.js'
import { buildRegion } from '../../../src/engine/planet/region.js'
import { dispatch,settleDay } from '../../../src/engine/planet/freight.js'

it('goods_replays', () => {
  const world=generateStarterSystem(42)
  const start=createSettlement(world,recommendSettlement(world,'inland')!)
  const home=order(start,'road')
  const address=home.planetId+'/'+home.direction.map(n=>n.toFixed(6)).join('/')
  const cities=buildRegion(address,getSettlementLayout(home).streets,makeSettlementSite(world,home.direction).elevationAt)
  const id=cities[0].id
  expect(()=>dispatch(home,cities,id,'export','machinery')).toThrow()
  const out=dispatch(home,cities,id,'export','timber')
  expect(out.stores!.timber).toBe(8)
  let incoming=dispatch(home,cities,id,'import','machinery')
  expect(parseSettlement(world,JSON.stringify(incoming))).toEqual(incoming)
  for(let i=0;i<incoming.freight!.days-1;i++) incoming=order(incoming,'step')
  expect(settleDay(incoming).stores!.machinery-incoming.stores!.machinery).toBe(4)
  const bad=JSON.parse(JSON.stringify(incoming))
  bad.freight.good='unknown'
  expect(parseSettlement(world,JSON.stringify(bad))).toBeUndefined()
})
