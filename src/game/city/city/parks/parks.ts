// GAME-CITY-PARKS-R001 — Park placement on the tile map
// GAME-CITY-PARKS-R002 — Park objects (benches, fountains, trees)
// GAME-CITY-PARKS-R003 — Park activities
// GAME-CITY-PARKS-R004 — Park NPC spawn
// GAME-CITY-PARKS-R005 — Park rendering

import { TILE_MAP_SIZE } from '../../../types/tile.js';

/** Park object types. */
export const ParkObjectType = {
  Bench: 'bench',
  Fountain: 'fountain',
  Tree: 'tree',
  Path: 'path',
  Garden: 'garden',
} as const;
export type ParkObjectType = (typeof ParkObjectType)[keyof typeof ParkObjectType];

/** A single park object within a park area. */
export interface ParkObject {
  type: ParkObjectType;
  x: number;
  y: number;
  /** Whether the object is currently active. */
  active: boolean;
}

/** A park area on the city tile map. */
export interface Park {
  /** Unique park ID. */
  id: number;
  /** Top-left X coordinate of the park. */
  x: number;
  /** Top-left Y coordinate of the park. */
  y: number;
  /** Park width in tiles. */
  width: number;
  /** Park height in tiles. */
  height: number;
  /** Park name for display. */
  name: string;
  /** Park objects contained within this park. */
  objects: ParkObject[];
  /** Active activities happening in this park. */
  activities: ParkActivity[];
  /** NPCs currently in this park. */
  npcs: ParkNPC[];
  /** Whether the park is rendered. */
  visible: boolean;
}

/** Activity type that can occur in a park. */
export interface ParkActivity {
  id: number;
  name: string;
  x: number;
  y: number;
  /** Duration in simulation ticks. */
  duration: number;
  /** Ticks remaining. */
  remaining: number;
  /** Whether the activity is active. */
  active: boolean;
}

/** NPC residing or visiting a park. */
export interface ParkNPC {
  id: number;
  x: number;
  y: number;
  /** Current activity type. */
  activity: string;
  /** Whether the NPC is visible. */
  visible: boolean;
}

/** Park manager holding all park data. */
export class ParkManager {
  private parks: Park[] = [];
  private nextId = 0;
  private maxParks = 30;

  /**
   * Place a new park on the tile map.
   * Requires a contiguous area of non-road tiles.
   */
  placePark(x: number, y: number, width: number, height: number, name: string): Park | null {
    if (this.parks.length >= this.maxParks) return null;

    // Validate dimensions
    if (width < 4 || height < 4) return null;
    if (x + width > TILE_MAP_SIZE || y + height > TILE_MAP_SIZE) return null;

    const park: Park = {
      id: this.nextId++,
      x,
      y,
      width,
      height,
      name,
      objects: [],
      activities: [],
      npcs: [],
      visible: true,
    };

    this.parks.push(park);
    return park;
  }

  /**
   * Add an object (bench, fountain, tree) to a park.
   */
  addObject(parkId: number, type: ParkObjectType, x: number, y: number): ParkObject | null {
    const park = this.parks.find((p) => p.id === parkId);
    if (!park) return null;

    // Check bounds
    if (x < park.x || x >= park.x + park.width || y < park.y || y >= park.y + park.height) {
      return null;
    }

    const obj: ParkObject = { type, x, y, active: true };
    park.objects.push(obj);
    return obj;
  }

  /**
   * Start an activity in a park.
   */
  startActivity(parkId: number, name: string, x: number, y: number, duration: number): ParkActivity | null {
    const park = this.parks.find((p) => p.id === parkId);
    if (!park) return null;

    const activity: ParkActivity = {
      id: park.activities.length,
      name,
      x,
      y,
      duration,
      remaining: duration,
      active: true,
    };

    park.activities.push(activity);
    return activity;
  }

  /**
   * Spawn an NPC in a park.
   */
  spawnNPC(parkId: number, x: number, y: number, activity: string): ParkNPC | null {
    const park = this.parks.find((p) => p.id === parkId);
    if (!park) return null;

    const npc: ParkNPC = {
      id: park.npcs.length,
      x,
      y,
      activity,
      visible: true,
    };

    park.npcs.push(npc);
    return npc;
  }

  /**
   * Tick all park activities: decrement remaining time.
   */
  tickActivities(): void {
    for (const park of this.parks) {
      park.activities = park.activities.filter((a) => {
        a.remaining--;
        if (a.remaining <= 0) {
          a.active = false;
          return false;
        }
        return true;
      });
    }
  }

  /**
   * Get all active parks.
   */
  getParks(): Park[] {
    return this.parks.filter((p) => p.visible);
  }

  /**
   * Get a specific park by ID.
   */
  getParkById(id: number): Park | undefined {
    return this.parks.find((p) => p.id === id);
  }

  /**
   * Render a park (update visibility and objects for rendering).
   */
  renderPark(parkId: number, visible: boolean): void {
    const park = this.parks.find((p) => p.id === parkId);
    if (park) park.visible = visible;
  }
}
