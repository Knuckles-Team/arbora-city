/**
 * @file brickKey.test.ts
 * @description CITY-PLANET-R020.2: one 128-bit key names a brick everywhere. 100000 seeded keys to
 * level 39 round-trip through the 32 lowercase hexadecimal digits, the parent of every child equals
 * the key, a neighbour step across the root octants is exact, the root cube is level 0 keyed as all
 * zeros, and any value in the unused path bits refuses EDIT_BRICK_UNKNOWN.
 */
// spec: CITY-PLANET-R020.2
import { describe, expect, it } from 'vitest'
import { DEFAULT_SEED, mulberry32 } from '../../../src/engine/core/prng'
import { children, decode, encode, neighbour, parent } from '../../../src/engine/planet/brickKey'

const HEX = /^[0-9a-f]{32}$/
const ROOT = '0'.repeat(32)

describe('CITY-PLANET-R020.2 brick key', () => {
  it('round_trip_parent_children_and_neighbours', () => {
    const rand = mulberry32(DEFAULT_SEED)
    // one draw exercises the low end and one the high end of the coordinate, so the octant bits turn over
    const drawCoord = (extent: number) => {
      const low = Math.floor(rand() * extent)
      return extent <= 8 ? low : rand() < 0.5 ? low : extent - 1 - Math.floor(rand() * 8)
    }
    // 100000 seeded keys to level 39 round-trip through the hexadecimal form
    for (let i = 0; i < 100_000; i++) {
      const level = Math.floor(rand() * 40)
      const extent = 2 ** level
      const x = drawCoord(extent)
      const y = drawCoord(extent)
      const z = drawCoord(extent)
      const key = encode(level, x, y, z)
      expect(key, `level ${level} at (${x}, ${y}, ${z})`).toMatch(HEX)
      expect(decode(key)).toEqual({ level, x, y, z })
    }
    // the layout is big-endian: octant in the top 3 bits, level in the next 6, the path below
    expect(encode(1, 1, 0, 0)).toBe('20800000000000000000000000000000')
    expect(encode(2, 3, 1, 2)).toBe('a1000000000000000000000000000003')
    // the root cube is level 0, keyed as all zeros; the deepest brick is level 39
    expect(encode(0, 0, 0, 0)).toBe(ROOT)
    expect(decode(ROOT)).toEqual({ level: 0, x: 0, y: 0, z: 0 })
    expect(() => encode(0, 1, 0, 0)).toThrow('EDIT_BRICK_UNKNOWN')
    expect(() => encode(40, 0, 0, 0)).toThrow('EDIT_BRICK_UNKNOWN')
    // the parent of every child equals the key; every brick but the deepest has 8 children
    for (let i = 0; i < 20_000; i++) {
      const level = Math.floor(rand() * 39)
      const extent = 2 ** level
      const k = encode(level, drawCoord(extent), drawCoord(extent), drawCoord(extent))
      const kids = children(k)
      expect(kids).toHaveLength(8)
      for (const child of kids) {
        expect(parent(child)).toBe(k)
        expect(decode(child).level).toBe(level + 1)
      }
    }
    expect(children(encode(39, 0, 0, 0))).toHaveLength(0)
    expect(() => parent(ROOT)).toThrow('EDIT_BRICK_UNKNOWN')
    // a neighbour step across the root octants is exact: level 3 brick (3, 4, 5) steps +x to (4, 4, 5)
    const across = neighbour(encode(3, 3, 4, 5), 1, 0, 0)
    expect(decode(across)).toEqual({ level: 3, x: 4, y: 4, z: 5 })
    expect(across).not.toBe(encode(3, 3, 4, 5))
    // the 26 neighbours of an interior brick decode to the stepped coordinates
    const inner = encode(4, 8, 9, 10)
    let steps = 0
    for (let dz = -1; dz <= 1; dz++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0 && dz === 0) continue
          steps++
          expect(neighbour(inner, dx, dy, dz)).toBe(encode(4, 8 + dx, 9 + dy, 10 + dz))
        }
      }
    }
    expect(steps).toBe(26)
    // a step out of the root cube and the step to self refuse
    expect(() => neighbour(encode(3, 7, 0, 0), 1, 0, 0)).toThrow('EDIT_BRICK_UNKNOWN')
    expect(() => neighbour(inner, 0, 0, 0)).toThrow('EDIT_BRICK_UNKNOWN')
    // setting an unused path bit refuses; a used bit names the next brick
    const five = BigInt(`0x${encode(5, 13, 21, 8)}`)
    const withBit = (bit: bigint) => ((five | (1n << bit)).toString(16)).padStart(32, '0')
    expect(() => decode(withBit(12n))).toThrow('EDIT_BRICK_UNKNOWN') // level 5 uses path bits 0..11
    expect(() => decode(withBit(118n))).toThrow('EDIT_BRICK_UNKNOWN') // the top path bit is never used
    expect(() => decode('00000000000000000000000000000001')).toThrow('EDIT_BRICK_UNKNOWN') // the root keeps its path zero
    expect(() => decode(withBit(5n))).not.toThrow() // bit 5 of the path is used at level 5
    // a level above 39 and a malformed string refuse
    expect(() => decode((40n << 119n).toString(16).padStart(32, '0'))).toThrow('EDIT_BRICK_UNKNOWN')
    expect(() => decode('')).toThrow('EDIT_BRICK_UNKNOWN')
    expect(() => decode('0'.repeat(31))).toThrow('EDIT_BRICK_UNKNOWN')
    expect(() => decode('0'.repeat(32) + '0')).toThrow('EDIT_BRICK_UNKNOWN')
    expect(() => decode(ROOT.replace('0', 'g'))).toThrow('EDIT_BRICK_UNKNOWN')
  }, 120_000)
})
