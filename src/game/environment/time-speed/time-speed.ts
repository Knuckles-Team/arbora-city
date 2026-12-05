// spec: CITY-RUNTIME-R005.2
/**
 * @file time-speed.ts
 * @description The public face of the time-speed module: it re-exports the
 * `TimeSpeedConfig`, `TimeSpeedController` and `getTimeSpeedController` of
 * `speed.ts` so both files named by the row carry the exported names. The
 * day/night ratio and the accelerated mode live in `ratio.ts` and
 * `accelerate.ts` (CITY-RUNTIME-R005.3).
 */
export type { TimeSpeedConfig } from './speed'
export { TimeSpeedController, getTimeSpeedController } from './speed'
