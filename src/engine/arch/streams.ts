/**
 * @file streams.ts
 * @description Per-identifier random streams (CITY-ARCH-R001). Every stream
 * of `streamFor` is a `mulberry32` instance — the one generator of the
 * simulation, exported by `src/engine/core/prng.ts` — seeded from the recipe
 * seed and the identifier, so generating one place never changes another. No
 * second generator is added: the same mulberry32 is the only PRNG.
 *
 * The seed is mixed with integer arithmetic only (FNV-1a hash of the id, then
 * xor and an imul), so the same recipe seed and identifier give the same stream
 * on every engine.
 */
// spec: CITY-ARCH-R001
import { mulberry32, type Prng } from '../core/prng'

/**
 * A stable 32-bit hash of an identifier (FNV-1a, integer only). The same
 * identifier gives the same hash on every engine.
 */
export function identifierHash(identifier: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < identifier.length; i++) {
    h ^= identifier.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** The seed a stream derives from the recipe seed and the identifier. */
export function streamSeedFor(recipeSeed: number, identifier: string): number {
  return Math.imul((recipeSeed ^ identifierHash(identifier)) >>> 0, 0x9e3779b1) >>> 0
}

/**
 * The random stream of one entity: a fresh `mulberry32` instance seeded from
 * the recipe seed and the identifier. Generating body 3 before or after body 5
 * yields equal bodies.
 */
export function streamFor(recipeSeed: number, identifier: string): Prng {
  return mulberry32(streamSeedFor(recipeSeed, identifier))
}
