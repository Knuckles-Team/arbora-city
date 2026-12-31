// spec: CITY-PERF-R019.6
/**
 * @file gpuCensus.ts
 * @description CITY-PERF-R019.6: memory has one table for each device class.
 * The planet view plans its memory from the profile table of
 * CITY-PERF-R019.6. A device that offers less buffer memory than the table's
 * ground store gets a smaller ground store in steps of 128 MiB and never
 * less than 512 MiB; one below 512 MiB refuses PLANET_MEMORY_REFUSED. The
 * other parts of the view keep their table value, and a missing or full disk
 * changes nothing but time. Caller chain: `requestPlanetDevice()` of
 * CITY-RENDER-R019.6 -> `planMemory(profile, limits)`.
 *
 * Determinism: a pure function of the profile and the limits; it reads no
 * clock, timer, random source or device.
 */

import { planetMemoryMiB, type PlanetMemoryMiB, type PlanetProfile } from './budgets'

/** The device limits `planMemory` reads. */
export interface PlanetLimits {
  /** The device's greatest buffer size in bytes: the adapter's `maxBufferSize`. */
  maxBufferBytes: number
}

const MIB = 1024 * 1024
/** The step of the ground store when a device offers less than its table. */
const GROUND_STEP_MIB = 128
/** The ground store never falls below this; a device below it is refused. */
const GROUND_FLOOR_MIB = 512

/**
 * Plan the planet view's memory for one device (CITY-PERF-R019.6). The
 * buffer limit bounds the ground store, the part of the view that lives in
 * buffers. A device offering at least the table's ground store gets the
 * whole table; less gets a ground store stepped down in
 * {@link GROUND_STEP_MIB} units and never below {@link GROUND_FLOOR_MIB};
 * below that floor the plan refuses with `PLANET_MEMORY_REFUSED`. The other
 * parts do not move.
 */
export function planMemory(profile: PlanetProfile, limits: PlanetLimits): PlanetMemoryMiB {
  const table = planetMemoryMiB(profile)
  const bufferMiB = limits.maxBufferBytes / MIB
  if (bufferMiB < GROUND_FLOOR_MIB) {
    throw new Error(
      `PLANET_MEMORY_REFUSED: the device offers ${bufferMiB} MiB of buffers, below the ${GROUND_FLOOR_MIB} MiB floor`,
    )
  }
  if (bufferMiB >= table.ground) return table
  const ground = Math.floor(bufferMiB / GROUND_STEP_MIB) * GROUND_STEP_MIB
  return { ...table, ground, total: table.total - table.ground + ground }
}
