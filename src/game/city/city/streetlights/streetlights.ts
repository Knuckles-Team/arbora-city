// GAME-CITY-STREETLIGHTS-R001 — Street light placement along road segments
// GAME-CITY-STREETLIGHTS-R002 — Street light type definition (sodium, LED, etc.)
// GAME-CITY-STREETLIGHTS-R003 — Toggle all street lights on and off
// GAME-CITY-STREETLIGHTS-R004 — Dim street lights to reduce brightness
// GAME-CITY-STREETLIGHTS-R005 — Turn off street lights during power outages

/** Street light type with different characteristics. */
export const StreetLightType = {
  Sodium: 'sodium',
  LED: 'led',
  Halogen: 'halogen',
} as const;
export type StreetLightType = (typeof StreetLightType)[keyof typeof StreetLightType];

/** Street light properties by type. */
interface LightTypeConfig {
  type: StreetLightType;
  /** Brightness factor (0-1). */
  maxBrightness: number;
  /** Color temperature in Kelvin. */
  colorTemperature: number;
  /** Lifespan in ticks. */
  lifespan: number;
  /** Energy consumption per tick. */
  energyCost: number;
}

/** Street light instance. */
export interface StreetLight {
  /** Unique light ID. */
  id: number;
  /** X coordinate on the tile map. */
  x: number;
  /** Y coordinate on the tile map. */
  y: number;
  /** Light type configuration. */
  type: StreetLightType;
  /** Whether the light is currently on. */
  on: boolean;
  /** Current brightness (0-1). */
  brightness: number;
  /** Type configuration. */
  config: LightTypeConfig;
  /** Age in ticks. */
  age: number;
  /** Whether the light is functional. */
  functional: boolean;
}

/** Street light configuration registry. */
const LIGHT_TYPE_CONFIGS: Record<StreetLightType, LightTypeConfig> = {
  [StreetLightType.Sodium]: {
    type: StreetLightType.Sodium,
    maxBrightness: 0.7,
    colorTemperature: 2000,
    lifespan: 10000,
    energyCost: 0.01,
  },
  [StreetLightType.LED]: {
    type: StreetLightType.LED,
    maxBrightness: 1.0,
    colorTemperature: 5000,
    lifespan: 50000,
    energyCost: 0.005,
  },
  [StreetLightType.Halogen]: {
    type: StreetLightType.Halogen,
    maxBrightness: 0.8,
    colorTemperature: 3000,
    lifespan: 5000,
    energyCost: 0.015,
  },
};

/** Street light manager. */
export class StreetLightManager {
  private lights: StreetLight[] = [];
  private nextId = 0;
  private allOn = true;
  private globalDim = 1.0;
  private powerOutage = false;

  /**
   * Place a street light along a road segment.
   * @param type Light type (sodium, LED, halogen)
   */
  placeLight(x: number, y: number, type: StreetLightType = StreetLightType.LED): StreetLight {
    const config = LIGHT_TYPE_CONFIGS[type];

    const light: StreetLight = {
      id: this.nextId++,
      x,
      y,
      type,
      on: this.allOn && !this.powerOutage,
      brightness: config.maxBrightness,
      config,
      age: 0,
      functional: true,
    };

    this.lights.push(light);
    return light;
  }

  /**
   * Define a custom street light type.
   */
  defineLightType(
    type: StreetLightType,
    maxBrightness: number,
    colorTemperature: number,
    lifespan: number,
    energyCost: number,
  ): void {
    LIGHT_TYPE_CONFIGS[type] = {
      type,
      maxBrightness,
      colorTemperature,
      lifespan,
      energyCost,
    };
  }

  /**
   * Toggle all street lights on and off.
   */
  toggleLights(): void {
    this.allOn = !this.allOn;
    for (const light of this.lights) {
      light.on = this.allOn && !this.powerOutage;
    }
  }

  /**
   * Dim all street lights to reduce brightness.
   * @param factor Brightness multiplier (0-1).
   */
  dimLights(factor: number): void {
    this.globalDim = Math.max(0, Math.min(1, factor));
    for (const light of this.lights) {
      if (light.on) {
        light.brightness = light.config.maxBrightness * this.globalDim;
      }
    }
  }

  /**
   * Turn off street lights during power outages.
   */
  handlePowerOutage(on: boolean): void {
    this.powerOutage = on;
    for (const light of this.lights) {
      light.on = !this.powerOutage && this.allOn;
      if (!light.on) {
        light.brightness = 0;
      }
    }
  }

  /**
   * Tick all street lights (update age, check functionality).
   */
  tickLights(): void {
    for (const light of this.lights) {
      light.age++;
      if (light.age > light.config.lifespan) {
        light.functional = false;
        if (light.on) {
          light.on = false;
          light.brightness = 0;
        }
      }
    }
  }

  /**
   * Get all street lights.
   */
  getLights(): StreetLight[] {
    return this.lights;
  }

  /**
   * Get a light by ID.
   */
  getLightById(id: number): StreetLight | undefined {
    return this.lights.find((l) => l.id === id);
  }

  /**
   * Get current dim factor.
   */
  getDimFactor(): number {
    return this.globalDim;
  }
}
