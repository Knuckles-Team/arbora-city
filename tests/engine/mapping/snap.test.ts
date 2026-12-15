/**
 * @file snap.test.ts
 * @description CITY-MAPPING-R005.2: the window solver matches brute force on
 * random matrices, the snap matches the brute-force optimum on small grids,
 * and one seed gives one assignment honouring masks, surplus and overflow.
 */
// spec: CITY-MAPPING-R005.2
import { describe, expect, it } from 'vitest'
import { createGenerator } from '../../../src/engine/core/prng'
import { snapPoints, solveLinearAssignment } from '../../../src/engine/mapping/snap'

/** The brute-force optimum of n points on m cells (n ≤ m ≤ 9-ish), with branch pruning. */
function bruteOptimum(points: readonly (readonly [number, number])[], cells: readonly (readonly [number, number])[]): number {
  const n = points.length
  let best = Number.POSITIVE_INFINITY
  const used = new Uint8Array(cells.length)
  const assign = new Int32Array(n).fill(-1)
  function rec(i: number, acc: number): void {
    if (acc >= best) return
    if (i === n) {
      best = acc
      return
    }
    const [px, py] = points[i]
    for (let j = 0; j < cells.length; j++) {
      if (used[j]) continue
      used[j] = 1
      const dx = px - cells[j][0]
      const dy = py - cells[j][1]
      assign[i] = j
      rec(i + 1, acc + dx * dx + dy * dy)
      used[j] = 0
      assign[i] = -1
    }
  }
  rec(0, 0)
  return best
}

/** The lattice cells of a full grid, row-major. */
function allCells(cols: number, rows: number): (readonly [number, number])[] {
  const cells: (readonly [number, number])[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) cells.push([c, r])
  }
  return cells
}

describe('the strided windowed snap', () => {
  // spec: CITY-MAPPING-R005.2
  it('snap_reaches_the_exact_optimum_on_small_grids', () => {
    // The solver on 300 seeded random rectangular matrices.
    const matrixRng = createGenerator(1000)
    for (let t = 0; t < 300; t++) {
      const rows = 1 + Math.floor(matrixRng.draw() * 6)
      const cols = rows + Math.floor(matrixRng.draw() * 3)
      const cost = new Float64Array(rows * cols)
      for (let i = 0; i < cost.length; i++) cost[i] = matrixRng.draw() * 100
      const got = solveLinearAssignment(cost, rows, cols)
      const seen = new Set<number>()
      let sum = 0
      for (let i = 0; i < rows; i++) {
        expect(got[i]).toBeGreaterThanOrEqual(0)
        expect(got[i]).toBeLessThan(cols)
        seen.add(got[i])
        sum += cost[i * cols + got[i]]
      }
      expect(seen.size).toBe(rows)
      // Brute force on the same matrix.
      let best = Number.POSITIVE_INFINITY
      const used = new Uint8Array(cols)
      const rec = (i: number, acc: number): void => {
        if (acc >= best) return
        if (i === rows) {
          best = acc
          return
        }
        for (let j = 0; j < cols; j++) {
          if (used[j]) continue
          used[j] = 1
          rec(i + 1, acc + cost[i * cols + j])
          used[j] = 0
        }
      }
      rec(0, 0)
      expect(Math.abs(sum - best)).toBeLessThanOrEqual(1e-9)
    }

    // The snap on 60 seeded instances of 3 to 6 points on 3×3 to 4×4 grids.
    const snapRng = createGenerator(5000)
    for (let t = 0; t < 60; t++) {
      const cols = 3 + Math.floor(snapRng.draw() * 2)
      const rows = 3 + Math.floor(snapRng.draw() * 2)
      const n = 3 + Math.floor(snapRng.draw() * 4)
      // Span-filling points: the bbox normalisation is the identity, so the
      // brute force on the raw coordinates is the true optimum.
      const points: (readonly [number, number])[] = [
        [0, 0],
        [cols - 1, rows - 1],
      ]
      for (let i = 2; i < n; i++) points.push([snapRng.draw() * (cols - 1), snapRng.draw() * (rows - 1)])
      const flat = new Float64Array(n * 2)
      for (let i = 0; i < n; i++) {
        flat[i * 2] = points[i][0]
        flat[i * 2 + 1] = points[i][1]
      }
      const res = snapPoints(flat, { cols, rows }, { seed: 77 + t })
      const opt = bruteOptimum(points, allCells(cols, rows))
      expect(Math.abs(res.cost - opt)).toBeLessThanOrEqual(1e-9)
      expect(new Set(res.lotOf).size).toBe(n)
    }

    // The snap on 8 seeded instances of 5 points on a 5×5 grid.
    const bigRng = createGenerator(900)
    for (let t = 0; t < 8; t++) {
      const cols = 5
      const rows = 5
      const n = 5
      const points: (readonly [number, number])[] = [
        [0, 0],
        [cols - 1, rows - 1],
      ]
      for (let i = 2; i < n; i++) points.push([bigRng.draw() * (cols - 1), bigRng.draw() * (rows - 1)])
      const flat = new Float64Array(n * 2)
      for (let i = 0; i < n; i++) {
        flat[i * 2] = points[i][0]
        flat[i * 2 + 1] = points[i][1]
      }
      const res = snapPoints(flat, { cols, rows }, { seed: 300 + t })
      const opt = bruteOptimum(points, allCells(cols, rows))
      expect(Math.abs(res.cost - opt)).toBeLessThanOrEqual(1e-9)
      expect(new Set(res.lotOf).size).toBe(n)
    }
  })

  // spec: CITY-MAPPING-R005.2
  it('snap_is_deterministic_and_honours_masks_and_surplus', () => {
    // One seed and input give one assignment.
    const detRng = createGenerator(21)
    const detPoints = new Float64Array(24)
    for (let i = 0; i < 24; i++) detPoints[i] = detRng.draw() * 8
    const first = snapPoints(detPoints, { cols: 8, rows: 8 }, { seed: 777 })
    const second = snapPoints(detPoints, { cols: 8, rows: 8 }, { seed: 777 })
    expect(Array.from(first.lotOf)).toEqual(Array.from(second.lotOf))
    expect(first.cost).toBe(second.cost)

    // A masked 12×12 grid with 88 usable cells: 40 points land on usable cells only, injectively.
    const cols = 12
    const rows = 12
    const mask = new Array<boolean>(cols * rows).fill(false)
    let usable = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dx = c - 5.5
        const dy = r - 5.5
        if (dx * dx + dy * dy <= 30) {
          mask[r * cols + c] = true
          usable++
        }
      }
    }
    expect(usable).toBe(88)
    const maskRng = createGenerator(31)
    const maskPoints = new Float64Array(80)
    for (let i = 0; i < 80; i++) maskPoints[i] = maskRng.draw() * 12
    const masked = snapPoints(maskPoints, { cols, rows, mask }, { seed: 7 })
    const seen = new Set<number>()
    for (let i = 0; i < 40; i++) {
      const lot = masked.lotOf[i]
      expect(lot).toBeGreaterThanOrEqual(0)
      expect(lot).toBeLessThan(cols * rows)
      expect(mask[lot]).toBe(true)
      seen.add(lot)
    }
    expect(seen.size).toBe(40)

    // 30 points on a 10×10 grid stay injective.
    const surplusRng = createGenerator(77)
    const surplusPoints = new Float64Array(60)
    for (let i = 0; i < 60; i++) surplusPoints[i] = surplusRng.draw() * 10
    const surplus = snapPoints(surplusPoints, { cols: 10, rows: 10 }, { seed: 11 })
    expect(new Set(surplus.lotOf).size).toBe(30)

    // 101 points on a 10×10 grid refuse LOT_OVERFLOW.
    const overflow = new Float64Array(202).fill(1)
    expect(() => snapPoints(overflow, { cols: 10, rows: 10 }, { seed: 3 })).toThrow(/LOT_OVERFLOW/)

    // Zero points give an empty assignment and cost 0.
    const empty = snapPoints(new Float64Array(0), { cols: 10, rows: 10 })
    expect(empty.lotOf.length).toBe(0)
    expect(empty.cost).toBe(0)
  })
})
