// GAME-ENVIRONMENT-FOG-R001 — Fog type selection

import { type FogConfig, type FogType } from '../types';

/**
 * Fog type controller for atmospheric rendering.
 */
export class FogTypeController {
  private config: FogConfig;

  constructor() {
    this.config = { type: 'none', density: 0, near: 0, far: 1000, color: { r: 0.8, g: 0.8, b: 0.8 } };
  }

  /** Set the fog rendering type. */
  setType(type: FogType): void {
    this.config.type = type;
  }

  /** Get the current fog type. */
  getType(): FogType {
    return this.config.type;
  }

  /** Get the full fog configuration. */
  getConfig(): FogConfig {
    return { ...this.config };
  }
}

let controller: FogTypeController | null = null;

/** Get or create the singleton fog type controller. */
export function getFogTypeController(): FogTypeController {
  if (!controller) {
    controller = new FogTypeController();
  }
  return controller;
}
