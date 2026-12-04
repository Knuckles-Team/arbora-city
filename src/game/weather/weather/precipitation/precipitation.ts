// CITY-PLANET-R014.4 — Rain particle generation across the game world
// CITY-PLANET-R014.4 — Snow particle generation across the game world
// CITY-PLANET-R014.4 — Particle physics (wind and gravity)
// CITY-PLANET-R014.4 — Particle rendering with appropriate visuals
// CITY-PLANET-R014.5 — Wet surface effect when raining
// CITY-PLANET-R014.5 — Puddle formation on low surfaces during rain
// CITY-PLANET-R014.5 — Snow accumulation on horizontal surfaces over time
// CITY-PLANET-R014.4 — Particle collision detection with the world
// CITY-RENDER-R009.5 — Rain and snow spawn through the one particle system
import { defineParticleType } from '../../../rendering/particles/define.js';

/** What precipitation needs of the one particle system (CITY-RENDER-R009.5): `ParticleSystem.spawnParticles`. */
export interface ParticleSink {
  spawnParticles(typeId: string, origin: { x: number; y: number; z: number }, count: number): number;
}

/** The particle types precipitation spawns. */
export const RAIN_TYPE = 'rain';
export const SNOW_TYPE = 'snow';
/** Spawn spread over the player, in metres, and the height they start at. */
const SPREAD_M = 60;
const HEIGHT_M = 25;
const SPAWN_POINTS = 10;
/** The tick the rain rate is stated for: 60 per second. */
const REFERENCE_TICK_S = 1 / 60;

/** Precipitation particle type. */
export const PrecipitationType = {
  Rain: 'rain',
  Snow: 'snow',
} as const;
export type PrecipitationType = (typeof PrecipitationType)[keyof typeof PrecipitationType];

/** A single precipitation particle. */
export interface Particle {
  /** Particle ID. */
  id: number;
  /** X position. */
  x: number;
  /** Y position. */
  y: number;
  /** Velocity X. */
  vx: number;
  /** Velocity Y. */
  vy: number;
  /** Particle type. */
  type: PrecipitationType;
  /** Size in pixels. */
  size: number;
  /** Opacity (0-1). */
  opacity: number;
  /** Whether the particle is active. */
  active: boolean;
}

/** Wet surface state. */
export interface WetSurface {
  /** Tile X. */
  x: number;
  /** Tile Y. */
  y: number;
  /** Wetness level (0-1). */
  wetness: number;
  /** Whether the surface is wet. */
  wet: boolean;
}

/** Puddle on the ground. */
export interface Puddle {
  /** Puddle ID. */
  id: number;
  /** Center X. */
  x: number;
  /** Center Y. */
  y: number;
  /** Radius in tiles. */
  radius: number;
  /** Depth (0-1). */
  depth: number;
  /** Whether the puddle is active. */
  active: boolean;
}

/** Snow accumulation on a tile. */
export interface SnowAccumulation {
  /** Tile X. */
  x: number;
  /** Tile Y. */
  y: number;
  /** Accumulation depth (0-100). */
  depth: number;
  /** Melting rate (depth lost per tick). */
  meltRate: number;
}

/** Precipitation system manager. */
export class PrecipitationManager {
  private particles: Particle[] = [];
  private wetSurfaces: WetSurface[] = [];
  private puddles: Puddle[] = [];
  private accumulations: SnowAccumulation[] = [];
  private nextId = 0;
  private maxParticles = 50000;

  private rainRate = 50; // particles per reference tick (1/60 s)
  /** The fraction of a particle owed to the next emit. */
  private owed = 0;
  private sink: ParticleSink | null = null;
  private anchor: () => { x: number; y: number; z: number } = () => ({ x: 0, y: 0, z: 0 });
  private falling: PrecipitationType | null = null;
  private spread = 0x70726563;
  private gravity = 0.5;
  private windX = 0;

  /**
   * Generate rain particles across the game world.
   */
  generateRain(count: number): Particle[] {
    const generated: Particle[] = [];
    const remaining = Math.min(count, this.maxParticles - this.particles.length);

    for (let i = 0; i < remaining; i++) {
      const particle: Particle = {
        id: this.nextId++,
        x: Math.random() * 512,
        y: -10, // Start above the map
        vx: this.windX + (Math.random() - 0.5) * 2,
        vy: 2 + Math.random() * 3,
        type: PrecipitationType.Rain,
        size: 1 + Math.random() * 2,
        opacity: 0.5 + Math.random() * 0.5,
        active: true,
      };

      this.particles.push(particle);
      generated.push(particle);
    }

    return generated;
  }

  /**
   * Generate snow particles across the game world.
   */
  generateSnow(count: number): Particle[] {
    const generated: Particle[] = [];
    const remaining = Math.min(count, this.maxParticles - this.particles.length);

    for (let i = 0; i < remaining; i++) {
      const particle: Particle = {
        id: this.nextId++,
        x: Math.random() * 512,
        y: -10,
        vx: this.windX + (Math.random() - 0.5) * 1,
        vy: 0.5 + Math.random() * 1,
        type: PrecipitationType.Snow,
        size: 2 + Math.random() * 3,
        opacity: 0.7 + Math.random() * 0.3,
        active: true,
      };

      this.particles.push(particle);
      generated.push(particle);
    }

    return generated;
  }

  /**
   * Apply wind and gravity physics to particles.
   */
  applyPhysics(): void {
    for (const particle of this.particles) {
      if (!particle.active) continue;

      // Apply gravity
      particle.vy += this.gravity;

      // Apply wind
      particle.vx += this.windX * 0.1;

      // Update position
      particle.x += particle.vx;
      particle.y += particle.vy;

      // Remove particles that fall off the map
      if (particle.y > 512 || particle.x < -50 || particle.x > 562) {
        particle.active = false;
      }
    }

    this.particles = this.particles.filter((p) => p.active);
  }

  /**
   * Get the maximum particle count.
   */
  getMaxParticles(): number {
    return this.maxParticles;
  }

  /**
   * Set the maximum particle count.
   */
  setMaxParticles(max: number): void {
    this.maxParticles = max;
  }

  /**
   * Render particles (returns particle data for the renderer).
   */
  getRenderData(): { x: number; y: number; size: number; opacity: number; type: PrecipitationType }[] {
    return this.particles.filter((p) => p.active).map((p) => ({
      x: p.x,
      y: p.y,
      size: p.size,
      opacity: p.opacity,
      type: p.type,
    }));
  }

  /**
   * Apply wet surface effects when raining.
   */
  applyWetEffects(): void {
    for (let y = 0; y < 512; y += 4) {
      for (let x = 0; x < 512; x += 4) {
        this.wetSurfaces.push({
          x,
          y,
          wetness: 0.05,
          wet: true,
        });
      }
    }
  }

  /**
   * Create water puddles on low surfaces during rain.
   */
  formPuddles(elevation: Float32Array): Puddle[] {
    const newPuddles: Puddle[] = [];

    for (let y = 0; y < 512; y += 8) {
      for (let x = 0; x < 512; x += 8) {
        const idx = y * 512 + x;
        if (elevation[idx] < 3) {
          // Low area: form puddle
          const puddle: Puddle = {
            id: this.nextId++,
            x,
            y,
            radius: 2 + Math.floor(Math.random() * 3),
            depth: 0.3 + Math.random() * 0.7,
            active: true,
          };
          newPuddles.push(puddle);
          this.puddles.push(puddle);
        }
      }
    }

    return newPuddles;
  }

  /**
   * Accumulate snow on horizontal surfaces over time.
   */
  accumulateSnow(): void {
    for (let y = 0; y < 512; y += 4) {
      for (let x = 0; x < 512; x += 4) {
        const existing = this.accumulations.find(
          (a) => a.x === x && a.y === y,
        );
        if (existing) {
          existing.depth = Math.min(100, existing.depth + 0.5);
        } else {
          this.accumulations.push({
            x,
            y,
            depth: 0.5,
            meltRate: 0.1,
          });
        }
      }
    }
  }

  /**
   * Detect collision between particles and the world.
   * Particles that hit the ground are removed and may form puddles.
   */
  detectCollisions(): number {
    let collisions = 0;

    for (const particle of this.particles) {
      if (!particle.active) continue;

      if (particle.y >= 512) {
        particle.active = false;
        collisions++;
      }
    }

    return collisions;
  }

  /**
   * Spawn through the one particle system (R009.5) instead of the grid list. `anchor` is the player; the
   * particles start above it. Defines the `rain` and `snow` particle types.
   */
  bindParticles(sink: ParticleSink, anchor: () => { x: number; y: number; z: number }): void {
    this.sink = sink;
    this.anchor = anchor;
    defineParticleType({ id: RAIN_TYPE, lifetime: 3, startSize: 0.06, endSize: 0.05, gravity: 18, velocityRange: { min: 0, max: 1 }, startColor: { r: 0.6, g: 0.75, b: 1, a: 0.6 }, endColor: { r: 0.6, g: 0.75, b: 1, a: 0.3 }, onCollide: 'die' });
    defineParticleType({ id: SNOW_TYPE, lifetime: 8, startSize: 0.1, endSize: 0.1, gravity: 1.2, drag: 0.5, velocityRange: { min: 0, max: 0.6 }, startColor: { r: 1, g: 1, b: 1, a: 0.9 }, endColor: { r: 1, g: 1, b: 1, a: 0.6 }, onCollide: 'die' });
  }

  /** Particles spawned per reference tick (1/60 s) while it falls (the weather machine sets it from the tier, CITY-RENDER-R002.3). */
  setRainRate(perTick: number): void {
    this.rainRate = Math.max(0, perTick);
  }

  /** Start or stop precipitation of one kind (null stops). Only meaningful once bound. */
  setFalling(kind: PrecipitationType | null): void {
    this.falling = kind;
  }

  private random(): number {
    this.spread = (Math.imul(this.spread ^ (this.spread >>> 15), 0x2c1b3c6d) + 0x297a2d39) >>> 0;
    return this.spread / 4294967296;
  }

  /**
   * Bound precipitation over `dtSeconds`: `rainRate` particles per reference tick of 1/60 s, in `SPAWN_POINTS` groups
   * over the player. The count follows time, not frames, so a faster display does not make heavier rain; the
   * fraction left over carries to the next call.
   */
  private emit(dtSeconds: number): number {
    if (!this.sink || !this.falling) return 0;
    this.owed += (this.rainRate * dtSeconds) / REFERENCE_TICK_S;
    const total = Math.floor(this.owed);
    if (total <= 0) return 0;
    this.owed -= total;
    const at = this.anchor();
    const base = Math.floor(total / SPAWN_POINTS);
    const extra = total - base * SPAWN_POINTS;
    let made = 0;
    for (let i = 0; i < SPAWN_POINTS; i++) {
      const count = base + (i < extra ? 1 : 0);
      if (count === 0) continue;
      made += this.sink.spawnParticles(this.falling, { x: at.x + (this.random() - 0.5) * SPREAD_M, y: at.y + HEIGHT_M, z: at.z + (this.random() - 0.5) * SPREAD_M }, count);
    }
    return made;
  }

  /**
   * Tick the precipitation system. Bound to the one particle system it only spawns; otherwise it moves its own list.
   */
  tick(dtSeconds: number = REFERENCE_TICK_S): void {
    if (this.sink) {
      this.emit(dtSeconds);
      return;
    }
    // Generate new particles based on rate
    if (Math.random() < 0.5) {
      this.generateRain(this.rainRate);
    }
    this.applyPhysics();
  }

  /**
   * Get all active particles.
   */
  getParticles(): Particle[] {
    return this.particles.filter((p) => p.active);
  }

  /**
   * Get all wet surfaces.
   */
  getWetSurfaces(): WetSurface[] {
    return this.wetSurfaces.filter((s) => s.wet);
  }

  /**
   * Get all active puddles.
   */
  getPuddles(): Puddle[] {
    return this.puddles.filter((p) => p.active);
  }

  /**
   * Clear all precipitation.
   */
  clear(): void {
    this.particles = [];
    this.wetSurfaces = [];
    this.puddles = [];
    this.accumulations = [];
  }
}
