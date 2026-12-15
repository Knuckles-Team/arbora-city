/**
 * @file placement.test.ts
 * @description CITY-MAPPING-R005.3 and CITY-MAPPING-R005.4: the city-facing
 * placement entry gives one lot per entity within the exact bound on small
 * instances, places 10,000 entities within 30 s, and adding one entity at a
 * time moves only a bounded fraction of the placed city.
 */
// spec: CITY-MAPPING-R005.3, CITY-MAPPING-R005.4
import { describe, expect, it } from 'vitest'
import { createGenerator } from '../../../src/engine/core/prng'
import { placeEntities } from '../../../src/engine/mapping/placement'
import type { PlacementEntity, LotGrid, PlacementResult } from '../../../src/engine/mapping/placement'

/** The brute-force optimum of n points on the lattice cells of a full grid, with branch pruning. */
function bruteOptimum(points: readonly (readonly [number, number])[], cols: number, rows: number): number {
  const n = points.length
  let best = Number.POSITIVE_INFINITY
  const used = new Uint8Array(cols * rows)
  function rec(i: number, acc: number): void {
    if (acc >= best) return
    if (i === n) {
      best = acc
      return
    }
    const [px, py] = points[i]
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lot = r * cols + c
        if (used[lot]) continue
        used[lot] = 1
        const dx = px - c
        const dy = py - r
        rec(i + 1, acc + dx * dx + dy * dy)
        used[lot] = 0
      }
    }
  }
  rec(0, 0)
  return best
}

/** Seeded text entities from a token vocabulary. */
function seededTextEntities(count: number, seed: number, vocabulary: readonly string[], tokensPerText: number): PlacementEntity[] {
  const rng = createGenerator(seed)
  const entities: PlacementEntity[] = []
  for (let i = 0; i < count; i++) {
    const parts: string[] = []
    for (let t = 0; t < tokensPerText; t++) parts.push(vocabulary[Math.floor(rng.draw() * vocabulary.length)])
    entities.push({ text: parts.join(' ') })
  }
  return entities
}

const VOCABULARY = [
  'treasury', 'credential', 'secret', 'management', 'vault', 'ledger', 'reserve', 'audit',
  'port', 'container', 'orchestration', 'workload', 'node', 'image', 'runtime', 'quota',
  'library', 'search', 'index', 'query', 'research', 'paper', 'archive', 'catalog',
  'garden', 'perennial', 'flower', 'soil', 'compost', 'seedling', 'mulch', 'sprout',
  'compiler', 'lexer', 'parser', 'syntax', 'tree', 'semantic', 'abstract', 'token',
] as const

describe('the city-facing placement entry', () => {
  // spec: CITY-MAPPING-R005.3
  it('place_entities_gives_one_lot_each_within_the_exact_bound', () => {
    // Small instances whose explicit embeddings fill the grid span: the bbox
    // normalisation is the identity, so the brute force is the true optimum.
    const instances: Array<{ grid: LotGrid; points: (readonly [number, number])[] }> = [
      { grid: { cols: 3, rows: 3 }, points: [[0, 0], [2, 2], [1, 0], [0, 2]] },
      { grid: { cols: 4, rows: 4 }, points: [[0, 0], [3, 3], [1, 1], [2, 0], [0, 3]] },
      { grid: { cols: 5, rows: 5 }, points: [[0, 0], [4, 4], [2, 1], [3, 0], [1, 4]] },
    ]
    for (const { grid, points } of instances) {
      const entities: PlacementEntity[] = points.map(([x, y]) => ({ embedding: [x, y] }))
      const res = placeEntities(entities, grid)
      const opt = bruteOptimum(points, grid.cols, grid.rows)
      expect(Math.abs(res.cost - opt)).toBeLessThanOrEqual(1e-9)
      const seen = new Set<number>()
      for (let i = 0; i < points.length; i++) {
        const lot = res.lotOf[i]
        expect(lot).toBeGreaterThanOrEqual(0)
        expect(lot).toBeLessThan(grid.cols * grid.rows)
        seen.add(lot)
      }
      expect(seen.size).toBe(points.length)
    }

    // 30 text entities on a 10×10 grid place injectively.
    const surplus = placeEntities(seededTextEntities(30, 77, VOCABULARY, 4), { cols: 10, rows: 10 })
    expect(new Set(surplus.lotOf).size).toBe(30)

    // Zero entities give an empty assignment and cost 0.
    const empty = placeEntities([], { cols: 10, rows: 10 })
    expect(empty.lotOf.length).toBe(0)
    expect(empty.cost).toBe(0)

    // A bad embedding refuses EMBEDDING_SHAPE; overflow refuses LOT_OVERFLOW.
    expect(() => placeEntities([{ embedding: [1, 2, 3] }], { cols: 10, rows: 10 })).toThrow(/EMBEDDING_SHAPE/)
    expect(() => placeEntities(seededTextEntities(101, 3, VOCABULARY, 4), { cols: 10, rows: 10 })).toThrow(/LOT_OVERFLOW/)
  })

  // spec: CITY-MAPPING-R005.3
  it(
    'place_entities_finishes_ten_thousand_entities_within_budget',
    () => {
      const entities = seededTextEntities(10_000, 42, VOCABULARY, 5)
      const grid: LotGrid = { cols: 100, rows: 100 }
      const start = process.hrtime.bigint()
      const res = placeEntities(entities, grid)
      const elapsedS = Number(process.hrtime.bigint() - start) / 1e9
      expect(elapsedS).toBeLessThanOrEqual(30)
      const seen = new Set<number>()
      for (let i = 0; i < entities.length; i++) {
        const lot = res.lotOf[i]
        expect(lot).toBeGreaterThanOrEqual(0)
        expect(lot).toBeLessThan(grid.cols * grid.rows)
        seen.add(lot)
      }
      expect(seen.size).toBe(entities.length)
    },
    120_000,
  )

  // spec: CITY-MAPPING-R005.4
  it('adding_one_entity_moves_only_a_bounded_fraction', () => {
    const cols = 16
    const rows = 16
    const grid: LotGrid = { cols, rows }
    const base = seededTextEntities(200, 9, VOCABULARY, 8)
    const grown = [...base]
    const addRng = createGenerator(100)
    const basePlaced = placeEntities(base, grid)

    let worstChebyshev = 0
    let last: PlacementResult | null = null
    let prev = basePlaced.lotOf
    for (let step = 0; step < 20; step++) {
      const parts: string[] = []
      for (let t = 0; t < 8; t++) parts.push(VOCABULARY[Math.floor(addRng.draw() * VOCABULARY.length)])
      grown.push({ text: parts.join(' ') })
      const res = placeEntities(grown, grid)

      // Every step stays an injective assignment on usable lots.
      expect(res.lotOf.length).toBe(grown.length)
      const seen = new Set<number>()
      for (let i = 0; i < grown.length; i++) {
        expect(res.lotOf[i]).toBeGreaterThanOrEqual(0)
        expect(res.lotOf[i]).toBeLessThan(cols * rows)
        seen.add(res.lotOf[i])
      }
      expect(seen.size).toBe(grown.length)

      // No step moves more than 50 of the 200 existing entities to another
      // lot, and no moved entity changes lot by more than 2 in Chebyshev
      // distance: each step compares with the placement before the step.
      let moved = 0
      for (let i = 0; i < 200; i++) {
        const before = prev[i]
        const after = res.lotOf[i]
        if (before === after) continue
        moved++
        const chebyshev = Math.max(Math.abs((after % cols) - (before % cols)), Math.abs(((after / cols) | 0) - ((before / cols) | 0)))
        if (chebyshev > worstChebyshev) worstChebyshev = chebyshev
      }
      expect(moved).toBeLessThanOrEqual(50)
      expect(worstChebyshev).toBeLessThanOrEqual(2)
      prev = res.lotOf
      last = res
    }

    // Re-running the final step gives the identical assignment.
    expect(last).not.toBeNull()
    const again = placeEntities(grown, grid)
    expect(Array.from(again.lotOf)).toEqual(Array.from(last!.lotOf))
  })
})
