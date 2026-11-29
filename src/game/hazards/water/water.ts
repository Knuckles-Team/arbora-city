// GAME-HAZARDS-WATER-R001 — Water zone definition with depth and type
// GAME-HAZARDS-WATER-R002 — Track player drowning state in water
// GAME-HAZARDS-WATER-R003 — Apply damage when player is drowning
// GAME-HAZARDS-WATER-R004 — Track swimming exhaustion
// GAME-HAZARDS-WATER-R005 — Detect when a player enters a water zone
// GAME-HAZARDS-WATER-R006 — Water surface rendering

/** Water zone type. */
export const WaterZoneType = {
  Shallow: 'shallow',
  Deep: 'deep',
  River: 'river',
  Lake: 'lake',
  Ocean: 'ocean',
} as const;
export type WaterZoneType = (typeof WaterZoneType)[keyof typeof WaterZoneType];

/** Water zone area. */
export interface WaterZone {
  /** Zone ID. */
  id: number;
  /** Top-left X. */
  x: number;
  /** Top-left Y. */
  y: number;
  /** Width in tiles. */
  width: number;
  /** Height in tiles. */
  height: number;
  /** Water type. */
  type: WaterZoneType;
  /** Water depth (1-10). */
  depth: number;
  /** Whether the zone is active. */
  active: boolean;
}

/** Drowning state for a player. */
export interface DrowningState {
  /** Player ID. */
  playerId: number;
  /** Whether the player is drowning. */
  drowning: boolean;
  /** Breath remaining (0-100). */
  breath: number;
  /** Damage accumulated. */
  damageDealt: number;
}

/** Swimming exhaustion state. */
export interface SwimExhaustion {
  /** Player ID. */
  playerId: number;
  /** Exhaustion level (0-100). */
  exhaustion: number;
  /** Recovery rate when not swimming. */
  recoveryRate: number;
  /** Expiration rate while swimming. */
  drainRate: number;
}

/** Water hazard manager. */
export class WaterHazardManager {
  private zones: WaterZone[] = [];
  private drowningStates: Map<number, DrowningState> = new Map();
  private exhaustionStates: Map<number, SwimExhaustion> = new Map();
  private nextZoneId = 0;

  /**
   * Define a water zone with depth and type.
   */
  defineZone(x: number, y: number, width: number, height: number, type: WaterZoneType, depth: number): WaterZone {
    const zone: WaterZone = {
      id: this.nextZoneId++,
      x,
      y,
      width,
      height,
      type,
      depth,
      active: true,
    };

    this.zones.push(zone);
    return zone;
  }

  /**
   * Detect when a player enters a water zone.
   */
  checkWaterEntry(playerX: number, playerY: number, playerId: number): WaterZone | null {
    for (const zone of this.zones) {
      if (
        playerX >= zone.x &&
        playerX < zone.x + zone.width &&
        playerY >= zone.y &&
        playerY < zone.y + zone.height
      ) {
        // Player is in water
        this.trackDrowning(playerId, zone);
        return zone;
      }
    }
    return null;
  }

  /**
   * Track a player's drowning state.
   */
  trackDrowning(playerId: number, zone: WaterZone): void {
    let state = this.drowningStates.get(playerId);
    if (!state) {
      state = {
        playerId,
        drowning: true,
        breath: 100,
        damageDealt: 0,
      };
      this.drowningStates.set(playerId, state);
    }

    state.drowning = true;

    // Reduce breath based on depth
    const breathDrain = zone.depth * 0.5;
    state.breath = Math.max(0, state.breath - breathDrain);

    // Check for drowning exhaustion
    let exhaustion = this.exhaustionStates.get(playerId);
    if (!exhaustion) {
      exhaustion = {
        playerId,
        exhaustion: 0,
        recoveryRate: 0.5,
        drainRate: 0.3,
      };
      this.exhaustionStates.set(playerId, exhaustion);
    }

    exhaustion.exhaustion = Math.min(100, exhaustion.exhaustion + exhaustion.drainRate);

    // Apply drowning damage when breath is depleted or exhausted
    if (state.breath <= 0 || exhaustion.exhaustion >= 100) {
      state.damageDealt += zone.depth;
    }

    // Player dies/respawns if fully depleted
    if (state.breath <= 0 && state.damageDealt > 100) {
      state.drowning = false;
      state.breath = 50;
      state.damageDealt = 0;
      exhaustion.exhaustion = 0;
    }
  }

  /**
   * Apply drowning damage to a player.
   */
  applyDamage(playerId: number): number {
    const state = this.drowningStates.get(playerId);
    if (!state || !state.drowning) return 0;

    const damage = state.damageDealt;
    state.damageDealt = 0;
    return damage;
  }

  /**
   * Track swimming exhaustion.
   */
  trackExhaustion(playerId: number): void {
    let state = this.exhaustionStates.get(playerId);
    if (!state) {
      state = {
        playerId,
        exhaustion: 0,
        recoveryRate: 0.5,
        drainRate: 0.3,
      };
      this.exhaustionStates.set(playerId, state);
    }
    state.exhaustion = Math.min(100, state.exhaustion + state.drainRate);
  }

  /**
   * Recover exhaustion when out of water.
   */
  recoverExhaustion(playerId: number): void {
    const state = this.exhaustionStates.get(playerId);
    if (!state) return;

    state.exhaustion = Math.max(0, state.exhaustion - state.recoveryRate);
  }

  /**
   * Check if a player is drowning.
   */
  isDrowning(playerId: number): boolean {
    return this.drowningStates.get(playerId)?.drowning ?? false;
  }

  /**
   * Get breath remaining for a player.
   */
  getBreath(playerId: number): number {
    return this.drowningStates.get(playerId)?.breath ?? 100;
  }

  /**
   * Render water surface (return visual data).
   */
  getRenderData(): { x: number; y: number; width: number; height: number; type: WaterZoneType }[] {
    return this.zones.map((z) => ({
      x: z.x,
      y: z.y,
      width: z.width,
      height: z.height,
      type: z.type,
    }));
  }

  /**
   * Tick all water hazards.
   */
  tick(): void {
    // Remove exhausted drowning states that recovered
    for (const state of this.drowningStates.values()) {
      if (!state.drowning) {
        state.damageDealt = 0;
        state.breath = Math.min(100, state.breath + 5);
      }
    }
  }

  /**
   * Get all water zones.
   */
  getZones(): WaterZone[] {
    return this.zones.filter((z) => z.active);
  }
}
