// GAME-ENVIRONMENT-REFLECTIONS-R001 — Reflection type selection

import { type ReflectionConfig, type ReflectionType } from '../types';

/**
 * Reflection type controller.
 */
export class ReflectionTypeController {
  private config: ReflectionConfig;

  constructor() {
    this.config = { type: 'none', quality: 0, resolution: 512, maxReflections: 5 };
  }

  /** Set the reflection rendering method. */
  setType(type: ReflectionType): void {
    if (type === 'none' || type === 'cube-map' || type === 'screen-space') {
      this.config.type = type;
    }
  }

  /** Get the current reflection type. */
  getType(): ReflectionType {
    return this.config.type;
  }

  /** Get the full reflection config. */
  getConfig(): ReflectionConfig {
    return { ...this.config };
  }
}

let controller: ReflectionTypeController | null = null;

/** Get or create the singleton reflection type controller. */
export function getReflectionTypeController(): ReflectionTypeController {
  if (!controller) {
    controller = new ReflectionTypeController();
  }
  return controller;
}
