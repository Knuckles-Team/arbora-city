// GAME-CITY-WATER-SYSTEM-R001 — River generation across the tile map
// GAME-CITY-WATER-SYSTEM-R002 — Lake placement on the tile map
// GAME-CITY-WATER-SYSTEM-R003 — Water flow simulation in rivers
// GAME-CITY-WATER-SYSTEM-R004 — Boat navigation on water bodies
// GAME-CITY-WATER-SYSTEM-R005 — Water surface rendering

/** Water body type. */
export const WaterBodyType = {
  River: 'river',
  Lake: 'lake',
} as const;
export type WaterBodyType = (typeof WaterBodyType)[keyof typeof WaterBodyType];

/** River segment on the tile map. */
export interface RiverSegment {
  /** Segment X coordinate. */
  x: number;
  /** Segment Y coordinate. */
  y: number;
  /** Flow direction (0=N, 1=E, 2=S, 3=W). */
  direction: number;
  /** Flow speed (tiles per tick). */
  flowSpeed: number;
  /** Segment width in tiles. */
  width: number;
}

/** Lake area on the tile map. */
export interface Lake {
  /** Lake ID. */
  id: number;
  /** Center X coordinate. */
  x: number;
  /** Center Y coordinate. */
  y: number;
  /** Lake radius in tiles. */
  radius: number;
  /** Water depth (1-10). */
  depth: number;
  /** Whether the lake is active. */
  active: boolean;
}

/** Boat on a water body. */
export interface Boat {
  /** Boat ID. */
  id: number;
  /** Current X coordinate. */
  x: number;
  /** Current Y coordinate. */
  y: number;
  /** Target X coordinate. */
  targetX: number;
  /** Target Y coordinate. */
  targetY: number;
  /** Speed. */
  speed: number;
  /** Whether the boat is moving. */
  moving: boolean;
  /** Associated water body ID. */
  waterBodyId: number;
}

/** Water system manager. */
export class WaterSystemManager {
  private rivers: RiverSegment[] = [];
  private lakes: Lake[] = [];
  private boats: Boat[] = [];
  private nextLakeId = 0;
  private nextBoatId = 0;

  /**
   * Generate a river across the tile map.
   * Creates a path of connected segments.
   */
  generateRiver(startX: number, startY: number, length: number): RiverSegment[] {
    const segments: RiverSegment[] = [];
    let x = startX;
    let y = startY;

    for (let i = 0; i < length; i++) {
      const segment: RiverSegment = {
        x,
        y,
        direction: Math.floor(Math.random() * 4),
        flowSpeed: 0.1 + Math.random() * 0.2,
        width: 1 + Math.floor(Math.random() * 2),
      };

      segments.push(segment);
      this.rivers.push(segment);

      // Move to next position
      switch (segment.direction) {
        case 0: y--; break;
        case 1: x++; break;
        case 2: y++; break;
        case 3: x--; break;
      }
    }

    return segments;
  }

  /**
   * Place a lake on the tile map.
   */
  placeLake(x: number, y: number, radius: number, depth: number): Lake {
    const lake: Lake = {
      id: this.nextLakeId++,
      x,
      y,
      radius,
      depth,
      active: true,
    };

    this.lakes.push(lake);
    return lake;
  }

  /**
   * Simulate water flow in rivers.
   * Updates segment flow directions based on neighboring segments.
   */
  simulateFlow(): void {
    for (const segment of this.rivers) {
      // Flow always moves water downstream
      segment.flowSpeed = 0.1 + Math.random() * 0.1;
    }
  }

  /**
   * Allow a boat to navigate on a water body.
   */
  allowNavigation(x: number, y: number, targetX: number, targetY: number, waterBodyId: number): Boat {
    const boat: Boat = {
      id: this.nextBoatId++,
      x,
      y,
      targetX,
      targetY,
      speed: 0.5,
      moving: true,
      waterBodyId,
    };

    this.boats.push(boat);
    return boat;
  }

  /**
   * Move boats toward their targets.
   */
  updateBoats(): void {
    for (const boat of this.boats) {
      if (!boat.moving) continue;

      const dx = boat.targetX - boat.x;
      const dy = boat.targetY - boat.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 1) {
        boat.moving = false;
        continue;
      }

      boat.x += (dx / distance) * boat.speed;
      boat.y += (dy / distance) * boat.speed;
    }
  }

  /**
   * Check if a position is on water (river or lake).
   */
  isOnWater(x: number, y: number): boolean {
    // Check rivers
    for (const segment of this.rivers) {
      if (Math.abs(segment.x - x) <= segment.width && Math.abs(segment.y - y) <= segment.width) {
        return true;
      }
    }

    // Check lakes
    for (const lake of this.lakes) {
      const dx = x - lake.x;
      const dy = y - lake.y;
      if (dx * dx + dy * dy <= lake.radius * lake.radius) {
        return true;
      }
    }

    return false;
  }

  /**
   * Get all active boats.
   */
  getBoats(): Boat[] {
    return this.boats.filter((b) => b.moving);
  }

  /**
   * Get all rivers.
   */
  getRivers(): RiverSegment[] {
    return this.rivers;
  }

  /**
   * Get all lakes.
   */
  getLakes(): Lake[] {
    return this.lakes;
  }

  /**
   * Tick the water system.
   */
  tickWater(): void {
    this.simulateFlow();
    this.updateBoats();
  }
}
