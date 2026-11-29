// GAME-ENVIRONMENT-TIME-SPEED-R001 — Time progression speed

/**
 * Time speed configuration.
 */
export interface TimeSpeedConfig {
  /** Real seconds per game minute. Default: 1.0 = 1 real second = 1 game minute. */
  secondsPerGameMinute: number;
  /** Whether accelerated time is enabled. */
  accelerated: boolean;
  /** Acceleration multiplier when enabled. */
  accelerationMultiplier: number;
}

/**
 * Time speed controller.
 */
export class TimeSpeedController {
  private config: TimeSpeedConfig;

  constructor() {
    this.config = {
      secondsPerGameMinute: 1.0,
      accelerated: false,
      accelerationMultiplier: 10.0,
    };
  }

  /** Set the time progression speed. */
  setSpeed(secondsPerGameMinute: number): boolean {
    if (secondsPerGameMinute <= 0 || secondsPerGameMinute > 60) return false;
    this.config.secondsPerGameMinute = secondsPerGameMinute;
    return true;
  }

  /** Get the current speed. */
  getSpeed(): number {
    return this.config.secondsPerGameMinute;
  }

  /** Get the effective game minutes per real second. */
  getGameMinutesPerRealSecond(): number {
    return 60 / this.config.secondsPerGameMinute;
  }

  /** Get the full config. */
  getConfig(): TimeSpeedConfig {
    return { ...this.config };
  }
}

let controller: TimeSpeedController | null = null;

/** Get or create the singleton time speed controller. */
export function getTimeSpeedController(): TimeSpeedController {
  if (!controller) {
    controller = new TimeSpeedController();
  }
  return controller;
}
