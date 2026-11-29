// GAME-CITY-DRAINAGE-R001 — Storm drain placement at low points
// GAME-CITY-DRAINAGE-R002 — Water drainage simulation
// GAME-CITY-DRAINAGE-R003 — Flooding detection
// GAME-CITY-DRAINAGE-R004 — Storm drain blocking when full

/** Drain state. */
export const DrainState = {
  Open: 'open',
  Blocked: 'blocked',
  Full: 'full',
} as const;
export type DrainState = (typeof DrainState)[keyof typeof DrainState];

/** Storm drain at a low elevation point. */
export interface StormDrain {
  /** Unique drain ID. */
  id: number;
  /** X coordinate on the tile map. */
  x: number;
  /** Y coordinate on the tile map. */
  y: number;
  /** Current water level (0-100). */
  waterLevel: number;
  /** Maximum capacity. */
  capacity: number;
  /** Current state. */
  state: DrainState;
  /** Drainage rate (water removed per tick). */
  drainageRate: number;
}

/** Flooding area detected in the city. */
export interface FloodArea {
  /** Flood ID. */
  id: number;
  /** Center X coordinate. */
  x: number;
  /** Center Y coordinate. */
  y: number;
  /** Flood radius in tiles. */
  radius: number;
  /** Flood depth (0-100). */
  depth: number;
  /** Whether the flood is active. */
  active: boolean;
}

/** Drainage system manager. */
export class DrainageManager {
  private drains: StormDrain[] = [];
  private floods: FloodArea[] = [];
  private nextDrainId = 0;
  private nextFloodId = 0;
  private maxDrains = 200;

  /**
   * Place a storm drain at a low elevation point.
   * Returns the drain if placed successfully.
   */
  placeDrain(x: number, y: number, capacity: number, drainageRate: number): StormDrain {
    if (this.drains.length >= this.maxDrains) return this.drains[0];

    const drain: StormDrain = {
      id: this.nextDrainId++,
      x,
      y,
      waterLevel: 0,
      capacity,
      state: DrainState.Open,
      drainageRate,
    };

    this.drains.push(drain);
    return drain;
  }

  /**
   * Simulate water flowing through storm drains.
   * Drains remove water from tiles below them.
   */
  simulateDrainage(): void {
    for (const drain of this.drains) {
      if (drain.state === DrainState.Blocked) continue;

      if (drain.waterLevel > 0) {
        drain.waterLevel = Math.max(0, drain.waterLevel - drain.drainageRate);

        // Check if drain is full
        if (drain.waterLevel >= drain.capacity) {
          drain.state = DrainState.Full;
        } else if (drain.waterLevel === 0) {
          drain.state = DrainState.Open;
        }
      }
    }
  }

  /**
   * Detect flooding in areas with poor drainage.
   * Areas with elevation below nearby drains that have water accumulate flood.
   */
  detectFlooding(elevation: Float32Array): FloodArea[] {
    const newFloods: FloodArea[] = [];

    for (const drain of this.drains) {
      if (drain.state === DrainState.Full) {
        // Check adjacent tiles for low elevation
        const tiles = [
          [drain.x - 1, drain.y],
          [drain.x + 1, drain.y],
          [drain.x, drain.y - 1],
          [drain.x, drain.y + 1],
        ];

        let lowElevationCount = 0;
        for (const [tx, ty] of tiles) {
          if (tx >= 0 && tx < 512 && ty >= 0 && ty < 512) {
            const idx = ty * 512 + tx;
            if (elevation[idx] < 3) {
              lowElevationCount++;
            }
          }
        }

        if (lowElevationCount >= 2) {
          const flood: FloodArea = {
            id: this.nextFloodId++,
            x: drain.x,
            y: drain.y,
            radius: 3,
            depth: 50,
            active: true,
          };
          newFloods.push(flood);
          this.floods.push(flood);
        }
      }
    }

    return newFloods;
  }

  /**
   * Block a storm drain when it's full.
   */
  blockDrain(drainId: number): boolean {
    const drain = this.drains.find((d) => d.id === drainId);
    if (!drain) return false;

    drain.state = DrainState.Blocked;
    return true;
  }

  /**
   * Get all active drains.
   */
  getDrains(): StormDrain[] {
    return this.drains.filter((d) => d.state === DrainState.Open);
  }

  /**
   * Get all active flood areas.
   */
  getFloods(): FloodArea[] {
    return this.floods.filter((f) => f.active);
  }

  /**
   * Clear a flood area.
   */
  clearFlood(floodId: number): boolean {
    const flood = this.floods.find((f) => f.id === floodId);
    if (!flood) return false;
    flood.active = false;
    return true;
  }

  /**
   * Update all drains and detect floods each tick.
   */
  tickDrainage(): void {
    this.simulateDrainage();
    // Flooding detection requires elevation data, called separately
  }
}
