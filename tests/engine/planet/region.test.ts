// spec: CITY-WORLD-R125
import { expect, it } from 'vitest'
import { buildRegion, regionStep } from '../../../src/engine/planet/region.js'
import { streetPlan } from '../../../src/engine/planet/district-roads.js'

it('region_replays', () => {
  const streets = streetPlan(42,0,true).edges
  const make = (id: string) => buildRegion(id, streets, () => 20)
  const cities = make('earth')
  expect(cities).toEqual(make('earth'))
  expect(cities).not.toEqual(make('mars'))
  expect(cities.length).toBe(4)
  expect(buildRegion('ocean',streets,()=>-1)).toEqual([])
  expect(buildRegion('cliff',streets,(x,z)=>1+Math.hypot(x,z))).toEqual([])
  for (const city of cities) {
    expect(streets.flat()).toContainEqual(city.route[0])
    expect(city.route.at(-1)).toEqual(city.center)
    expect(city.length).toBeGreaterThan(200)
    expect(city.blocks.length).toBeGreaterThan(60)
  }
  expect(regionStep('isolated','connect')).toBe('regional')
  expect(regionStep('regional','inspect')).toBe('city')
  expect(regionStep('city','inspect')).toBe('city')
  expect(regionStep('city','return')).toBe('regional')
  expect(()=>regionStep('isolated','inspect')).toThrow('INVALID_REGION_EVENT')
})
