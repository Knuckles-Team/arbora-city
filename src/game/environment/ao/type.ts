// GAME-ENVIRONMENT-AO-R001 — Ambient occlusion type selection

import { type AOConfig, type AOTypes } from '../types';

/**
 * Represents the current ambient occlusion configuration.
 */
export class AOTypeController {
  private config: AOConfig;

  constructor() {
    this.config = { type: 'none', strength: 0, radius: 1.0 };
  }

  /** Set the AO rendering method. */
  setType(type: AOTypes): void {
    // Validate type against supported enum values
    if (type === 'screen-space' || type === 'screen-space-hires' || type === 'none') {
      this.config.type = type;
    }
  }

  /** Get the current AO type. */
  getType(): AOTypes {
    return this.config.type;
  }

  /** Get the full AO configuration. */
  getConfig(): AOConfig {
    return { ...this.config };
  }
}

let controller: AOTypeController | null = null;

/**
 * Get or create the singleton AO type controller.
 */
export function getAOTypeController(): AOTypeController {
  if (!controller) {
    controller = new AOTypeController();
  }
  return controller;
}
