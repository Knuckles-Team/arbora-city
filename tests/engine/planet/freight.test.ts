// spec: CITY-WORLD-R126
import { it, expect } from 'vitest'
import { createSettlement, getSettlementLayout, makeSettlementSite, parseSettlement, recommendSettlement } from '../../../src/engine/planet/settlement.js'
import { generateStarterSystem } from '../../../src/engine/planet/starter-world.js'
import { order } from '../../../src/engine/planet/first-settlement.js'
import { buildRegion } from '../../../src/engine/planet/region.js'
import { dispatch, freightStep, quote, settleDay } from '../../../src/engine/planet/freight.js'

it('freight_replays', () => {
  const world=generateStarterSystem(42)
  const start=createSettlement(world,recommendSettlement(world,'inland')!)
  const home=order(start,'road')
  const address=home.planetId+'/'+home.direction.map(n=>n.toFixed(6)).join('/')
  const cities=buildRegion(address,getSettlementLayout(home).streets,makeSettlementSite(world,home.direction).elevationAt)
  const city=cities[0]
  const offer=quote(home,city,'import')
  expect(offer.cost).toBe(Math.ceil(city.length/100))
  expect(offer.days).toBe(Math.max(2,Math.ceil(city.length/170)))
  expect(()=>dispatch(start,cities,city.id,'import')).toThrow('INVALID_FREIGHT_EVENT')
  expect(()=>dispatch(home,cities,'missing','export')).toThrow('INVALID_FREIGHT_EVENT')
  expect(()=>dispatch({...home,economy:{...home.economy,treasury:60}},cities,city.id,'import')).toThrow('INVALID_FREIGHT_EVENT')
  expect(()=>dispatch({...home,economy:{...home.economy,food:11}},cities,city.id,'export')).toThrow('INVALID_FREIGHT_EVENT')
  for (const direction of ['import','export'] as const) {
    const loaded=dispatch(home,cities,city.id,direction)
    expect(loaded.freight!.phase).toBe('loaded')
    expect(loaded.economy.food).toBe(home.economy.food-(direction==='export'?12:0))
    expect(loaded.economy.treasury).toBe(home.economy.treasury-offer.cost-(direction==='import'?offer.price*12:0))
    expect(()=>dispatch(loaded,cities,city.id,direction)).toThrow('INVALID_FREIGHT_EVENT')
    let state=order(loaded,'step')
    expect(state.freight!.phase).toBe('transit')
    expect(parseSettlement(world,JSON.stringify(state))).toEqual(state)
    const bad=JSON.parse(JSON.stringify(state))
    bad.freight.price=9000
    expect(parseSettlement(world,JSON.stringify(bad))).toBeUndefined()
    for(let day=1;day<offer.days-1;day++) state=order(state,'step')
    const done=settleDay(state)
    expect(done.freight!.phase).toBe('delivered')
    expect(done.economy.food-state.economy.food).toBe(direction==='import'?12:0)
    expect(done.economy.treasury-state.economy.treasury).toBe(direction==='export'?done.freight!.price*12:0)
    expect(settleDay(done).economy).toEqual(done.economy)
    expect(order(order(loaded,'run'),'tick').freight).toEqual(order(loaded,'step').freight)
  }
  expect(freightStep('delivered','dispatch')).toBe('loaded')
  expect(()=>freightStep('idle','arrive')).toThrow('INVALID_FREIGHT_EVENT')
})
