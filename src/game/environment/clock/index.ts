// GAME-ENVIRONMENT-CLOCK — Clock subsystem public API

export {
  ClockConfig,
  ClockTickController,
  getClockTickController,
} from './tick';
export { progressTime, getTimeOfDay, isInTimeRange } from './progress';
export {
  ClockEvent,
  ClockEventManager,
  getClockEventManager,
} from './event';
