/**
 * @file clock.ts
 * @description The city's one clock: the epoch seam of the city core
 * (CITY-SOURCE-R003) and the game-day seam of the spine. Simulation code reads
 * the in-game clock and the seeded PRNG, never the wall clock. The few records
 * that carry an epoch stamp (provisioning tickets) take epoch time from here,
 * so a test or replay injects it and nothing in `core/` calls `Date.now`. The
 * campaign's game day has its one owner here too: the settlement economy's
 * `day` is the clock's face in saved state, and the campaign machine advances
 * it through `advanceDay` and no one else.
 */

let source: () => number = () => Math.floor(performance.timeOrigin + performance.now())

/** Epoch milliseconds from the injected source. */
export function epochMs(): number {
  return source()
}

/** Inject the epoch source (tests, replay); returns a function that restores the previous one. */
export function setEpochClock(next: () => number): () => void {
  const previous = source
  source = next
  return () => {
    source = previous
  }
}

// ---- The game clock (the spine's one day) -----------------------------------

/** A settlement whose economy carries the clock's day. */
export interface DayOwner {
  readonly economy: { readonly day: number }
}

/** The game day a settlement has reached — the clock's saved face. */
export function dayOf(city: DayOwner): number {
  return city.economy.day
}

/**
 * Advance the game clock one day — the campaign's one day writer. The campaign
 * machine calls it on a manual step or an automatic tick (CITY-WORLD-R122);
 * the economy tick reads the day, never advances it. Pure: the input is
 * untouched.
 */
export function advanceDay<T extends DayOwner>(city: T): T {
  return { ...city, economy: { ...city.economy, day: city.economy.day + 1 } } as T
}

/** Real seconds one campaign day takes at governor pace; the plan pins 1600 ms. */
export const GOVERNOR_DAY_REAL_S = 1.6
