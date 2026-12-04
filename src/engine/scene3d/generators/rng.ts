/**
 * @file rng.ts
 * @description The one random generator of the simulation (CITY-ARCH-R001):
 * this module re-exports the mulberry32 instance from
 * `src/engine/core/prng.ts` — the only generator the codebase carries. It
 * used to carry its own copy of the same algorithm; the two definitions
 * were identical but the repository now has one source of truth.
 */
// spec: CITY-ARCH-R001

export { mulberry32, defaultPrng } from '../../core/prng'
