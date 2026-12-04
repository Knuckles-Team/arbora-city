/**
 * @file terrain.ts
 * @description Turns a generated terrain chunk into the grid the physics layer
 * collides with: 1 m sample spacing (CITY-AVATAR-R009.1) and an even sample
 * count, which the engine's height field needs.
 */

/** A square grid of heights, row-major by z then x. */
export interface HeightGrid {
  readonly samples: number
  readonly heights: Float32Array
}

// spec: CITY-AVATAR-R009.1
/**
 * Resample `heights` (`samples` per side at `spacing` metres) to 1 m spacing by bilinear
 * interpolation, then pad one replicated row and column when the count is odd.
 */
export const toPhysicsGrid = (heights: Float32Array, samples: number, spacing: number): HeightGrid => {
  const cells = (samples - 1) * spacing
  const fine = Math.round(cells) + 1
  const out = new Float32Array(fine * fine)
  for (let z = 0; z < fine; z++) {
    const gz = Math.min(z / spacing, samples - 1)
    const z0 = Math.min(Math.floor(gz), samples - 2 < 0 ? 0 : samples - 2)
    const fz = gz - z0
    for (let x = 0; x < fine; x++) {
      const gx = Math.min(x / spacing, samples - 1)
      const x0 = Math.min(Math.floor(gx), samples - 2 < 0 ? 0 : samples - 2)
      const fx = gx - x0
      const h00 = heights[z0 * samples + x0] as number
      const h10 = heights[z0 * samples + Math.min(x0 + 1, samples - 1)] as number
      const h01 = heights[Math.min(z0 + 1, samples - 1) * samples + x0] as number
      const h11 = heights[Math.min(z0 + 1, samples - 1) * samples + Math.min(x0 + 1, samples - 1)] as number
      out[z * fine + x] = h00 * (1 - fx) * (1 - fz) + h10 * fx * (1 - fz) + h01 * (1 - fx) * fz + h11 * fx * fz
    }
  }
  if (fine % 2 === 0) return { samples: fine, heights: out }
  const padded = fine + 1
  const result = new Float32Array(padded * padded)
  for (let z = 0; z < padded; z++) {
    for (let x = 0; x < padded; x++) result[z * padded + x] = out[Math.min(z, fine - 1) * fine + Math.min(x, fine - 1)] as number
  }
  return { samples: padded, heights: result }
}
