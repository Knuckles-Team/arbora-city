// spec: CITY-WORLD-R124
import { expect, it } from 'vitest'
import { streetPlan, roadStep } from '../../../src/engine/planet/district-roads.js'

it('district_roads', () => {
  expect(roadStep('survey', 'build')).toBe('open')
  expect(roadStep('open', 'extend')).toBe('linked')
  expect(() => roadStep('linked', 'extend')).toThrow('INVALID_ROADS_EVENT')
  const counts = new Set<number>()
  for (let i = 0; i < 64; i++) {
    const plan = streetPlan(i, i % 4, true)
    const edges = plan.edges
    expect(edges).toEqual(streetPlan(i, i % 4, true).edges)
    counts.add(edges.length)
    const seen = new Set(['0,0'])
    for (let j = 0; j < edges.length; j++) for (const [a,b] of edges) {
      if (seen.has(String(a))) seen.add(String(b))
      if (seen.has(String(b))) seen.add(String(a))
    }
    expect(edges.flat().every(p => seen.has(String(p)) && Math.max(...p.map(Math.abs)) < 118)).toBe(true)
    expect(streetPlan(i, i % 4, false).edges.length).toBeLessThan(edges.length)
  }
  expect(counts.size).toBeGreaterThan(3)
})
