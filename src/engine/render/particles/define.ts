// CITY-RENDER-R009.1 — Particle type definition
// spec: CITY-RENDER-R009.1

/** Particle behavior mode. */
export const ParticleBehavior = {
  /** Particles float upward (like smoke). */
  FloatUp: 0,
  /** Particles fall downward (like rain). */
  FallDown: 1,
  /** Particles burst outward (like sparks). */
  Burst: 2,
  /** Particles follow a curve (like firework trail). */
  Curve: 3,
  /** Particles are stationary (like dust). */
  Static: 4,
} as const;
export type ParticleBehavior = (typeof ParticleBehavior)[keyof typeof ParticleBehavior];

/** Particle texture mode. */
export const ParticleTextureMode = {
  /** Uniform color. */
  SolidColor: 0,
  /** Gradient from center to edge. */
  RadialGradient: 1,
  /** Custom sprite atlas. */
  SpriteAtlas: 2,
} as const;
export type ParticleTextureMode = (typeof ParticleTextureMode)[keyof typeof ParticleTextureMode];

/** A particle type definition. */
export interface ParticleTypeDef {
  /** Unique identifier. */
  id: string;
  /** Default color (RGBA, 0-255). */
  color: { r: number; g: number; b: number; a: number };
  /** Lifetime in seconds. */
  lifetime: number;
  /** Base size in world units. */
  baseSize: number;
  /** Behavior mode. */
  behavior: ParticleBehavior;
  /** Texture rendering mode. */
  textureMode: ParticleTextureMode;
  /** Spawn count per burst. */
  spawnCount: number;
  /** Initial velocity range (min, max). */
  velocityRange: { min: number; max: number };
  /** Gravity influence (-1 to 1). */
  gravityInfluence: number;
  /** Whether the particle rotates. */
  rotates: boolean;
  /** Size at birth and at death, in world units; the size runs linearly between them (R009.2). */
  startSize: number;
  endSize: number;
  /** Colour at birth and at death, each channel 0 to 1 (R009.2). */
  startColor: { r: number; g: number; b: number; a: number };
  endColor: { r: number; g: number; b: number; a: number };
  /** Downward acceleration in m/s^2 and the per-second velocity loss fraction (R009.1). */
  gravity: number;
  drag: number;
  /** Blending of the type's batch (R009.3). */
  blending: 'alpha' | 'additive';
  /** What a collision does (R009.4). */
  onCollide: 'die' | 'bounce' | 'slide';
}

/** An 0-255 colour as 0-1 channels. */
const unit = (c: { r: number; g: number; b: number; a: number }) => ({ r: c.r / 255, g: c.g / 255, b: c.b / 255, a: c.a / 255 });

const _definitions: Map<string, ParticleTypeDef> = new Map();
let _nextId = 0;

/**
 * Define a new particle type.
 * @param options - Particle type options.
 * @returns The created particle type definition.
 */
export function defineParticleType(options: {
  id?: string;
  color?: { r: number; g: number; b: number; a: number };
  lifetime?: number;
  baseSize?: number;
  behavior?: ParticleBehavior;
  textureMode?: ParticleTextureMode;
  spawnCount?: number;
  velocityRange?: { min: number; max: number };
  gravityInfluence?: number;
  rotates?: boolean;
  startSize?: number;
  endSize?: number;
  startColor?: { r: number; g: number; b: number; a: number };
  endColor?: { r: number; g: number; b: number; a: number };
  gravity?: number;
  drag?: number;
  blending?: 'alpha' | 'additive';
  onCollide?: 'die' | 'bounce' | 'slide';
}): ParticleTypeDef {
  const id = options.id ?? `particle_${++_nextId}`;

  const def: ParticleTypeDef = {
    id,
    color: options.color ?? { r: 255, g: 255, b: 255, a: 255 },
    lifetime: options.lifetime ?? 2.0,
    baseSize: options.baseSize ?? 0.1,
    behavior: options.behavior ?? ParticleBehavior.FloatUp,
    textureMode: options.textureMode ?? ParticleTextureMode.SolidColor,
    spawnCount: options.spawnCount ?? 1,
    velocityRange: options.velocityRange ?? { min: 0.1, max: 1.0 },
    gravityInfluence: options.gravityInfluence ?? 0.5,
    rotates: options.rotates ?? false,
    startSize: options.startSize ?? options.baseSize ?? 0.1,
    endSize: options.endSize ?? options.baseSize ?? 0.1,
    startColor: options.startColor ?? unit(options.color ?? { r: 255, g: 255, b: 255, a: 255 }),
    endColor: options.endColor ?? options.startColor ?? unit(options.color ?? { r: 255, g: 255, b: 255, a: 255 }),
    gravity: options.gravity ?? 9.81 * (options.gravityInfluence ?? 0.5),
    drag: options.drag ?? 0,
    blending: options.blending ?? 'alpha',
    onCollide: options.onCollide ?? 'die',
  };

  _definitions.set(id, def);
  return def;
}

/**
 * Get a particle type definition by ID.
 * @param id - Particle type ID.
 * @returns The definition, or undefined.
 */
export function getParticleTypeDef(id: string): ParticleTypeDef | undefined {
  return _definitions.get(id);
}

/**
 * Get all particle type definitions.
 */
export function getAllParticleTypeDefs(): ParticleTypeDef[] {
  return Array.from(_definitions.values());
}

/**
 * Remove a particle type definition.
 * @param id - Particle type ID.
 * @returns True if removed.
 */
export function removeParticleTypeDef(id: string): boolean {
  return _definitions.delete(id);
}

/**
 * Count defined particle types.
 */
export function countParticleTypeDefs(): number {
  return _definitions.size;
}
