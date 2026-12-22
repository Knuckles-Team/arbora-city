/**
 * @file snap.ts
 * @description Strided windowed exact reassignment (CITY-MAPPING-R005.2): the
 * points-to-lots snap that places embedded entities on a lot grid so that every
 * lot holds at most one entity and the total squared displacement is minimised.
 * A seeded random start, strides that shrink by √2 from the grid span to 1,
 * 8×8 windows cut at four half-window-shifted tilings, and an exact rectangular
 * linear-assignment solve per window that is applied only on strict improvement.
 * Pure: the only randomness is the seeded generator of `src/engine/core/prng.ts`.
 */
// spec: CITY-MAPPING-R005.2
import { createGenerator, DEFAULT_SEED } from '../core/prng'

/** The lot grid: a `cols`×`rows` lattice of lots with an optional row-major mask of usable lots. */
export interface SnapGrid {
  cols: number
  rows: number
  mask?: readonly boolean[]
}

/** One snap: `lotOf[i]` is the lattice index `row · cols + col` of point `i`'s lot, `cost` the total squared displacement. */
export interface SnapResult {
  lotOf: Int32Array
  cost: number
}

/**
 * The exact rectangular linear assignment of `rows` points to `cols` columns
 * (`rows ≤ cols`, `cost` row-major `rows × cols`): the shortest-augmenting-path
 * Hungarian method. Returns one column per point; the choice is deterministic.
 */
export function solveLinearAssignment(cost: Float64Array, rows: number, cols: number): Int32Array {
  const answer = new Int32Array(rows)
  if (rows === 0) return answer
  const infinity = Number.POSITIVE_INFINITY
  const u = new Float64Array(rows + 1)
  const v = new Float64Array(cols + 1)
  const matched = new Int32Array(cols + 1) // matched[j]: the 1-based point matched to column j, 0 = none
  const way = new Int32Array(cols + 1)
  const minVal = new Float64Array(cols + 1)
  const used = new Uint8Array(cols + 1)
  for (let point = 1; point <= rows; point++) {
    matched[0] = point
    let j0 = 0
    minVal.fill(infinity)
    used.fill(0)
    do {
      used[j0] = 1
      const i0 = matched[j0]
      let delta = infinity
      let j1 = 0
      const base = (i0 - 1) * cols
      const potential = u[i0]
      for (let j = 1; j <= cols; j++) {
        if (used[j]) continue
        const current = cost[base + j - 1] - potential - v[j]
        if (current < minVal[j]) {
          minVal[j] = current
          way[j] = j0
        }
        if (minVal[j] < delta) {
          delta = minVal[j]
          j1 = j
        }
      }
      for (let j = 0; j <= cols; j++) {
        if (used[j]) {
          u[matched[j]] += delta
          v[j] -= delta
        } else {
          minVal[j] -= delta
        }
      }
      j0 = j1
    } while (matched[j0] !== 0)
    do {
      const j1 = way[j0]
      matched[j0] = matched[j1]
      j0 = j1
    } while (j0)
  }
  for (let j = 1; j <= cols; j++) {
    if (matched[j] !== 0) answer[matched[j] - 1] = j - 1
  }
  return answer
}

/** The four tilings of a round, as multiples of the half window. */
const TILINGS = [[0, 0], [0, 1], [1, 0], [1, 1]] as const

/** The per-axis strides: 1 doubling while `window · s` stays below `span`, then shrinking by `ratio` to 1. */
function strides(span: number, window: number, ratio: number): number[] {
  let s = 1
  while (window * s < span) s *= 2
  const out: number[] = []
  while (s > 1 + 1e-9) {
    out.push(Math.max(1, Math.round(s)))
    s /= ratio
  }
  return out
}

/** The stride pairs of one round: the two axes' strides, the other axis filled with 1, (1,1) and immediate repeats skipped. */
function schedule(cols: number, rows: number, window: number, ratio: number): Array<[number, number]> {
  const sx = strides(cols, window, ratio)
  const sy = strides(rows, window, ratio)
  const pairs: Array<[number, number]> = []
  const length = Math.max(sx.length, sy.length)
  for (let k = 0; k < length; k++) {
    const pair: [number, number] = [sx[k] ?? 1, sy[k] ?? 1]
    if (pair[0] === 1 && pair[1] === 1) continue
    const last = pairs[pairs.length - 1]
    if (last && last[0] === pair[0] && last[1] === pair[1]) continue
    pairs.push(pair)
  }
  return pairs
}

/**
 * Snap `points` (xy pairs in grid units) onto the usable lots of `grid`: one
 * entity per lot, the total squared displacement minimised within the window
 * solves. The points' bounding box maps onto the usable cells' bounding box per
 * axis; a zero-span axis maps to the middle of the usable span. More points
 * than usable lots refuse LOT_OVERFLOW.
 */
export function snapPoints(points: Float64Array, grid: SnapGrid, opts: { seed?: number; window?: number } = {}): SnapResult {
  const { cols, rows } = grid
  const window = opts.window ?? 8
  const ratio = Math.SQRT2
  const seed = opts.seed ?? DEFAULT_SEED
  const tol = 1e-12
  const half = window >> 1

  // The usable cells, row-major: lattice index, column and row per ordinal.
  const lattice: number[] = []
  const cellX: number[] = []
  const cellY: number[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid.mask && !grid.mask[r * cols + c]) continue
      lattice.push(r * cols + c)
      cellX.push(c)
      cellY.push(r)
    }
  }
  const nCells = lattice.length
  const n = points.length >> 1
  if (n > nCells) throw new Error('LOT_OVERFLOW: the grid holds fewer usable lots than the entity count')
  if (n === 0) return { lotOf: new Int32Array(0), cost: 0 }

  // Map the points' bounding box onto the usable cells' bounding box, per axis.
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (let ordinal = 0; ordinal < nCells; ordinal++) {
    if (cellX[ordinal] < minX) minX = cellX[ordinal]
    if (cellX[ordinal] > maxX) maxX = cellX[ordinal]
    if (cellY[ordinal] < minY) minY = cellY[ordinal]
    if (cellY[ordinal] > maxY) maxY = cellY[ordinal]
  }
  let pMinX = Infinity
  let pMaxX = -Infinity
  let pMinY = Infinity
  let pMaxY = -Infinity
  for (let i = 0; i < n; i++) {
    const x = points[i * 2]
    const y = points[i * 2 + 1]
    if (x < pMinX) pMinX = x
    if (x > pMaxX) pMaxX = x
    if (y < pMinY) pMinY = y
    if (y > pMaxY) pMaxY = y
  }
  const scaleX = pMaxX > pMinX ? (maxX - minX) / (pMaxX - pMinX) : 0
  const scaleY = pMaxY > pMinY ? (maxY - minY) / (pMaxY - pMinY) : 0
  const px = new Float64Array(n)
  const py = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    px[i] = scaleX === 0 ? (minX + maxX) / 2 : minX + (points[i * 2] - pMinX) * scaleX
    py[i] = scaleY === 0 ? (minY + maxY) / 2 : minY + (points[i * 2 + 1] - pMinY) * scaleY
  }

  // The random start: a partial Fisher–Yates of the usable cells under the seed.
  const generator = createGenerator(seed)
  const perm = new Int32Array(nCells)
  for (let i = 0; i < nCells; i++) perm[i] = i
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(generator.draw() * (nCells - i))
    const swap = perm[i]
    perm[i] = perm[j]
    perm[j] = swap
  }
  const pos = Int32Array.from(perm.subarray(0, n)) // the cell ordinal of each point
  const occ = new Int32Array(nCells).fill(-1) // the point of each cell ordinal, -1 = empty
  for (let i = 0; i < n; i++) occ[pos[i]] = i

  // When each cell last changed its point, on a clock that counts window solves.
  const changedAt = new Int32Array(nCells)
  let clock = 0
  const costs = new Float64Array((window * window) ** 2) // the cost matrix of the window being solved

  // Solve one window exactly and apply it only on strict improvement.
  function solveWindow(windowCells: number[]): boolean {
    clock++
    if (windowCells.length < 2) return false
    const occupants: number[] = []
    for (let k = 0; k < windowCells.length; k++) {
      const point = occ[windowCells[k]]
      if (point >= 0) occupants.push(point)
    }
    const np = occupants.length
    if (np < 2) return false
    const cells = windowCells.length
    const matrix = costs.subarray(0, np * cells)
    let oldCost = 0
    for (let a = 0; a < np; a++) {
      const point = occupants[a]
      const current = pos[point]
      const dx = px[point] - cellX[current]
      const dy = py[point] - cellY[current]
      oldCost += dx * dx + dy * dy
      const base = a * cells
      for (let b = 0; b < cells; b++) {
        const ex = px[point] - cellX[windowCells[b]]
        const ey = py[point] - cellY[windowCells[b]]
        matrix[base + b] = ex * ex + ey * ey
      }
    }
    const assign = solveLinearAssignment(matrix, np, cells)
    const newCells = new Int32Array(np)
    let newCost = 0
    for (let a = 0; a < np; a++) {
      const cell = windowCells[assign[a]]
      newCells[a] = cell
      const dx = px[occupants[a]] - cellX[cell]
      const dy = py[occupants[a]] - cellY[cell]
      newCost += dx * dx + dy * dy
    }
    if (!(newCost < oldCost * (1 - tol))) return false
    for (let k = 0; k < cells; k++) occ[windowCells[k]] = -1
    for (let a = 0; a < np; a++) {
      const from = pos[occupants[a]]
      if (from !== newCells[a]) changedAt[from] = changedAt[newCells[a]] = clock
      occ[newCells[a]] = occupants[a]
      pos[occupants[a]] = newCells[a]
    }
    return true
  }

  // The windows of one (stride, offset) pass: cells grouped by subgrid position and tile.
  function windowsFor(sx: number, sy: number, ox: number, oy: number): number[][] {
    const groups = new Map<string, number[]>()
    for (let ordinal = 0; ordinal < nCells; ordinal++) {
      const x = cellX[ordinal]
      const y = cellY[ordinal]
      const tx = ((x / sx) | 0) + window - ox
      const ty = ((y / sy) | 0) + window - oy
      const key = `${x % sx},${y % sy},${(tx / window) | 0},${(ty / window) | 0}`
      let group = groups.get(key)
      if (!group) {
        group = []
        groups.set(key, group)
      }
      group.push(ordinal)
    }
    return [...groups.values()]
  }

  // One round at one stride: the four tilings shifted by the half window.
  function oneRound(sx: number, sy: number): void {
    for (const [kx, ky] of TILINGS) {
      for (const cells of windowsFor(sx, sy, kx * half, ky * half)) solveWindow(cells)
    }
  }

  for (const [sx, sy] of schedule(cols, rows, window, ratio)) oneRound(sx, sy)
  // The settling rounds repeat the same windows. A solved window stays optimal until one of its cells changes, so only
  // a window with a cell that changed after its last solve is solved again; the outcome is that of solving them all.
  const settling = TILINGS.flatMap(([kx, ky]) => windowsFor(1, 1, kx * half, ky * half)).map((cells) => ({ cells, solvedAt: -1 }))
  let guard = 0
  for (let moved = true; moved; ) {
    moved = false
    for (const tile of settling) {
      if (!tile.cells.some((cell) => changedAt[cell] > tile.solvedAt)) continue
      if (solveWindow(tile.cells)) moved = true
      tile.solvedAt = clock
    }
    if (++guard > 10_000) throw new Error('the snap did not settle within the round bound')
  }

  const lotOf = new Int32Array(n)
  let cost = 0
  for (let i = 0; i < n; i++) {
    const cell = pos[i]
    lotOf[i] = lattice[cell]
    const dx = px[i] - cellX[cell]
    const dy = py[i] - cellY[cell]
    cost += dx * dx + dy * dy
  }
  return { lotOf, cost }
}
