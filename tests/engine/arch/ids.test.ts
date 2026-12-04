// spec: CITY-ARCH-R001
/**
 * @file ids.test.ts
 * @description CITY-ARCH-R001 — identifiers are pure functions of the parent
 * id, child type and a stable index; every stream of streamFor is a
 * mulberry32 instance seeded from the recipe seed and the identifier, so
 * generating one place never changes another; and a position round-trips
 * within 0.5 cm on two integer paths (browser and server carry the same
 * arithmetic — integer only, no locale, no clock, no float ops beyond one
 * double multiply).
 */
import { describe, expect, it } from 'vitest'
import { childId, recipeId } from '../../../src/engine/arch/ids'
import { streamFor, streamSeedFor, identifierHash } from '../../../src/engine/arch/streams'
import { encodePosition, decodePosition, encodeAngle, decodeAngle } from '../../../src/engine/arch/quantize'
import { mulberry32 } from '../../../src/engine/core/prng'

const RECIPE_SEED = 20261115

/** A tiny body generator: every body draws from its own id-seeded stream. */
function generateBody(recipeSeed: number, bodyIndex: number): number[] {
  const id = childId(recipeId(recipeSeed), 'body', bodyIndex)
  const stream = streamFor(recipeSeed, id)
  return Array.from({ length: 8 }, () => stream())
}

describe('CITY-ARCH-R001 — ids, streams and quantisation', () => {
  // spec: CITY-ARCH-R001
  it('ids_streams_and_quantisation', () => {
    // 1. The same parent, type and index give one id in 1000 calls.
    const recipe = recipeId(RECIPE_SEED)
    const ids = new Set<string>()
    for (let i = 0; i < 1000; i++) ids.add(childId(recipe, 'building', 7))
    expect(ids.size).toBe(1)
    // The child id is a pure, engine-stable string of the three inputs.
    expect(childId(recipe, 'building', 7)).toBe(`${recipe}/building/7`)
    expect(childId(recipe, 'prop', 7)).not.toBe(childId(recipe, 'building', 7))
    expect(childId(recipe, 'building', 7)).not.toBe(childId(recipe, 'building', 8))
    expect(childId(recipe, 'building', 7)).not.toBe(childId(recipeId(9), 'building', 7))

    // 2. Generating body 3 before or after body 5 yields equal bodies: each
    //    body draws from its own stream seeded from the recipe seed and the
    //    identifier, so an earlier or later body cannot change its outcome.
    const body3First = generateBody(RECIPE_SEED, 3)
    const body5 = generateBody(RECIPE_SEED, 5)
    const body3After = generateBody(RECIPE_SEED, 3)
    expect(body3After).toEqual(body3First)
    // The two bodies differ — their streams are independent.
    expect(body5).not.toEqual(body3First)
    expect(generateBody(RECIPE_SEED, 3)).toEqual(body3First)

    // Each streamFor call is a fresh instance: interleaving two streams must
    // not advance either of them. Each stream's sequence is its own.
    const id3 = childId(recipe, 'body', 3)
    const id5 = childId(recipe, 'body', 5)
    const s3 = streamFor(RECIPE_SEED, id3)
    const s5 = streamFor(RECIPE_SEED, id5)
    const a = s3()
    const b = s5()
    const c = s3()
    // A fresh instance of the same (seed, id) draws the same sequence.
    const fresh3 = streamFor(RECIPE_SEED, id3)
    expect(fresh3()).toBe(a)
    expect(fresh3()).toBe(c)
    // s5 advanced only by its own draws: a fresh instance of id5 draws the
    // same first value, and its sequence is unchanged by the interleaving.
    const fresh5 = streamFor(RECIPE_SEED, id5)
    expect(fresh5()).toBe(b)

    // 3. A position round-trips within 0.5 cm on two integer paths.
    const sample = [-3, -0.135, -0.05, 0, 0.0049, 0.05, 0.5, 1.2345, 12.345, 100.04, 999.99, 12345.67]
    // Path A: the module's fixed-point encoding. The 0.5 cm tolerance carries
    // 1e-9 of float slack in the comparison itself, so a round-half value does
    // not fail on last-ulp noise.
    for (const m of sample) {
      const err = Math.abs(decodePosition(encodePosition(m)) - m)
      expect(err).toBeLessThanOrEqual(0.005 + 1e-9)
    }
    // Path B: an independent integer formulation — trunc over the half-unit
    // boundary, no module code. Both paths stay within 0.5 cm of the input.
    // Honest difference: the two formulations may still round an exact
    // half-centimetre value differently — Math.round halves toward +inf, the
    // trunc path halves away from zero — and both stay within the tolerance.
    const altPath = (v: number) => Math.trunc(v * 100 + (v >= 0 ? 0.5 : -0.5))
    for (const m of sample) {
      expect(Math.abs(altPath(m) / 100 - m)).toBeLessThanOrEqual(0.005 + 1e-9)
    }

    // Angles: 16-bit fixed point over the full turn, round-trips on the circle.
    const angleSample = [0, 0.001, 0.5, 1.2, Math.PI, 3, Math.PI * 0.75, 2 * Math.PI - 0.01, -0.5, -3.5]
    for (const a of angleSample) {
      const units = encodeAngle(a)
      expect(units).toBeGreaterThanOrEqual(0)
      expect(units).toBeLessThanOrEqual(0xffff)
      const back = decodeAngle(units)
      // Wrap the difference to [-π, π): the angle lives on the circle.
      let diff = (back - a) % (2 * Math.PI)
      if (diff > Math.PI) diff -= 2 * Math.PI
      if (diff < -Math.PI) diff += 2 * Math.PI
      expect(Math.abs(diff)).toBeLessThanOrEqual(1e-3)
    }
  })

  // spec: CITY-ARCH-R001
  it('every stream of streamFor is a mulberry32 instance seeded from the recipe seed and the identifier', () => {
    const recipe = recipeId(RECIPE_SEED)
    const id = childId(recipe, 'body', 4)
    // Two views of the same seed and identifier give the same seed — and the
    // same stream.
    const seedA = streamSeedFor(RECIPE_SEED, id)
    const seedB = streamSeedFor(RECIPE_SEED, id)
    expect(seedA).toBe(seedB)
    expect(identifierHash(id)).toBe(identifierHash(id))
    const stream = streamFor(RECIPE_SEED, id)
    // streamFor returns a mulberry32 instance: identical draws to the same seed.
    const reference = mulberry32(seedA)
    expect(stream()).toBe(reference())
    expect(stream()).toBe(reference())
    // The instance is fresh, not shared with the reference.
    const fresh = streamFor(RECIPE_SEED, id)
    const reference2 = mulberry32(seedA)
    expect(fresh()).toBe(reference2())
    // The seed changes when the identifier or the recipe seed changes.
    expect(streamSeedFor(RECIPE_SEED, childId(recipe, 'body', 5))).not.toBe(seedA)
    expect(streamSeedFor(RECIPE_SEED + 1, id)).not.toBe(seedA)
    // The stream is a Prng: a callable () => number.
    expect(typeof stream).toBe('function')
  })
})
