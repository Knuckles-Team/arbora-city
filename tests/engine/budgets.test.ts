/**
 * @file budgets.test.ts
 * @description The load, chunk and audio budgets are a gate
 * (CITY-PERF-R008 amendment 2026-11-20).
 */
// spec: CITY-PERF-R008
import { statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BUDGETS, chunkBreaches, chunkCost } from '../../src/engine/core/budgets'
import { BUNDLED_FACTS, type GraphFacts } from '../../src/engine/core/graphFacts'
import { chunksOf, deriveCity } from '../../src/engine/core/growth'
import { KIT_DIR, kitBuilt, readKitLock } from '../support/kit'


function bigFacts(n: number): GraphFacts {
  const nodes = Array.from({ length: n }, (_, i) => ({
    id: `n${i}`,
    cls: 'Agent',
    label: `node ${i}`,
    domain: 'ops',
    weight: 1,
    seq: i,
  }))
  return {
    provenance: 'simulated',
    nodes,
    edges: nodes.slice(1).map((x, i) => ({ id: `e${i}`, from: x.id, to: 'n0', kind: 'uses', weight: 1 })),
    records: [],
  }
}

describe('load_budgets', () => {
  // The kit loads a family only when a placed form needs it (CITY-KIT-R016), so the initial load is what the runtime
  // reads at startup: the catalog, the lock and the imported sources (the shared rig).
  it.skipIf(!kitBuilt)('fits the startup set of the built kit inside the initial-load budget', () => {
    const startup = ['catalog.json', 'assets.lock.json', ...readKitLock().filter((f) => f.source !== undefined).map((f) => f.file)]
    const bytes = startup.reduce((n, f) => n + statSync(join(KIT_DIR, f)).size, 0)
    expect(bytes).toBeLessThanOrEqual(BUDGETS.initialLoadBytes)
  })

  it('keeps every chunk of the bundled graph within the chunk, draw-call and memory caps', () => {
    const city = deriveCity(BUNDLED_FACTS, 1)
    for (const [key, buildings] of chunksOf(city)) {
      const ids = new Set(buildings.map((b) => b.id))
      const roads = city.roads.filter((r) => ids.has(r.from) || ids.has(r.to))
      expect(chunkBreaches(chunkCost({ buildings, roads })), key).toEqual([])
    }
  })

  it('fails the gate for a deliberately oversized chunk', () => {
    const city = deriveCity(bigFacts(3000), 1)
    // The streamed unit stays inside the caps; the whole city sent as one chunk does not.
    for (const b of chunksOf(city).values()) expect(chunkBreaches(chunkCost({ buildings: b, roads: [] }))).toEqual([])
    expect(chunkBreaches(chunkCost({ buildings: city.buildings, roads: city.roads }))).toContain('chunkBytes')
  })
})
