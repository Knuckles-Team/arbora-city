// GAME-WEATHER-PRECIPITATION-R001 — Rain particle generation across the game world
// GAME-WEATHER-PRECIPITATION-R002 — Snow particle generation across the game world
// GAME-WEATHER-PRECIPITATION-R003 — Particle physics (wind and gravity)
// GAME-WEATHER-PRECIPITATION-R004 — Particle rendering with appropriate visuals
// GAME-WEATHER-PRECIPITATION-R005 — Wet surface effect when raining
// GAME-WEATHER-PRECIPITATION-R006 — Puddle formation on low surfaces during rain
// GAME-WEATHER-PRECIPITATION-R007 — Snow accumulation on horizontal surfaces over time
// GAME-WEATHER-PRECIPITATION-R008 — Particle collision detection with the world

/** Precipitation particle type. */
export const PrecipitationType = {
  Rain: 'rain' as const,
  Snow: 'snow' as const,
} as const;
export type PrecipitationType = typeof PrecipitationType[keyof typeof PrecipitationType];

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

  private rainRate = 50; // particles per tick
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
   * Tick the precipitation system.
   */
  tick(): void {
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
