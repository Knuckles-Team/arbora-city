// GAME-ENVIRONMENT-CLOCK-R002 — Time progression

import { getClockTickController, ClockConfig } from './tick.ts';

/**
 * Progress the game clock by advancing game time.
 * Returns the total minutes elapsed since clock start.
 */
export function progressTime(minutes: number): number {
  const controller = getClockTickController();
  const config = controller.getConfig();

  // Each tick advances timePerTick minutes; accumulate total minutes
  const totalMinutes = config.tickCount * config.timePerTick + minutes;
  return totalMinutes;
}

/**
 * Calculate the game time of day from total minutes.
 * Returns an object with hours and minutes [0..24).
 */
export function getTimeOfDay(totalMinutes: number): { hours: number; minutes: number } {
  const mod = totalMinutes % (24 * 60);
  return {
    hours: Math.floor(mod / 60),
    minutes: Math.floor(mod % 60),
  };
}

/**
 * Check if the current game time falls within a given hour range.
 * @param totalMinutes - Total minutes from progressTime
 * @param startHour - Start hour (0-23)
 * @param endHour - End hour (0-23), inclusive
 */
export function isInTimeRange(
  totalMinutes: number,
  startHour: number,
  endHour: number
): boolean {
  const time = getTimeOfDay(totalMinutes);
  const currentHour = time.hours * 60 + time.minutes;
  const start = startHour * 60;
  const end = endHour * 60 + 59;

  if (start <= end) {
    return currentHour >= start && currentHour <= end;
  }
  // Wraps around midnight
  return currentHour >= start || currentHour <= end;
}
