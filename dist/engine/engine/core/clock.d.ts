/**
 * @file clock.ts
 * @description The one epoch-time seam of the city core (CITY-SOURCE-R003).
 * Simulation code reads the in-game clock and the seeded PRNG, never the wall
 * clock. The few records that carry an epoch stamp (provisioning tickets) take
 * it from here, so a test or replay injects it and nothing in `core/` calls
 * `Date.now`.
 */
/** Epoch milliseconds from the injected source. */
export declare function epochMs(): number;
/** Inject the epoch source (tests, replay); returns a function that restores the previous one. */
export declare function setEpochClock(next: () => number): () => void;
//# sourceMappingURL=clock.d.ts.map