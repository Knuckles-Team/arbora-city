// GAME-ENVIRONMENT-DEBRIS-R001 — Debris type definitions

import { DebrisType, DebrisInstance } from '../types.ts';
import type { Position3 } from '../types.ts';

/**
 * Configuration for a debris type definition.
 */
export interface DebrisTypeConfig {
  /** The debris type identifier. */
  type: DebrisType;
  /** Color tint for rendering. */
  color: [number, number, number];
  /** Scale range [min, max]. */
  scaleRange: [number, number];
  /** Whether it can be scattered by wind. */
  windAffected: boolean;
  /** Whether it makes sound when walked over. */
  makesSound: boolean;
}

/**
 * Registry of all known debris types.
 */
export class DebrisTypeRegistry {
  private types: Map<DebrisType, DebrisTypeConfig> = new Map();

  constructor() {
    // Register default debris types
    this.register({
      type: 'leaves',
      color: [0.6, 0.3, 0.1],
      scaleRange: [0.3, 0.8],
      windAffected: true,
      makesSound: true,
    });
    this.register({
      type: 'papers',
      color: [0.95, 0.95, 0.9],
      scaleRange: [0.4, 1.0],
      windAffected: true,
      makesSound: false,
    });
    this.register({
      type: 'twigs',
      color: [0.4, 0.25, 0.1],
      scaleRange: [0.5, 1.5],
      windAffected: false,
      makesSound: true,
    });
    this.register({
      type: 'petals',
      color: [1.0, 0.7, 0.75],
      scaleRange: [0.2, 0.5],
      windAffected: true,
      makesSound: false,
    });
    this.register({
      type: 'snow_piles',
      color: [0.95, 0.97, 1.0],
      scaleRange: [1.0, 3.0],
      windAffected: false,
      makesSound: false,
    });
  }

  /** Register a new debris type. */
  register(config: DebrisTypeConfig): void {
    this.types.set(config.type, config);
  }

  /** Get the configuration for a debris type. */
  getConfig(type: DebrisType): DebrisTypeConfig | undefined {
    return this.types.get(type);
  }

  /** Check if a debris type is registered. */
  hasType(type: DebrisType): boolean {
    return this.types.has(type);
  }

  /** Get all registered types. */
  getAllTypes(): DebrisType[] {
    return Array.from(this.types.keys());
  }
}

let registry: DebrisTypeRegistry | null = null;

/** Get or create the singleton debris type registry. */
export function getDebrisTypeRegistry(): DebrisTypeRegistry {
  if (!registry) {
    registry = new DebrisTypeRegistry();
  }
  return registry;
}
