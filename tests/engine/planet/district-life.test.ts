// spec: CITY-RENDER-R017
import { expect, it } from 'vitest'
import { buildingStage, journey } from '../../../src/engine/planet/district-life.js'

it('district_life', () => {
  expect([0,2,8,10,12,18].map(t => journey(t,8,2))).toEqual(['outbound','outbound','visiting','returning','returning','home'])
  expect(journey(20,8,2)).toBe('outbound')
  expect(() => journey(-1,8,2)).toThrow('INVALID_LIFE_EVENT')
  expect([0,2,9].map(t => buildingStage(t))).toEqual(['foundation','frame','occupied'])
  expect(() => buildingStage(-1)).toThrow('INVALID_LIFE_EVENT')
})
