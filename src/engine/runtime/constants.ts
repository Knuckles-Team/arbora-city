/**
 * @file constants.ts
 * @description The fixed numbers of the simulation tick (CITY-RUNTIME-R001.1).
 */

// part of the open row CITY-RUNTIME-R001.1
/** The simulation steps at 20 Hz. */
export const SIM_TICK_HZ = 20
/** Milliseconds per tick. */
export const TICK_MS = 50
/** Physics substeps per tick, each of 1/60 s (CITY-AVATAR-R009.7). */
export const PHYSICS_SUBSTEPS = 3
/** The most ticks one worker wake may run. */
export const MAX_CATCHUP_TICKS = 5
/** The most moving entities in one snapshot. */
export const MAX_ENTITIES = 16384

/** Seconds of one physics substep. */
export const PHYSICS_DT = 1 / 60
/** Standard gravity in m/s squared (CITY-AVATAR-R023). */
export const GRAVITY_EARTH = 9.81
