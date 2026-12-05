// spec: CITY-RUNTIME-R005.3
/**
 * @file accelerate.ts
 * @description Accelerated time is one switch on the speed controller:
 * `enableAcceleratedTime` multiplies the speed by 10 until
 * `disableAcceleratedTime`, and `toggleAcceleratedTime` flips it.
 * Acceleration is refused in live mode with `LIVE_SPEED_FIXED`, as for
 * `SetSpeed` (CITY-RUNTIME-R002.3). It reuses `getTimeSpeedController` of
 * `speed.ts`.
 */
import { ClockRefusal } from '../../../engine/runtime/clock'
import { getTimeSpeedController } from './speed'

/** The clock mode acceleration is refused in; `live` fixes the speed. */
export type TimeSpeedMode = 'demo' | 'live'

/** The factor acceleration multiplies the speed by. */
export const ACCELERATION_FACTOR = 10

let mode: TimeSpeedMode = 'demo'
let accelerated = false

/** The runtime reports the clock mode here; the default is `demo`. */
export function setTimeSpeedMode(next: TimeSpeedMode): void {
  mode = next
}

/** Whether accelerated time is on. */
export function isAccelerated(): boolean {
  return accelerated
}

/** Multiply the speed by 10 until `disableAcceleratedTime`. */
export function enableAcceleratedTime(): void {
  if (mode === 'live') throw new ClockRefusal('LIVE_SPEED_FIXED')
  accelerated = true
}

/** Restore the unaccelerated speed. */
export function disableAcceleratedTime(): void {
  accelerated = false
}

/** Flip the accelerated state. */
export function toggleAcceleratedTime(): void {
  if (accelerated) disableAcceleratedTime()
  else enableAcceleratedTime()
}

/**
 * The effective game minutes per real second: the controller's rate, times
 * `ACCELERATION_FACTOR` while accelerated.
 */
export function getEffectiveGameMinutesPerRealSecond(): number {
  const base = getTimeSpeedController().getGameMinutesPerRealSecond()
  return accelerated ? base * ACCELERATION_FACTOR : base
}
