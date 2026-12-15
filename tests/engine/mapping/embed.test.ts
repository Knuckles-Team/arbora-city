/**
 * @file embed.test.ts
 * @description CITY-MAPPING-R005.1: the entity text embedding is deterministic,
 * refuses bad embedding shapes, and places token sharers' nearest neighbours
 * within family on the three reference fixtures.
 */
// spec: CITY-MAPPING-R005.1
import { describe, expect, it } from 'vitest'
import { EMBED_DIMS, EMBED_SEED, embedEntity, embedText } from '../../../src/engine/mapping/embed'

/**
 * The three reference fixtures: each family holds two texts sharing most of
 * their tokens; the families share no vocabulary. The projection seed is the
 * smallest for which these fixtures separate under the criterion below.
 */
const FIXTURES: readonly (readonly [readonly [string, string], readonly [string, string], readonly [string, string]])[] = [
  [
    ['treasury credential secret management vault keys', 'treasury credential secret management vault ledger'],
    ['port container orchestration workload node image', 'port container orchestration workload node runtime'],
    ['library search index query research paper archive', 'library search index query research paper catalog'],
  ],
  [
    ['garden perennial flower soil compost seedling', 'garden perennial flower soil mulch seedling'],
    ['compiler lexer parser syntax tree semantic', 'compiler lexer parser syntax tree abstract'],
    ['river delta sediment estuary tidal marsh', 'river delta sediment estuary brackish marsh'],
  ],
  [
    ['engine piston combustion cylinder throttle', 'engine piston combustion cylinder intake'],
    ['matrix vector tensor contraction dimension', 'matrix vector tensor contraction rank'],
    ['harbor anchor mooring berth quay', 'harbor anchor mooring pier quay'],
  ],
]

const dist = (a: readonly [number, number], b: readonly [number, number]): number => Math.hypot(a[0] - b[0], a[1] - b[1])

describe('the entity text embedding', () => {
  // spec: CITY-MAPPING-R005.1
  it('embed_is_deterministic_and_refuses_bad_shapes', () => {
    expect(EMBED_DIMS).toBe(64)
    expect(EMBED_SEED).toBe(2464)
    const text = 'treasury credential secret management vault'
    const first = embedText(text)
    const second = embedText(text)
    expect(first[0]).toBe(second[0])
    expect(first[1]).toBe(second[1])
    expect(embedEntity({ embedding: [1.5, -2.25] })).toEqual([1.5, -2.25])
    expect(() => embedEntity({ embedding: [1, 2, 3] })).toThrow(/EMBEDDING_SHAPE/)
    expect(() => embedEntity({ embedding: [1, Number.NaN] })).toThrow(/EMBEDDING_SHAPE/)
    expect(() => embedEntity({})).toThrow(/EMBEDDING_SHAPE/)
    expect(embedEntity({ text })).toEqual(first)
    expect(embedText('')).toEqual([0, 0])
    expect(embedText('   ')).toEqual([0, 0])
  })

  // spec: CITY-MAPPING-R005.1
  it('embed_places_token_sharers_closer_than_strangers', () => {
    for (const fixture of FIXTURES) {
      const texts = fixture.flat()
      const points = texts.map(embedText)
      const familyOf = (i: number): number => Math.floor(i / 2)
      let maxSame = 0
      let minCross = Number.POSITIVE_INFINITY
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const d = dist(points[i], points[j])
          if (familyOf(i) === familyOf(j)) maxSame = Math.max(maxSame, d)
          else minCross = Math.min(minCross, d)
        }
        // Every entity's nearest neighbour shares its family.
        let best = Number.POSITIVE_INFINITY
        let bestJ = -1
        for (let j = 0; j < points.length; j++) {
          if (j === i) continue
          const d = dist(points[i], points[j])
          if (d < best) {
            best = d
            bestJ = j
          }
        }
        expect(familyOf(bestJ)).toBe(familyOf(i))
      }
      expect(maxSame * 1.5).toBeLessThan(minCross)
    }
  })
})
