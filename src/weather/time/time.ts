// GAME-WEATHER-TIME-R001 — Day-night cycle progression over time
// GAME-WEATHER-TIME-R002 — Sunrise visual rendering
// GAME-WEATHER-TIME-R003 — Sunset visual rendering
// GAME-WEATHER-TIME-R004 — Ambient light adjustment based on time of day
// GAME-WEATHER-TIME-R005 — Sun position adjustment in the sky
// GAME-WEATHER-TIME-R006 — Night vision mode during nighttime
// GAME-WEATHER-TIME-R007 — Moon phase tracking and display
// GAME-WEATHER-TIME-R008 — NPC behavior modification based on time of day

/** Time of day phase. */
export const TimePhase = {
  Dawn: 'dawn' as const,
  Morning: 'morning' as const,
  Day: 'day' as const,
  Dusk: 'dusk' as const,
  Night: 'night' as const,
  Midnight: 'midnight' as const,
} as const;
export type TimePhase = typeof TimePhase[keyof typeof TimePhase];

/** Moon phase. */
export const MoonPhase = {
  NewMoon: 'new_moon' as const,
  WaxingCrescent: 'waxing_crescent' as const,
  FirstQuarter: 'first_quarter' as const,
  WaxingGibbous: 'waxing_gibbous' as const,
  FullMoon: 'full_moon' as const,
  WaningGibbous: 'waning_gibbous' as const,
  LastQuarter: 'last_quarter' as const,
  WaningCrescent: 'waning_crescent' as const,
} as const;
export type MoonPhase = typeof MoonPhase[keyof typeof MoonPhase];

/** Time of day state. */
export interface TimeState {
  /** Current time as fraction of day (0-1). 0 = midnight, 0.25 = noon, 0.5 = next midnight. */
  timeOfDay: number;
  /** Current phase. */
  phase: TimePhase;
  /** Sun position angle (0-360 degrees). */
  sunAngle: number;
  /** Ambient light level (0-1). */
  ambientLight: number;
  /** Whether night vision is active. */
  nightVision: boolean;
  /** Current moon phase. */
  moonPhase: MoonPhase;
  /** Moon illumination (0-1). */
  moonIllumination: number;
  /** Sunrise time fraction. */
  sunriseTime: number;
  /** Sunset time fraction. */
  sunsetTime: number;
}

/** Time controller. */
export class TimeController {
  private state: TimeState;
  private dayDuration: number = 60; // ticks per full day
  private tickCount: number = 0;
  private timeSpeed: number = 1;

  private sunriseColor = '#FF8C00';
  private sunsetColor = '#FF6347';

  constructor() {
    this.state = {
      timeOfDay: 0,
      phase: TimePhase.Night,
      sunAngle: 0,
      ambientLight: 0,
      nightVision: false,
      moonPhase: MoonPhase.FullMoon,
      moonIllumination: 1,
      sunriseTime: 0.25, // 6 AM
      sunsetTime: 0.75,  // 6 PM
    };
  }

  /**
   * Progress the day-night cycle over time.
   */
  progress(): TimeState {
    this.tickCount++;

    // Advance time
    this.state.timeOfDay += (1 / this.dayDuration) * this.timeSpeed;

    // Wrap around
    if (this.state.timeOfDay >= 1) {
      this.state.timeOfDay -= 1;
      this.advanceMoonPhase();
    }

    // Update phase
    this.updatePhase();

    // Update sun position
    this.updateSunPosition();

    // Update ambient light
    this.updateAmbientLight();

    // Night vision
    this.state.nightVision = this.state.phase === TimePhase.Night || this.state.phase === TimePhase.Midnight;

    return this.state;
  }

  /**
   * Render sunrise visual effects.
   * Returns the sunrise color gradient.
   */
  getSunriseColor(): string {
    return this.sunriseColor;
  }

  /**
   * Render sunset visual effects.
   * Returns the sunset color gradient.
   */
  getSunsetColor(): string {
    return this.sunsetColor;
  }

  /**
   * Adjust ambient light based on time of day.
   */
  getAmbientLight(): number {
    return this.state.ambientLight;
  }

  /**
   * Adjust sun position in the sky.
   */
  getSunPosition(): { x: number; y: number } {
    const angle = this.state.sunAngle * (Math.PI / 180);
    return {
      x: Math.cos(angle) * 512 + 256,
      y: Math.sin(angle) * 256 + 128,
    };
  }

  /**
   * Enable night vision mode during nighttime.
   */
  enableNightVision(enable: boolean): void {
    this.state.nightVision = enable;
  }

  /**
   * Track moon phase.
   */
  getMoonPhase(): MoonPhase {
    return this.state.moonPhase;
  }

  /**
   * Get moon illumination level.
   */
  getMoonIllumination(): number {
    return this.state.moonIllumination;
  }

  /**
   * Modify NPC behavior based on time of day.
   * Returns the behavior modifier for NPCs.
   */
  getNPCBehaviorModifier(): { activityLevel: number; sleepiness: number } {
    const t = this.state.timeOfDay;
    let activityLevel = 1;
    let sleepiness = 0;

    if (t < 0.2) {
      // Early morning
      activityLevel = 0.3;
      sleepiness = 0.7;
    } else if (t < 0.5) {
      // Morning to noon
      activityLevel = 1.0;
      sleepiness = 0;
    } else if (t < 0.75) {
      // Afternoon
      activityLevel = 0.8;
      sleepiness = 0.1;
    } else {
      // Evening to night
      activityLevel = 0.2;
      sleepiness = 0.9;
    }

    return { activityLevel, sleepiness };
  }

  /**
   * Set the day-night cycle duration in ticks.
   */
  setDayDuration(ticks: number): void {
    this.dayDuration = ticks;
  }

  /**
   * Set time progression speed.
   */
  setTimeSpeed(speed: number): void {
    this.timeSpeed = Math.max(0.1, speed);
  }

  private updatePhase(): void {
    const t = this.state.timeOfDay;
    if (t < 0.2) this.state.phase = TimePhase.Night;
    else if (t < 0.25) this.state.phase = TimePhase.Dawn;
    else if (t < 0.45) this.state.phase = TimePhase.Morning;
    else if (t < 0.55) this.state.phase = TimePhase.Day;
    else if (t < 0.75) this.state.phase = TimePhase.Dusk;
    else this.state.phase = TimePhase.Night;
  }

  private updateSunPosition(): void {
    // Sun rises at sunriseTime, sets at sunsetTime
    const t = this.state.timeOfDay;
    if (t >= this.state.sunriseTime && t <= this.state.sunsetTime) {
      const progress = (t - this.state.sunriseTime) / (this.state.sunsetTime - this.state.sunriseTime);
      this.state.sunAngle = progress * 180;
    } else {
      this.state.sunAngle = 270; // Below horizon
    }
  }

  private updateAmbientLight(): void {
    const t = this.state.timeOfDay;
    if (t >= this.state.sunriseTime && t <= 0.5) {
      // Dawn to noon: light increases
      const progress = (t - this.state.sunriseTime) / (0.5 - this.state.sunriseTime);
      this.state.ambientLight = progress;
    } else if (t > 0.5 && t <= this.state.sunsetTime) {
      // Noon to dusk: light decreases
      const progress = (t - 0.5) / (this.state.sunsetTime - 0.5);
      this.state.ambientLight = 1 - progress;
    } else {
      // Night
      this.state.ambientLight = 0;
    }
  }

  private advanceMoonPhase(): void {
    const phases: MoonPhase[] = [
      MoonPhase.NewMoon,
      MoonPhase.WaxingCrescent,
      MoonPhase.FirstQuarter,
      MoonPhase.WaxingGibbous,
      MoonPhase.FullMoon,
      MoonPhase.WaningGibbous,
      MoonPhase.LastQuarter,
      MoonPhase.WaningCrescent,
    ];

    const currentIdx = phases.indexOf(this.state.moonPhase);
    const nextIdx = (currentIdx + 1) % phases.length;
    this.state.moonPhase = phases[nextIdx];

    // Update illumination
    const illuminations: Record<MoonPhase, number> = {
      [MoonPhase.NewMoon]: 0,
      [MoonPhase.WaxingCrescent]: 0.25,
      [MoonPhase.FirstQuarter]: 0.5,
      [MoonPhase.WaxingGibbous]: 0.75,
      [MoonPhase.FullMoon]: 1,
      [MoonPhase.WaningGibbous]: 0.75,
      [MoonPhase.LastQuarter]: 0.5,
      [MoonPhase.WaningCrescent]: 0.25,
    };
    this.state.moonIllumination = illuminations[this.state.moonPhase];
  }

  /**
   * Get current state.
   */
  getState(): TimeState {
    return this.state;
  }
}
