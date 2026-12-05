// spec: CITY-RUNTIME-R005.2, CITY-RUNTIME-R005.3
/**
 * @file index.ts
 * @description The time-speed system public API: the speed controller of
 * CITY-RUNTIME-R005.2 and the day/night ratio and accelerated mode of
 * CITY-RUNTIME-R005.3.
 */
export type { TimeSpeedConfig } from './speed'
export { TimeSpeedController, getTimeSpeedController } from './speed'
export { DayNightRatioController, getDayNightRatioController } from './ratio'
export {
  ACCELERATION_FACTOR,
  disableAcceleratedTime,
  enableAcceleratedTime,
  getEffectiveGameMinutesPerRealSecond,
  isAccelerated,
  setTimeSpeedMode,
  toggleAcceleratedTime,
  type TimeSpeedMode,
} from './accelerate'
