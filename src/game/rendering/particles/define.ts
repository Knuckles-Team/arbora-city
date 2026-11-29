// GAME-RENDERING-PARTICLES-R001 — Particle type definition
// spec: GAME-RENDERING-PARTICLES-R001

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
}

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
