// spec: CITY-RENDER-R015
import { it, expect } from 'vitest'
import { regionalStyle, climates } from '../../../src/engine/planet/district-biome.js'

it('district_biome', () => {
  const survey = (y: number, h: number, coast: boolean, moisture = .7) =>
    regionalStyle('survey', y, h, coast, moisture)
  expect(survey(.81, 0, false)).toBe('alpine')
  expect(survey(.4, 1900, true)).toBe('alpine')
  expect(survey(.5, 0, true)).toBe('maritime')
  expect(survey(.1, 400, false, .15)).toBe('dry')
  expect(survey(.3, 200, false)).toBe('temperate')
  for (const style of Object.keys(climates) as (keyof typeof climates)[]) {
    expect(() => regionalStyle(style, .1, 5, true, .3)).toThrow('INVALID_BIOME_EVENT')
  }
})
