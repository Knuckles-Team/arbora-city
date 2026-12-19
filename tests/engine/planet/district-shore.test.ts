// spec: CITY-RENDER-R016
import { expect, it } from 'vitest'
import { catchment, shoreStep } from '../../../src/engine/planet/district-shore.js'
import { streetPlan } from '../../../src/engine/planet/district-roads.js'

it('district_shore', () => {
  expect(shoreStep('bank','enter')).toBe('bridge')
  expect(shoreStep('bridge','leave')).toBe('bank')
  expect(() => shoreStep('bank','leave')).toThrow('INVALID_SHORE_EVENT')
  for (let seed = 0; seed < 32; seed++) {
    const basin = catchment(streetPlan(seed, seed % 4, true).edges, seed)
    expect(basin.blocked(-70, basin.mid(-70))).toBe(true)
    expect(basin.blocked(basin.bridgeX, basin.mid(basin.bridgeX))).toBe(false)
    expect(basin.blocked(-30, 70)).toBe(false)
    expect(basin.width(-70)).toBeGreaterThan(12)
  }
})
