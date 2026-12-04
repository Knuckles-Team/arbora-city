/** Chunk fixtures for the navigation tests: flat ground with boxes, props and doors. */
import { chunkIdOf, NAV_CONFIG, type NavBox, type NavDoor, type NavTileInput } from '../../src/engine/nav/types'

const SIZE = NAV_CONFIG.tile.tileSizeM

/**
 * The skirt of neighbouring geometry every chunk input carries beyond its own border, in metres.
 * Recast erodes the walkable surface at the edge of the input, so a tile that joins its neighbour
 * needs the neighbour's surface within the border width (4 cells, 1.2 m) plus the agent radius.
 */
export const SKIRT_M = 2

/** A flat ground quad over one whole chunk and its skirt at height `y`. */
export const groundQuad = (tx: number, tz: number, y = 0): { positions: Float32Array; indices: Uint32Array } => {
  const x0 = tx * SIZE - SKIRT_M
  const z0 = tz * SIZE - SKIRT_M
  const x1 = (tx + 1) * SIZE + SKIRT_M
  const z1 = (tz + 1) * SIZE + SKIRT_M
  return {
    positions: new Float32Array([x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1]),
    indices: new Uint32Array([0, 2, 1, 0, 3, 2]),
  }
}

/** A box of `w` by `d` metres and `h` high whose minimum corner is `(x, 0, z)`. */
export const box = (x: number, z: number, w = 12, d = 10, h = 9): NavBox => ({ min: [x, 0, z], max: [x + w, h, z + d] })

/** A chunk of the given tile with the given blockers and doors. */
export const chunk = (tx: number, tz: number, blockers: readonly NavBox[] = [], doors: readonly NavDoor[] = []): NavTileInput => ({
  chunkId: chunkIdOf(tx, tz),
  tx,
  tz,
  ...groundQuad(tx, tz),
  blockers,
  doors,
})

/** Six buildings, ten props and two doors of seed-free fixed layout inside chunk `(tx, tz)`. */
export const richChunk = (tx: number, tz: number): NavTileInput => {
  const ox = tx * SIZE
  const oz = tz * SIZE
  const buildings = [0, 1, 2, 3, 4, 5].map((i) => box(ox + 30 + (i % 3) * 60, oz + 40 + Math.floor(i / 3) * 80))
  const props = Array.from({ length: 10 }, (_, i) => box(ox + 20 + i * 22, oz + 200, 1.2, 1.2, 1.1))
  const doors: NavDoor[] = [
    { id: tx * 1000 + tz * 100 + 1, sidewalk: [ox + 36, 0, oz + 38], door: [ox + 36, 0, oz + 41] },
    { id: tx * 1000 + tz * 100 + 2, sidewalk: [ox + 156, 0, oz + 118], door: [ox + 156, 0, oz + 121] },
  ]
  return chunk(tx, tz, [...buildings, ...props], doors)
}

/** Ground made of several axis-aligned quads at height `y`: `[x0, z0, x1, z1]` each. */
export const quads = (rects: ReadonlyArray<readonly [number, number, number, number]>, y = 0): { positions: Float32Array; indices: Uint32Array } => {
  const positions: number[] = []
  const indices: number[] = []
  for (const [x0, z0, x1, z1] of rects) {
    const base = positions.length / 3
    positions.push(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1)
    indices.push(base, base + 2, base + 1, base, base + 3, base + 2)
  }
  return { positions: new Float32Array(positions), indices: new Uint32Array(indices) }
}

/** A closed ring of four boxes around the point `(cx, cz)` with an interior of `inner` metres. */
export const ring = (cx: number, cz: number, inner = 8, wall = 1.5, h = 3): NavBox[] => {
  const half = inner / 2
  return [
    { min: [cx - half - wall, 0, cz - half - wall], max: [cx + half + wall, h, cz - half] },
    { min: [cx - half - wall, 0, cz + half], max: [cx + half + wall, h, cz + half + wall] },
    { min: [cx - half - wall, 0, cz - half], max: [cx - half, h, cz + half] },
    { min: [cx + half, 0, cz - half], max: [cx + half + wall, h, cz + half] },
  ]
}
