// spec: CITY-PLANET-R021.1
/**
 * @file hexGrid.test.ts
 * @description CITY-PLANET-R021.1: the hexagon grid is the vertex grid of
 * the geodesic icosahedron. Levels 0 to 8 hold the stated counts,
 * 10 x 4^n + 2 cells, with exactly 12 pentagons whose centres are the 12
 * corners of the icosahedron; the hexagon areas of a level differ by at
 * most 1 percent; the neighbour relation is symmetric; every cell centre
 * names its cell back; and an id with a set zero bit, a level outside 0
 * to 24, a root diamond of 12 to 15, a nonzero path on a cell outside the
 * diamonds refuses HEX_CELL_INVALID.
 */
import { describe, expect, it } from 'vitest'
import {
  cellArea,
  cellAt,
  cellsAtLevel,
  centre,
  children,
  neighbours,
  parent,
  ring,
  type HexCellId,
} from '../../../src/engine/planet/hexGrid'

const GOLDEN = (1 + Math.sqrt(5)) / 2

function unit(x: number, y: number, z: number): readonly [number, number, number] {
  const length = Math.hypot(x, y, z)
  return [x / length, y / length, z / length]
}

/** The 12 corners of the canonical icosahedron, as unit directions. */
const CORNERS: readonly (readonly [number, number, number])[] = [
  unit(0, -1, -GOLDEN),
  unit(0, -1, GOLDEN),
  unit(0, 1, -GOLDEN),
  unit(0, 1, GOLDEN),
  unit(-1, -GOLDEN, 0),
  unit(-1, GOLDEN, 0),
  unit(1, -GOLDEN, 0),
  unit(1, GOLDEN, 0),
  unit(-GOLDEN, 0, -1),
  unit(GOLDEN, 0, -1),
  unit(-GOLDEN, 0, 1),
  unit(GOLDEN, 0, 1),
]

function sameDirection(a: readonly [number, number, number], b: readonly [number, number, number]): boolean {
  return Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9 && Math.abs(a[2] - b[2]) < 1e-9
}

describe('hex grid', () => {
  it('counts_areas_neighbours_and_pentagons', () => {
    for (let level = 0; level <= 8; level++) {
      const cells = cellsAtLevel(level)
      // The stated count: 10 x 4^n + 2 cells, every id distinct.
      expect(cells).toHaveLength(10 * 4 ** level + 2)
      expect(new Set(cells).size).toBe(cells.length)

      // Exactly 12 pentagons, at the corners of the icosahedron.
      const pentagons = cells.filter((id) => neighbours(id).length === 5)
      expect(pentagons).toHaveLength(12)
      for (const corner of CORNERS) {
        expect(pentagons.some((id) => sameDirection(centre(id), corner))).toBe(true)
      }

      // The hexagon areas of a level differ by at most 1 percent.
      const areas: number[] = []
      for (const id of cells) {
        if (neighbours(id).length === 6) areas.push(cellArea(id))
      }
      if (areas.length > 0) {
        let min = areas[0] as number
        let max = areas[0] as number
        for (const area of areas) {
          if (area < min) min = area
          if (area > max) max = area
        }
        expect((max - min) / min).toBeLessThanOrEqual(0.01)
      }

      // The neighbour relation is symmetric.
      for (const id of cells) {
        for (const other of neighbours(id)) {
          expect(neighbours(other)).toContain(id)
        }
      }

      // Every direction in a cell centre names its cell back.
      for (const id of cells) {
        expect(cellAt(centre(id), level)).toBe(id)
      }

      // The region relations: a child's centre falls in its parent's
      // region, and a ring is the neighbour steps.
      if (level < 8) {
        const id = cells[0] as HexCellId
        const kids = children(id)
        expect(kids.length).toBeGreaterThan(0)
        for (const kid of kids) {
          expect(parent(kid)).toBe(id)
          expect(cellAt(centre(kid), level + 1)).toBe(kid)
        }
        expect(ring(id, 1)).toEqual(neighbours(id))
      }
    }

    // A ring two steps out never meets the one-step ring.
    const deep = cellsAtLevel(5)
    for (const id of deep.slice(0, 50)) {
      const one = new Set(ring(id, 1))
      for (const two of ring(id, 2)) expect(one.has(two)).toBe(false)
    }

    // Refusals: every invalid id form refuses HEX_CELL_INVALID.
    const valid = cellsAtLevel(3)[0] as HexCellId
    expect(() => centre(valid | (1n << 57n))).toThrow(/HEX_CELL_INVALID/)
    expect(() => centre(valid | (1n << 63n))).toThrow(/HEX_CELL_INVALID/)
    expect(() => centre((25n << 52n) | (0n << 48n))).toThrow(/HEX_CELL_INVALID/)
    expect(() => centre((3n << 52n) | (15n << 48n))).toThrow(/HEX_CELL_INVALID/)
    expect(() => centre((3n << 52n) | (10n << 48n) | 1n)).toThrow(/HEX_CELL_INVALID/)
    expect(() => cellAt([0, 0, 1], 25)).toThrow(/HEX_CELL_INVALID/)
    expect(() => parent(cellsAtLevel(0)[0] as HexCellId)).toThrow(/HEX_CELL_INVALID/)
    expect(() => children((24n << 52n) | (0n << 48n))).toThrow(/HEX_CELL_INVALID/)
  }, 180_000)
})
