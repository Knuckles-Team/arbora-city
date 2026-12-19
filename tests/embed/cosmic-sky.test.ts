// spec: CITY-RENDER-R014
import { expect, it } from 'vitest'
import { LIGHT_YEAR_M as ly } from '../../src/engine/galaxy/catalog.js'
import { bakeNebula, skyTransition, localEmission, atlasGlow } from '../../src/embed/nebula-texture.js'

it('cosmic_sky_replays', () => {
  for (const from of ['air', 'local', 'deep'] as const) {
    expect(skyTransition(from, 179999)).toBe('air')
    expect(skyTransition(from, 180000)).toBe('local')
    expect(skyTransition(from, 1000 * ly)).toBe('deep')
    for (const d of [0, -1, NaN, Infinity]) expect(() => skyTransition(from, d)).toThrow('INVALID_SKY_DISTANCE')
  }
  expect(localEmission(.1 * ly)).toBe(1)
  expect(localEmission(10 * ly)).toBeCloseTo(.5)
  expect(localEmission(1000 * ly)).toBe(0)
  expect(atlasGlow(500 * ly)).toBe(0)
  expect(atlasGlow(12000 * ly)).toBe(1)
  const sky = bakeNebula(42, 512, 256)
  const replay = bakeNebula(42, 512, 256)
  expect(sky.every((x, i) => x === replay[i])).toBe(true)
  const other = bakeNebula(43, 512, 256)
  expect(sky.some((v, i) => i % 4 === 3 && v !== other[i])).toBe(true)
  let across = 0, adjacent = 0
  for (let y = 0; y < 256; y++) {
    const i = y * 512 * 4
    across += Math.abs(sky[i] - sky[i + 511 * 4])
    adjacent += Math.abs(sky[i] - sky[i + 4])
  }
  expect(across).toBeLessThan(adjacent * 2)
})
