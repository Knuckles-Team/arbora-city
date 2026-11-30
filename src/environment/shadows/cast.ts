// GAME-ENVIRONMENT-SHADOWS-R001 — Shadow casting

import { ShadowConfig } from '../types.ts';

/**
 * Shadow cast controller.
 */
export class ShadowCastController {
  private casts: Map<string, ShadowConfig> = new Map();

  /** Enable shadow casting for an object. */
  enableCast(objectId: string, softness?: number, maxDistance?: number): void {
    this.casts.set(objectId, {
      castsShadow: true,
      softness: softness ?? 0.3,
      maxDistance: maxDistance ?? 50,
    });
  }

  /** Disable shadow casting for an object. */
  disableCast(objectId: string): void {
    this.casts.delete(objectId);
  }

  /** Check if an object casts a shadow. */
  isCasting(objectId: string): boolean {
    return this.casts.has(objectId);
  }

  /** Get the shadow config for an object. */
  getShadowConfig(objectId: string): ShadowConfig | undefined {
    return this.casts.get(objectId);
  }

  /** Get all shadow casting objects. */
  getCastingObjects(): string[] {
    return Array.from(this.casts.keys());
  }

  /** Count active casts. */
  getCastCount(): number {
    return this.casts.size;
  }
}

/** Reset state for testing. */
export function resetShadowCastController(): void {
  controller = null;
}

let controller: ShadowCastController | null = null;

/** Get or create the singleton shadow cast controller. */
export function getShadowCastController(): ShadowCastController {
  if (!controller) {
    controller = new ShadowCastController();
  }
  return controller;
}
