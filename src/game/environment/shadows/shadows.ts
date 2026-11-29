// GAME-ENVIRONMENT-SHADOWS-R001 — Shadow casting from an object
// GAME-ENVIRONMENT-SHADOWS-R002 — Shadow softness setting
// GAME-ENVIRONMENT-SHADOWS-R003 — Shadow render distance setting

/** Shadow type. */
export const ShadowType = {
  Hard: 'hard',
  Soft: 'soft',
  PCF: 'pcf',
} as const;
export type ShadowType = (typeof ShadowType)[keyof typeof ShadowType];

/** Shadow casting object. */
export interface ShadowCaster {
  /** Caster ID. */
  id: number;
  /** Position X. */
  x: number;
  /** Position Y. */
  y: number;
  /** Height (shadow extent). */
  height: number;
  /** Whether shadows are cast. */
  casting: boolean;
}

/** Shadow settings. */
export interface ShadowSettings {
  /** Shadow softness factor (0 = hard, 1 = soft). */
  softness: number;
  /** Maximum render distance. */
  maxDistance: number;
  /** Shadow type. */
  type: ShadowType;
  /** Whether shadows are enabled. */
  enabled: boolean;
}

/** Shadow system. */
export class ShadowManager {
  private casters: ShadowCaster[] = [];
  private settings: ShadowSettings = {
    softness: 0.3,
    maxDistance: 200,
    type: ShadowType.PCF,
    enabled: true,
  };
  private nextId = 0;

  /**
   * Cast a shadow from an object.
   */
  castShadow(x: number, y: number, height: number): ShadowCaster {
    const caster: ShadowCaster = {
      id: this.nextId++,
      x,
      y,
      height,
      casting: true,
    };
    this.casters.push(caster);
    return caster;
  }

  /**
   * Set the softness of a shadow.
   */
  setSoftness(softness: number): void {
    this.settings.softness = Math.max(0, Math.min(1, softness));
  }

  /**
   * Set the distance at which shadows render.
   */
  setMaxDistance(distance: number): void {
    this.settings.maxDistance = distance;
  }

  /**
   * Enable or disable all shadows.
   */
  setEnabled(enabled: boolean): void {
    this.settings.enabled = enabled;
  }

  /**
   * Get shadow render data for all active casters.
   */
  getRenderData(): { id: number; x: number; y: number; height: number; softness: number }[] {
    if (!this.settings.enabled) return [];

    return this.casters
      .filter((c) => c.casting)
      .map((c) => ({
        id: c.id,
        x: c.x,
        y: c.y,
        height: c.height,
        softness: this.settings.softness,
      }));
  }

  /**
   * Get current settings.
   */
  getSettings(): ShadowSettings {
    return this.settings;
  }

  /**
   * Get all shadow casters.
   */
  getCasters(): ShadowCaster[] {
    return this.casters;
  }

  /**
   * Remove a shadow caster.
   */
  removeCaster(id: number): boolean {
    const idx = this.casters.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    this.casters.splice(idx, 1);
    return true;
  }
}
