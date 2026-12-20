// spec: CITY-WORLD-R123
import { expect, it } from 'vitest'
import { rollMap } from '../../src/embed/map-selection.js'

it('map_selection_replays', () => {
  expect(rollMap('ready', 42, 57)).toEqual({ state: 'navigating', seed: 57 })
  expect(rollMap('ready', 42, 42).seed).toBe(43)
  expect(rollMap('ready', 0xffffffff, 0xffffffff).seed).toBe(0)
  expect(() => rollMap('navigating', 42, 1)).toThrow('INVALID_MAP_EVENT')
})
