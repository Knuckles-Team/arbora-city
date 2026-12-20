// spec: CITY-RENDER-R013
import { expect, it } from 'vitest'
import { grove, viewTransition } from '../../src/embed/district-scenery.js'

it('district_scenery_replays', () => {
  const trees = grove('seed42')
  expect(trees).toEqual(grove('seed42'))
  expect(trees).not.toEqual(grove('seed43'))
  expect(trees.length).toBeGreaterThan(300)
  expect(trees.length).toBeLessThanOrEqual(620)
  expect(trees.every(t => Math.max(Math.abs(t.x), Math.abs(t.z)) >= 126)).toBe(true)
  expect(viewTransition('controls', 'toggle')).toBe('photograph')
  expect(viewTransition('photograph', 'toggle')).toBe('controls')
  expect(viewTransition('photograph', 'escape')).toBe('controls')
  expect(() => viewTransition('controls', 'escape')).toThrow('INVALID_VIEW_EVENT')
})
