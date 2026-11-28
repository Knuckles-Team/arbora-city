/**
 * @file prng.ts
 * @description The simulation's only source of randomness (CITY-SOURCE-R003).
 * A single seeded PRNG (mulberry32) drives every random draw the simulation
 * makes, so a run is replayable (R029) and the sim tests can assert exact
 * sequences. `Math.random()` is never called inside the simulation — the PRNG
 * is created here, injected into the sim, and (for tests and replay) replaced
 * with an identically-seeded instance.
 */
/** A deterministic uniform-precision random draw in [0, 1). */
export type Prng = () => number;
/** The fixed default seed: a run with no explicit seed is reproducible. */
export declare const DEFAULT_SEED = 20261115;
/**
 * mulberry32 — a small, fast, well-distributed 32-bit PRNG. The same seed
 * yields the same sequence everywhere, which is what makes the simulation
 * deterministic and its replay (R029) exact.
 */
export declare function mulberry32(seed: number): Prng;
/** The default seeded PRNG the simulation boots with. */
export declare function defaultPrng(): Prng;
//# sourceMappingURL=prng.d.ts.map