/**
 * @file simStateJson.ts
 * @description CITY-RUNTIME-R003.1: the JSON codec of the simulation state.
 * The codec lives apart from `step.ts` so the main thread can serialize and
 * restore a save without loading the stepping modules (CITY-RUNTIME-R001.1);
 * `step.ts` re-exports both functions for its existing importers.
 */
// part of the open rows CITY-RUNTIME-R003.1, CITY-RUNTIME-R003.2
import type { SimState } from './step'

// part of the open row CITY-RUNTIME-R003.1
/**
 * The JSON of the whole simulation state: every field of `SimState` is
 * JSON-safe, so a save stores the state exactly as it is, and the round-trip
 * is exact.
 */
export const serializeSimState = (state: SimState): string => JSON.stringify(state)

/** The state a serialized JSON stands for (CITY-RUNTIME-R003.1). */
export const deserializeSimState = (json: string): SimState => JSON.parse(json) as SimState
