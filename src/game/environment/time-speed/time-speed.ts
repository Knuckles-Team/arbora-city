// GAME-ENVIRONMENT-TIME-SPEED-R001 — Time progression speed setting
// GAME-ENVIRONMENT-TIME-SPEED-R002 — Day/night ratio adjustment
// GAME-ENVIRONMENT-TIME-SPEED-R003 — Accelerated time progression mode

/** Time speed settings. */
export interface TimeSpeedSettings {
  /** Time progression multiplier. 1 = real-time, 2 = 2x speed. */
  speed: number;
  /** Day duration ratio (fraction of day that is day). */
  dayRatio: number;
  /** Whether accelerated time is enabled. */
  accelerated: boolean;
  /** Acceleration multiplier when enabled. */
  accelerationFactor: number;
}

/** Time speed controller. */
export class TimeSpeedController {
  private settings: TimeSpeedSettings = {
    speed: 1,
    dayRatio: 0.5,
    accelerated: false,
    accelerationFactor: 4,
  };

  /**
   * Set the time progression speed.
   */
  setSpeed(speed: number): void {
    this.settings.speed = Math.max(0.1, speed);
  }

  /**
   * Set the ratio of day to night duration.
   * @param ratio 0-1, where 0.5 means equal day/night.
   */
  setDayNightRatio(ratio: number): void {
    this.settings.dayRatio = Math.max(0, Math.min(1, ratio));
  }

  /**
   * Enable accelerated time progression.
   */
  enableAcceleration(enable: boolean): void {
    this.settings.accelerated = enable;
    if (enable) {
      this.settings.speed *= this.settings.accelerationFactor;
    } else {
      this.settings.speed /= this.settings.accelerationFactor;
    }
  }

  /**
   * Get the current effective time speed.
   */
  getEffectiveSpeed(): number {
    return this.settings.accelerated
      ? this.settings.speed * this.settings.accelerationFactor
      : this.settings.speed;
  }

  /**
   * Get the current settings.
   */
  getSettings(): TimeSpeedSettings {
    return this.settings;
  }

  /**
   * Advance time by the given amount using current speed.
   */
  advanceTime(baseTicks: number): number {
    return baseTicks * this.getEffectiveSpeed();
  }
}
