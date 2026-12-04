// CITY-PLANET-R010.2 — Wind strength setting

import { type WindForce } from '../types';

import { dsin } from '../../../engine/arch/detmath'
/**
 * Wind configuration.
 */
export interface WindConfig {
  /** The wind force vector. */
  force: WindForce;
  /** Current wind strength (magnitude). */
  strength: number;
  /** Gusts amplitude. */
  gustAmplitude: number;
  /** Gust frequency in Hz. */
  gustFrequency: number;
}

/**
 * Wind strength controller.
 */
export class WindStrengthController {
  private config: WindConfig;

  constructor() {
    this.config = {
      force: { directionX: 1, directionY: 0, directionZ: 0, strength: 0 },
      strength: 0,
      gustAmplitude: 0.3,
      gustFrequency: 2.0,
    };
  }

  /** Set the wind strength (0-10). */
  setStrength(strength: number): void {
    this.config.strength = Math.max(0, Math.min(10, strength));
    // Update force magnitude
    this.config.force.strength = this.config.strength;
  }

  /** Get the current wind strength. */
  getStrength(): number {
    return this.config.strength;
  }

  /** Get the current wind force vector (including gusts). */
  getForce(time: number): WindForce {
    // Add gusts
    const t = (time * this.config.gustFrequency) % (Math.PI * 2);
    const gustOffset = dsin(t) * this.config.gustAmplitude;
    return {
      directionX: this.config.force.directionX * (1 + gustOffset),
      directionY: this.config.force.directionY,
      directionZ: this.config.force.directionZ * (1 + gustOffset),
      strength: this.config.force.strength * (1 + gustOffset),
    };
  }

  /** Get the full wind config. */
  getConfig(): WindConfig {
    return { ...this.config };
  }
}

let controller: WindStrengthController | null = null;

/** Get or create the singleton wind strength controller. */
export function getWindStrengthController(): WindStrengthController {
  if (!controller) {
    controller = new WindStrengthController();
  }
  return controller;
}
