// spec: CITY-CAPTURE-R002.3
import { describe, it, expect } from 'vitest'
import { lumaGrid, LUMA_BYTES, LUMA_COLUMNS, LUMA_ROWS } from '../../../src/engine/capture/lumaGrid'

function makeImage(width: number, height: number, fill: (x: number, y: number) => [number, number, number, number]): Uint8Array {
  const out = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const [r, g, b, a] = fill(x, y)
      out[idx] = r; out[idx + 1] = g; out[idx + 2] = b; out[idx + 3] = a
    }
  }
  return out
}

describe('area_average_and_length', () => {
  it('returns 2304 cells, 64 columns by 36 rows', () => {
    const img = makeImage(1280, 720, () => [128, 128, 128, 255])
    const grid = lumaGrid(img, 1280, 720)
    expect(grid).toBeInstanceOf(Uint8Array)
    expect(grid).toHaveLength(LUMA_BYTES)
    expect(LUMA_BYTES).toBe(2304)
    expect(LUMA_COLUMNS * LUMA_ROWS).toBe(2304)
  })

  it('gives 2304 cells of the grey value for an image of one grey value', () => {
    const img = makeImage(1280, 720, () => [128, 128, 128, 255])
    const grid = lumaGrid(img, 1280, 720)
    for (let i = 0; i < grid.length; i++) {
      expect(grid[i]).toBe(128)
    }
  })

  it('gives 0 and 255 cells at the split of a half-white image', () => {
    const img = makeImage(1280, 720, (x) => (x < 640 ? [0, 0, 0, 255] : [255, 255, 255, 255]))
    const grid = lumaGrid(img, 1280, 720)
    const left = [...grid.slice(0, LUMA_COLUMNS)] // first row, all columns
    const right = [...grid].filter((v, idx) => Math.floor(idx / LUMA_COLUMNS) === 0 && idx >= 32)
    // left half: columns 0..31 read black
    for (let i = 0; i < 32; i++) expect(left[i]).toBe(0)
    // right half: columns 32..63 read white
    for (let i = 32; i < 64; i++) expect(left[i]).toBe(255)
    // middle rows behave the same
    const mid = [...grid.slice(LUMA_COLUMNS * 10, LUMA_COLUMNS * 11)]
    for (let i = 0; i < 32; i++) expect(mid[i]).toBe(0)
    for (let i = 32; i < 64; i++) expect(mid[i]).toBe(255)
    expect(right.length).toBe(32)
  })

  it('weights luminance by the Rec. 709 coefficients', () => {
    // R-only pixel: 0.2126 * 255 = 54.1 -> 54
    const img = makeImage(64, 64, () => [255, 0, 0, 255])
    const grid = lumaGrid(img, 64, 64)
    for (const cell of grid) expect(cell).toBe(54)
  })
})
