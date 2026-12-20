// spec: CITY-PLANET-R016
import { it, expect } from 'vitest'
import { drainGlobe, drainageStep } from '../../../src/engine/planet/drainage.js'
import type { Vec3 } from '../../../src/engine/planet/coordinates.js'

it('drainage_replays', () => {
  const sample = ([x,y,z]:Vec3) => x < -.8 ? -10 : x > .8 ? 4 : 100 + y*10 + z
  const basin = drainGlobe(sample,12)
  expect(basin.positions.length).toBe(6*12*12+2)
  expect(basin.depth.some(v=>v>50)).toBe(true)
  expect(basin.down).toEqual(drainGlobe(sample,12).down)
  for (const map of [basin,drainGlobe(()=>4,12),drainGlobe(()=>-1,12)]) {
    let total=0
    for(let i=0;i<map.down.length;i++) {
      const next=map.down[i]
      if(next<0) total+=map.flow[i]
      else {
        expect(map.level[next]).toBeLessThanOrEqual(map.level[i])
        // The sea receives runoff but contributes no land input of its own.
        expect(map.flow[next]).toBeGreaterThanOrEqual(map.flow[i]+Number(map.elevation[next]>0))
        expect(map.outlet[i]).toBe(map.outlet[next])
      }
    }
    expect(total).toBe(map.elevation.filter(h=>h>0).length)
  }
  expect(drainageStep('idle','survey')).toBe('sampling')
  expect(drainageStep('sampling','ready')).toBe('visible')
  expect(drainageStep('visible','toggle')).toBe('hidden')
  expect(drainageStep('hidden','toggle')).toBe('visible')
  expect(()=>drainageStep('idle','toggle')).toThrow('INVALID_DRAINAGE_EVENT')
})
