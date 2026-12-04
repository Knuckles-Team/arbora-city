/**
 * @file constants.ts
 * @description The constants the simulation worker runs on fixed time
 * (CITY-RUNTIME-R001.1): a 20 Hz tick of 50 ms, the fixed substeps of the
 * physics step, the catch-up cap of the accumulator, and the entity bound
 * of the one snapshot layout. The engine never reads the clock for these.
 */
// spec: CITY-RUNTIME-R001.1

/** Simulation ticks per second: one step is one 50 ms tick. */
export const SIM_TICK_HZ = 20
/** Milliseconds per tick. */
export const TICK_MS = 1000 / SIM_TICK_HZ
/** Fixed substeps per physics step (CITY-AVATAR-R009). */
export const PHYSICS_SUBSTEPS = 3
/** At most this many steps run per wake; a longer stall drops the remainder. */
export const MAX_CATCHUP_TICKS = 5
/** The slots of one snapshot layout (CITY-RUNTIME-R001.2). */
export const MAX_ENTITIES = 16384
