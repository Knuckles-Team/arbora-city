// GAME-ENVIRONMENT-CLOCK — Clock subsystem public API

export {
  type ClockConfig,
  ClockTickController,
  getClockTickController,
} from './tick';
export { progressTime, getTimeOfDay, isInTimeRange } from './progress';
export {
  type ClockEvent,
  ClockEventManager,
  getClockEventManager,
} from './event';
