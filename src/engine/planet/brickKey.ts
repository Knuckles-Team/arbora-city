/**
 * @file brickKey.ts
 * @description CITY-PLANET-R020.2: one 128-bit key names a brick everywhere. The key holds the root
 * octant in 3 bits, the level in 6 bits and the Morton path below the octant in 119 bits. The Morton
 * code interleaves x, y and z with x least significant, and the octant is its top 3 bits, the first
 * split below the root cube. The path takes 3 bits for each level below the octant; the unused path
 * bits are zero and any other value refuses EDIT_BRICK_UNKNOWN. The tree has 40 levels: the root
 * cube is level 0, keyed as all zeros, and the deepest brick is level 39. The key is written
 * big-endian as 32 lowercase hexadecimal digits in records. The parent, the 8 children and the 26
 * neighbours come from integer operations on that one address, so the edit log, the snapshots, the
 * disk cache and the renderer all name a brick the same way.
 */
// spec: CITY-PLANET-R020.2

/** A brick the key names: its level below the root cube and its integer corner in that level's cells. */
export interface BrickRef {
  level: number
  x: number
  y: number
  z: number
}

/** The deepest brick: the tree has 40 levels, the root cube at level 0 through level 39. */
const MAX_LEVEL = 39

/** The octant occupies key bits 127..125, the level bits 124..119, the path bits 118..0. */
const OCTANT_SHIFT = 125n
const LEVEL_SHIFT = 119n
const LEVEL_MASK = 63n
const PATH_MASK = (1n << 119n) - 1n

/** Spread the bits of one coordinate to every third position: x sits at 3i, y at 3i+1, z at 3i+2. */
function spread(v: bigint): bigint {
  let out = 0n
  let at = 0n
  while (v > 0n) {
    out |= (v & 1n) << at
    v >>= 1n
    at += 3n
  }
  return out
}

/** The bits of a spread code at every third position from `offset`, least significant first. */
function gather(code: bigint, offset: bigint, bits: number): number {
  let out = 0
  for (let i = 0; i < bits; i++) {
    out += Number((code >> (BigInt(3 * i) + offset)) & 1n) * 2 ** i
  }
  return out
}

/** The number of path bits a level uses: 3 for each level below the octant, none for the root cube. */
function pathBitsFor(level: number): bigint {
  return level === 0 ? 0n : BigInt(3 * (level - 1))
}

/**
 * The key of one brick: `level` below the root cube (0 to 39) and its integer corner in that
 * level's cells, each below 2^level. The root cube is level 0 at (0, 0, 0) and keys as all zeros.
 * Anything else refuses EDIT_BRICK_UNKNOWN.
 */
export function encode(level: number, x: number, y: number, z: number): string {
  if (!Number.isInteger(level) || level < 0 || level > MAX_LEVEL) throw new Error('EDIT_BRICK_UNKNOWN')
  const extent = 2 ** level
  if (
    !Number.isInteger(x) || !Number.isInteger(y) || !Number.isInteger(z) ||
    x < 0 || x >= extent || y < 0 || y >= extent || z < 0 || z >= extent
  ) {
    throw new Error('EDIT_BRICK_UNKNOWN')
  }
  const morton = spread(BigInt(x)) | (spread(BigInt(y)) << 1n) | (spread(BigInt(z)) << 2n)
  const pathBits = pathBitsFor(level)
  const octant = level === 0 ? 0n : morton >> pathBits
  const path = level === 0 ? 0n : morton & ((1n << pathBits) - 1n)
  return ((octant << OCTANT_SHIFT) | (BigInt(level) << LEVEL_SHIFT) | path).toString(16).padStart(32, '0')
}

/**
 * The brick one key names. A key that is not 32 lowercase hexadecimal digits, a level above 39, or
 * any value in the unused path bits refuses EDIT_BRICK_UNKNOWN: one key gives one brick.
 */
export function decode(key: string): BrickRef {
  if (!/^[0-9a-f]{32}$/.test(key)) throw new Error('EDIT_BRICK_UNKNOWN')
  const value = BigInt(`0x${key}`)
  const level = Number((value >> LEVEL_SHIFT) & LEVEL_MASK)
  if (level > MAX_LEVEL) throw new Error('EDIT_BRICK_UNKNOWN')
  const path = value & PATH_MASK
  const pathBits = pathBitsFor(level)
  if (pathBits === 0n ? path !== 0n : path >> pathBits !== 0n) throw new Error('EDIT_BRICK_UNKNOWN')
  if (level === 0) return { level: 0, x: 0, y: 0, z: 0 }
  const morton = (value >> OCTANT_SHIFT << pathBits) | path
  return { level, x: gather(morton, 0n, level), y: gather(morton, 1n, level), z: gather(morton, 2n, level) }
}

/** The brick one level above. The root cube has no parent and refuses EDIT_BRICK_UNKNOWN. */
export function parent(key: string): string {
  const { level, x, y, z } = decode(key)
  if (level === 0) throw new Error('EDIT_BRICK_UNKNOWN')
  // the shift has to stay exact above 2^31 cells, where a 32-bit >> would wrap
  return encode(level - 1, Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2))
}

/**
 * The 8 bricks one level below. The deepest bricks of a 40-level tree have no children and give
 * none. A key that refuses to decode refuses here too.
 */
export function children(key: string): string[] {
  const { level, x, y, z } = decode(key)
  if (level === MAX_LEVEL) return []
  const out: string[] = []
  for (let dz = 0; dz < 2; dz++) {
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        out.push(encode(level + 1, 2 * x + dx, 2 * y + dy, 2 * z + dz))
      }
    }
  }
  return out
}

/**
 * The brick one step away in one of the 26 directions, each of dx, dy and dz -1, 0 or 1 and not
 * all zero. A step across the root octants re-encodes the octant from the new corner and stays
 * exact. A step outside the root cube or the step to self refuses EDIT_BRICK_UNKNOWN.
 */
export function neighbour(key: string, dx: number, dy: number, dz: number): string {
  const { level, x, y, z } = decode(key)
  if (
    (dx !== -1 && dx !== 0 && dx !== 1) || (dy !== -1 && dy !== 0 && dy !== 1) || (dz !== -1 && dz !== 0 && dz !== 1) ||
    (dx === 0 && dy === 0 && dz === 0)
  ) {
    throw new Error('EDIT_BRICK_UNKNOWN')
  }
  const extent = 2 ** level
  const nx = x + dx
  const ny = y + dy
  const nz = z + dz
  if (nx < 0 || nx >= extent || ny < 0 || ny >= extent || nz < 0 || nz >= extent) {
    throw new Error('EDIT_BRICK_UNKNOWN')
  }
  return encode(level, nx, ny, nz)
}
