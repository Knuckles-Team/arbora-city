// GAME-ENVIRONMENT-CLOCK — Clock subsystem public API

export {
  ClockConfig,
  ClockTickController,
  getClockTickController,
} from './tick.ts';
export { progressTime, getTimeOfDay, isInTimeRange } from './progress.ts';
export {
  ClockEvent,
  ClockEventManager,
  getClockEventManager,
} from './event.ts';
