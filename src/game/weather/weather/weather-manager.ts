// GAME-WEATHER-SYSTEM-R001 — Clear sky weather with no precipitation
// GAME-WEATHER-SYSTEM-R002 — Cloudy sky weather with reduced visibility
// GAME-WEATHER-SYSTEM-R003 — Rainy weather with particle effects and wet surfaces
// GAME-WEATHER-SYSTEM-R004 — Snowy weather with snow particles and white surfaces
// GAME-WEATHER-SYSTEM-R005 — Foggy weather with reduced visibility distance
// GAME-WEATHER-SYSTEM-R006 — Storm weather with rain, wind, and lightning
// GAME-WEATHER-SYSTEM-R007 — Smooth transition between weather types
// GAME-WEATHER-SYSTEM-R008 — Random weather selection based on probabilities
// GAME-WEATHER-SYSTEM-R009 — Weather impacts on gameplay (visibility, traction, sound)
// GAME-WEATHER-SYSTEM-R010 — Weather duration before transitioning

/** Weather type enum. */
export enum WeatherType {
  Clear = 'clear',
  Cloudy = 'cloudy',
  Rain = 'rain',
  Snow = 'snow',
  Fog = 'fog',
  Storm = 'storm',
}

/** Weather configuration with visual and gameplay properties. */
export interface WeatherConfig {
  type: WeatherType;
  /** Sky color as hex string (default: #87CEEB). */
  skyColor: string;
  /** Visibility distance in units (default: 1000). */
  visibility: number;
  /** Precipitation intensity (0-1). */
  precipitationIntensity: number;
  /** Ground wetness effect (0-1). */
  wetness: number;
  /** Surface traction modifier (0-1, 1 = normal). */
  traction: number;
  /** Audio environment modifier (0-1). */
  audioAmbience: number;
  /** Wind strength (0-1). */
  windStrength: number;
}

/** Weather manager. */
export class WeatherManager {
  private currentWeather: WeatherType = WeatherType.Clear;
  private targetWeather: WeatherType | null = null;
  private transitionProgress: number = 1;
  private previousWeather: WeatherType = WeatherType.Clear;

  private duration: number = 600; // ticks
  private tickCount: number = 0;
  private randomEnabled: boolean = false;
  private probabilities: Partial<Record<WeatherType, number>> = {
    [WeatherType.Clear]: 0.4,
    [WeatherType.Cloudy]: 0.2,
    [WeatherType.Rain]: 0.2,
    [WeatherType.Snow]: 0.1,
    [WeatherType.Fog]: 0.05,
    [WeatherType.Storm]: 0.05,
  };

  /**
   * Set clear weather.
   */
  setClear(): void {
    this.transitionTo(WeatherType.Clear);
  }

  /**
   * Set cloudy weather.
   */
  setCloudy(): void {
    this.transitionTo(WeatherType.Cloudy);
  }

  /**
   * Set rain weather.
   */
  setRain(): void {
    this.transitionTo(WeatherType.Rain);
  }

  /**
   * Set snow weather.
   */
  setSnow(): void {
    this.transitionTo(WeatherType.Snow);
  }

  /**
   * Set fog weather.
   */
  setFog(): void {
    this.transitionTo(WeatherType.Fog);
  }

  /**
   * Set storm weather.
   */
  setStorm(): void {
    this.transitionTo(WeatherType.Storm);
  }

  /**
   * Transition smoothly between weather types.
   */
  private transitionTo(weather: WeatherType): void {
    if (weather === this.currentWeather && weather === this.targetWeather) return;

    this.previousWeather = this.currentWeather;
    this.targetWeather = weather;
    // Only reset progress if the previous transition was complete
    if (this.transitionProgress >= 1) {
      this.transitionProgress = 0;
    }
    // If still transitioning, keep the current progress
  }

  /**
   * Randomly select a weather type based on probabilities.
   */
  randomWeather(): WeatherType {
    const rand = Math.random();
    let cumulative = 0;

    for (const [type, prob] of Object.entries(this.probabilities)) {
      cumulative += prob ?? 0;
      if (rand <= cumulative) {
        return type as WeatherType;
      }
    }

    return WeatherType.Clear;
  }

  /**
   * Get the effective weather type (target during transition, current otherwise).
   */
  private getEffectiveWeather(): WeatherType {
    if (this.targetWeather && this.transitionProgress >= 1) {
      return this.targetWeather;
    }
    if (this.targetWeather) return this.targetWeather;
    return this.currentWeather;
  }

  /**
   * Get weather impact values for gameplay.
   * Returns visibility, traction, and audio modifiers.
   */
  getImpact(): { visibility: number; traction: number; audioAmbience: number } {
    const config = this.getConfig();
    return {
      visibility: config.visibility,
      traction: config.traction,
      audioAmbience: config.audioAmbience,
    };
  }

  /**
   * Set the duration for a weather type before transitioning.
   */
  setDuration(ticks: number): void {
    this.duration = ticks;
  }

  /**
   * Enable or disable random weather selection.
   */
  enableRandom(enable: boolean): void {
    this.randomEnabled = enable;
  }

  /**
   * Tick the weather system.
   * Handles transitions, duration, and random selection.
   */
  tick(): WeatherType {
    // Handle transition animation
    if (this.targetWeather && this.transitionProgress < 1) {
      this.transitionProgress = Math.min(1, this.transitionProgress + 0.05);
    }

    this.tickCount++;

    // Check duration
    if (this.tickCount >= this.duration && this.targetWeather) {
      this.currentWeather = this.targetWeather;
      this.targetWeather = null;
      this.tickCount = 0;
    }

    // Random weather selection
    if (this.randomEnabled && this.tickCount >= this.duration) {
      this.transitionTo(this.randomWeather());
      this.tickCount = 0;
    }

    return this.currentWeather;
  }

  /**
   * Get the current weather configuration.
   */
  getConfig(): WeatherConfig {
    const weather = this.getEffectiveWeather();
    switch (weather) {
      case WeatherType.Clear:
        return {
          type: WeatherType.Clear,
          skyColor: '#87CEEB',
          visibility: 1000,
          precipitationIntensity: 0,
          wetness: 0,
          traction: 1.0,
          audioAmbience: 0.3,
          windStrength: 0,
        };
      case WeatherType.Cloudy:
        return {
          type: WeatherType.Cloudy,
          skyColor: '#B0B0B0',
          visibility: 800,
          precipitationIntensity: 0,
          wetness: 0,
          traction: 1.0,
          audioAmbience: 0.5,
          windStrength: 0.1,
        };
      case WeatherType.Rain:
        return {
          type: WeatherType.Rain,
          skyColor: '#555555',
          visibility: 500,
          precipitationIntensity: 0.8,
          wetness: 1.0,
          traction: 0.7,
          audioAmbience: 0.9,
          windStrength: 0.3,
        };
      case WeatherType.Snow:
        return {
          type: WeatherType.Snow,
          skyColor: '#D0D0D0',
          visibility: 400,
          precipitationIntensity: 0.6,
          wetness: 0.5,
          traction: 0.5,
          audioAmbience: 0.4,
          windStrength: 0.2,
        };
      case WeatherType.Fog:
        return {
          type: WeatherType.Fog,
          skyColor: '#AAAAAA',
          visibility: 100,
          precipitationIntensity: 0,
          wetness: 0,
          traction: 1.0,
          audioAmbience: 0.2,
          windStrength: 0.1,
        };
      case WeatherType.Storm:
        return {
          type: WeatherType.Storm,
          skyColor: '#222222',
          visibility: 200,
          precipitationIntensity: 1.0,
          wetness: 1.0,
          traction: 0.4,
          audioAmbience: 1.0,
          windStrength: 0.8,
        };
    }
  }

  /**
   * Get the effective weather type (target during transition, current otherwise).
   */
  getEffectiveWeather(): WeatherType {
    if (this.targetWeather) return this.targetWeather;
    return this.currentWeather;
  }

  /**
   * Get current weather type.
   */
  getCurrent(): WeatherType {
    return this.getEffectiveWeather();
  }

  /**
   * Get transition progress (0-1).
   */
  getTransitionProgress(): number {
    return this.transitionProgress;
  }
}
