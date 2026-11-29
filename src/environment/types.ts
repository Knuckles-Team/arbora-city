// GAME-ENVIRONMENT-TYPEDEFS — Shared types for environment subsystem

/** Represents a 3D color with RGBA components in range [0, 1]. */
export interface Color3 {
  r: number;
  g: number;
  b: number;
  a?: number;
}

/** Represents a 3D position in world space. */
export interface Position3 {
  x: number;
  y: number;
  z: number;
}

/** Represents a time value in seconds since epoch or game start. */
export interface TimeValue {
  seconds: number;
  minutes: number;
  hours: number;
  day: number;
  isDaylight: boolean;
}

/** Available season types for the environment. */
export type SeasonType = 'spring' | 'summer' | 'autumn' | 'winter';

/** Configuration for a season's visual parameters. */
export interface SeasonConfig {
  /** The season identifier. */
  type: SeasonType;
  /** Foliage color tint applied by this season. */
  foliageTint: Color3;
  /** Base vegetation greenness level [0, 1]. */
  greenness: number;
  /** Ground terrain color override. */
  terrainColor: Color3;
  /** Daylight brightness multiplier. */
  brightness: number;
}

/** Available weather types for the game world. */
export type WeatherType = 'clear' | 'cloudy' | 'rain' | 'snow' | 'fog' | 'storm';

/** Configuration for a weather state. */
export interface WeatherConfig {
  /** The weather type. */
  type: WeatherType;
  /** Probability weight for random selection. */
  weight: number;
  /** Duration in seconds before next transition. */
  duration: number;
  /** Fog density modifier (0 = none, 1 = full fog). */
  fogDensity: number;
  /** Precipitation intensity (0 = none, 1 = heaviest). */
  precipitationIntensity: number;
  /** Wind strength multiplier. */
  windStrength: number;
  /** Sky brightness multiplier. */
  skyBrightness: number;
  /** Ambient light multiplier. */
  ambientBrightness: number;
  /** Visibility distance multiplier (0-1). */
  visibilityFactor: number;
}

/** Available fog types for atmospheric rendering. */
export type FogType = 'none' | 'linear' | 'exponential' | 'exponentialSquared';

/** Configuration for fog rendering parameters. */
export interface FogConfig {
  /** The fog rendering type. */
  type: FogType;
  /** Fog density for exponential fog types [0, 1]. */
  density: number;
  /** Near and far clipping distances for fog rendering. */
  near: number;
  far: number;
  /** Fog color tint. */
  color: Color3;
}

/** Available reflection rendering methods. */
export type ReflectionType = 'none' | 'cube-map' | 'screen-space';

/** Configuration for reflection rendering parameters. */
export interface ReflectionConfig {
  /** The reflection rendering method. */
  type: ReflectionType;
  /** Quality level: 0 = lowest, 1 = highest. */
  quality: number;
  /** Cube map resolution in pixels. */
  resolution: number;
  /** Maximum number of reflections. */
  maxReflections: number;
}

/** Ambient occlusion rendering methods. */
export type AOTypes = 'none' | 'screen-space' | 'screen-space-hires';

/** Configuration for ambient occlusion. */
export interface AOConfig {
  /** The AO rendering method. */
  type: AOTypes;
  /** AO strength [0, 1]. */
  strength: number;
  /** AO radius in world units. */
  radius: number;
}

/** Debris types that can appear in the environment. */
export type DebrisType = 'leaves' | 'papers' | 'twigs' | 'petals' | 'snow_piles';

/** Configuration for a debris instance. */
export interface DebrisInstance {
  /** The debris type. */
  type: DebrisType;
  /** 3D position. */
  position: Position3;
  /** Rotation in radians around Y axis. */
  rotationY: number;
  /** Scale factor [0.5, 2.0]. */
  scale: number;
  /** Whether the debris is animated (moving/fluttering). */
  animated: boolean;
  /** Animation phase offset [0, 2*pi]. */
  phaseOffset: number;
}

/** Wind force vector in world space. */
export interface WindForce {
  /** Direction in world X. */
  directionX: number;
  /** Direction in world Y (up/down). */
  directionY: number;
  /** Direction in world Z. */
  directionZ: number;
  /** Magnitude of the wind force. */
  strength: number;
}

/** Shadow configuration per object. */
export interface ShadowConfig {
  /** Whether the object casts a shadow. */
  castsShadow: boolean;
  /** Shadow softness [0 = sharp, 1 = soft]. */
  softness: number;
  /** Maximum render distance. */
  maxDistance: number;
}

/** Light type identifiers. */
export type LightType = 'directional' | 'ambient' | 'point';

/** Configuration for a single light source. */
export interface LightConfig {
  /** The light type. */
  type: LightType;
  /** Light color. */
  color: Color3;
  /** Light intensity [0, inf]. */
  intensity: number;
  /** Position for point lights. */
  position?: Position3;
  /** Direction for directional lights. */
  direction?: Position3;
  /** Radius for point lights. */
  radius?: number;
  /** Whether the light is enabled. */
  enabled: boolean;
}

/** Skybox texture reference. */
export interface SkyboxTexture {
  /** Positive X face URL or asset key. */
  positiveX: string;
  /** Negative X face URL or asset key. */
  negativeX: string;
  /** Positive Y face URL or asset key. */
  positiveY: string;
  /** Negative Y face URL or asset key. */
  negativeY: string;
  /** Positive Z face URL or asset key. */
  positiveZ: string;
  /** Negative Z face URL or asset key. */
  negativeZ: string;
}

/** Moon phase identifiers. */
export type MoonPhase = 'new' | 'waxing-crescent' | 'first-quarter' | 'waxing-gibbous' | 'full' | 'waning-gibbous' | 'last-quarter' | 'waning-crescent';

/** Hour format for clock display. */
export type ClockFormat = 12 | 24;

/** Clock position on the HUD / minimap. */
export interface ClockPosition {
  /** Horizontal offset from top-left in pixels. */
  x: number;
  /** Vertical offset from top-left in pixels. */
  y: number;
  /** Font size in pixels. */
  fontSize: number;
  /** Whether the clock is visible. */
  visible: boolean;
}
