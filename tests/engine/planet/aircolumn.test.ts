// spec: CITY-PLANET-R018
import { it, expect } from 'vitest'
import { column,exposure,inspect } from '../../../src/engine/planet/aircolumn.js'
import { generateStarterSystem } from '../../../src/engine/planet/starter-world.js'
it('aircolumn_replays',()=>{
  const profiles=generateStarterSystem(42).planets.map(column)
  const a=profiles[1]
  expect(a.scale).toBeGreaterThan(3000)
  expect(a.activity).toBe(profiles[0].activity)
  expect(a.scale).not.toBe(profiles[0].scale)
  expect(exposure(a,a.body.phase+Math.PI)).toBe(0)
  expect(exposure(a,a.body.phase)).toBeCloseTo(4*exposure({...a,au:a.au*2},a.body.phase))
  expect(()=>inspect('closed','switch')).toThrow()
})
