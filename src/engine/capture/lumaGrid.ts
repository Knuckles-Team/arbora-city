// spec: CITY-CAPTURE-R002.3

/**
 * A luminance grid summarising a capture (CITY-CAPTURE-R002.3).
 *
 * `lumaGrid(rgba, width, height)` returns a `Uint8Array` of 2304 bytes:
 * 64 columns by 36 rows in row-major order. Luminance is
 * `0.2126 R + 0.7152 G + 0.0722 B` on the 0 to 255 scale. Each cell is the
 * rounded mean over the pixels of its area; cell `(i, j)` covers x from
 * `floor(i*w/64)` to `floor((i+1)*w/64)` and y likewise.
 */

/** Number of columns in the grid. */
export const LUMA_COLUMNS = 64
/** Number of rows in the grid. */
export const LUMA_ROWS = 36
/** The grid's byte length. */
export const LUMA_BYTES = LUMA_COLUMNS * LUMA_ROWS

/**
 * Summarise a capture as a luminance grid.
 * @param rgba - The raw RGBA pixels in row-major order (4 bytes per pixel).
 * @param width - The capture width in pixels.
 * @param height - The capture height in pixels.
 * @returns A Uint8Array of 2304 cells, row-major: cell `(i, j)` is index `j*64 + i`.
 */
export function lumaGrid(rgba: Uint8Array | number[], width: number, height: number): Uint8Array {
  const grid = new Uint8Array(LUMA_BYTES)
  for (let j = 0; j < LUMA_ROWS; j++) {
    const y0 = Math.floor(j * height / LUMA_ROWS)
    const y1 = Math.floor((j + 1) * height / LUMA_ROWS)
    for (let i = 0; i < LUMA_COLUMNS; i++) {
      const x0 = Math.floor(i * width / LUMA_COLUMNS)
      const x1 = Math.floor((i + 1) * width / LUMA_COLUMNS)
      let total = 0
      let count = 0
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const idx = (y * width + x) * 4
          const r = rgba[idx], g = rgba[idx + 1], b = rgba[idx + 2]
          total += 0.2126 * r + 0.7152 * g + 0.0722 * b
          count++
        }
      }
      grid[j * LUMA_COLUMNS + i] = count === 0 ? 0 : Math.round(total / count)
    }
  }
  return grid
}
