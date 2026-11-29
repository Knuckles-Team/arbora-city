// GAME-ENVIRONMENT-TIME-SPEED-R002 — Day/night ratio

/**
 * Day/night ratio configuration.
 */
export interface DayNightRatioConfig {
  /** Ratio of day hours to night hours. 1.0 = equal day and night. */
  dayNightRatio: number;
  /** Day hours (0-24). */
  dayHours: number;
  /** Night hours (0-24). */
  nightHours: number;
}

/**
 * Day/night ratio controller.
 */
export class DayNightRatioController {
  private config: DayNightRatioConfig;

  constructor() {
    this.config = { dayNightRatio: 1.0, dayHours: 12, nightHours: 12 };
  }

  /** Set the day/night ratio. */
  setRatio(ratio: number): boolean {
    if (ratio <= 0 || ratio > 10) return false;

    this.config.dayNightRatio = Math.round(ratio * 100) / 100;

    // Split 24 hours based on ratio
    const totalRatio = ratio + 1; // ratio = day/night, so night = 1 unit
    this.config.dayHours = Math.round((24 * ratio) / totalRatio);
    this.config.nightHours = 24 - this.config.dayHours;

    return true;
  }

  /** Get the current ratio. */
  getRatio(): number {
    return this.config.dayNightRatio;
  }

  /** Get day and night hour counts. */
  getHours(): { dayHours: number; nightHours: number } {
    return { ...this.config };
  }

  /** Check if a given hour is day or night. */
  isDayHour(hour: number): boolean {
    return hour < this.config.dayHours;
  }

  /** Get the full config. */
  getConfig(): DayNightRatioConfig {
    return { ...this.config };
  }
}

let controller: DayNightRatioController | null = null;

/** Get or create the singleton day/night ratio controller. */
export function getDayNightRatioController(): DayNightRatioController {
  if (!controller) {
    controller = new DayNightRatioController();
  }
  return controller;
}
