/**
 * @file rng.ts
 * @description The seeded PRNG shared by every generator
 * (OVERSTORY-DESIGN-R012.10): a small, deterministic mulberry32 so the
 * same seed always produces the same variation, in the browser and in
 * the node-side asset build.
 */
/** The seeded PRNG every generator shares: the same seed always gives the same sequence. */
export declare function mulberry32(seed: number): () => number;
//# sourceMappingURL=rng.d.ts.map