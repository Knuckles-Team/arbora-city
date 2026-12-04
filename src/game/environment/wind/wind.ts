// CITY-PLANET-R010.2 — Wind strength simulation
// CITY-RENDER-R010.1 — Wind visual effects (tree movement, dust)
// CITY-PLANET-R014.11 — Wind audio effects (howling)
// CITY-PLANET-R014.11 — Wind force applied to light objects (physics)

import { dsin } from '../../../engine/arch/detmath'
/** Wind direction. */
export const WindDirection = {
  North: 0,
  East: 1,
  South: 2,
  West: 3,
} as const;
export type WindDirection = (typeof WindDirection)[keyof typeof WindDirection];

/** Wind state. */
export interface WindState {
  /** Wind strength (0-1). */
  strength: number;
  /** Wind direction. */
  direction: WindDirection;
  /** Gust factor (fluctuation). */
  gustFactor: number;
  /** Turbulence level (0-1). */
  turbulence: number;
}

/** Wind visual effect. */
export interface WindVisual {
  /** Affected object type (tree, dust, grass). */
  objectType: string;
  /** X position. */
  x: number;
  /** Y position. */
  y: number;
  /** Movement amplitude. */
  amplitude: number;
  /** Whether the effect is active. */
  active: boolean;
}

/** Wind physics effect on an object. */
export interface WindPhysics {
  /** Object ID. */
  objectId: number;
  /** Object mass (lower = more affected). */
  mass: number;
  /** Wind force applied. */
  force: number;
  /** Velocity change from wind. */
  velocityChange: number;
}

/** Wind manager. */
export class WindManager {
  private state: WindState = {
    strength: 0,
    direction: WindDirection.North,
    gustFactor: 0.5,
    turbulence: 0,
  };

  private visuals: WindVisual[] = [];
  private physicsEffects: WindPhysics[] = [];
  private audioVolume: number = 0;
  private tickCounter = 0;

  /**
   * Set the wind strength value.
   */
  setStrength(strength: number): void {
    this.state.strength = Math.max(0, Math.min(1, strength));
  }

  /**
   * Set the wind direction.
   */
  setDirection(direction: WindDirection): void {
    this.state.direction = direction;
  }

  /**
   * Animate wind visual effects.
   */
  animateVisuals(count: number): WindVisual[] {
    const effects: WindVisual[] = [];
    const objectTypes = ['tree', 'dust', 'grass', 'leaves'];

    for (let i = 0; i < count; i++) {
      const visual: WindVisual = {
        objectType: objectTypes[Math.floor(Math.random() * objectTypes.length)],
        x: Math.random() * 512,
        y: Math.random() * 512,
        amplitude: this.state.strength * 5,
        active: true,
      };
      effects.push(visual);
      this.visuals.push(visual);
    }

    return effects;
  }

  /**
   * Play wind sound effects.
   * Returns the audio volume level.
   */
  playAudio(): number {
    // Howling increases with strength
    this.audioVolume = this.state.strength * 0.8;
    return this.audioVolume;
  }

  /**
   * Apply wind force to light objects (physics).
   */
  applyPhysics(mass: number): WindPhysics {
    const force = this.state.strength * (1 / mass);
    const velocityChange = force * 0.1;

    const effect: WindPhysics = {
      objectId: this.physicsEffects.length,
      mass,
      force,
      velocityChange,
    };

    this.physicsEffects.push(effect);
    return effect;
  }

  /**
   * Tick the wind system.
   * Simulates wind gusts and turbulence.
   */
  tick(): void {
    this.tickCounter++;

    // Wind fluctuation (gusts)
    this.state.gustFactor = 0.5 + dsin((this.tickCounter * 0.1) % (Math.PI * 2)) * 0.3 + Math.random() * 0.2;
    this.state.strength += (Math.random() - 0.5) * 0.05;
    this.state.strength = Math.max(0, Math.min(1, this.state.strength));

    // Direction changes slowly
    if (this.tickCounter % 300 === 0) {
      this.state.direction = Math.floor(Math.random() * 4) as WindDirection;
    }

    // Clean up old physics effects
    this.physicsEffects = this.physicsEffects.slice(-10);
  }

  /**
   * Get current wind state.
   */
  getState(): WindState {
    return this.state;
  }

  /**
   * Get current audio volume.
   */
  getAudioVolume(): number {
    return this.audioVolume;
  }

  /**
   * Get current visual effects.
   */
  getVisuals(): WindVisual[] {
    return this.visuals.filter((v) => v.active);
  }
}
