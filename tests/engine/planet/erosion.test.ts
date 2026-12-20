// spec: CITY-PLANET-R017
import { it, expect } from 'vitest'
import { erode,reliefStep } from '../../../src/engine/planet/erosion.js'
import { drainGlobe } from '../../../src/engine/planet/drainage.js'
it('erosion_replays',()=>{
  const map=drainGlobe(p=>p[1]*900+p[0]*500,12)
  const out=erode(map,6371000)
  expect(out.removed).toBeGreaterThan(0)
  expect((out.deposited+out.exported)/out.removed).toBeCloseTo(1,10)
  expect(out.next.elevation).toEqual(erode(map,6371000).next.elevation)
  expect(out.next.elevation).not.toEqual(map.elevation)
  expect(()=>reliefStep('baseline','finish')).toThrow()
})
