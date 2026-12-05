// spec: CITY-RUNTIME-R005.3
/**
 * @file ratio.ts
 * @description The day length is one controller: the share of day within the
 * 24 game hours, from 0 to 1, clamped, default 0.5. The sky and lighting read
 * the ratio from the clock sample.
 */

/** The minutes of one game day (CITY-RUNTIME-R002.3: a day is 1440 minutes). */
export const DAY_MINUTES = 1440

/** The day/night ratio controller. */
export class DayNightRatioController {
  private ratio = 0.5

  /**
   * Set the share of day to night within 24 game hours, clamped to 0..1.
   * @returns the stored ratio.
   */
  setDayNightRatio(ratio: number): number {
    this.ratio = Math.min(1, Math.max(0, ratio))
    return this.ratio
  }

  /** The stored share of day, 0..1. */
  getDayNightRatio(): number {
    return this.ratio
  }

  /** The day length in game minutes: the share of day times 1440. */
  getDayMinutes(): number {
    return this.ratio * DAY_MINUTES
  }
}

let controller: DayNightRatioController | null = null

/** Get or create the singleton day/night ratio controller. */
export function getDayNightRatioController(): DayNightRatioController {
  if (!controller) controller = new DayNightRatioController()
  return controller
}
