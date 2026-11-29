// GAME-CITY-CONSTRUCTION-R001 — Construction zone placement on road segments
// GAME-CITY-CONSTRUCTION-R002 — Construction vehicle placement
// GAME-CITY-CONSTRUCTION-R003 — Road closure near construction zones
// GAME-CITY-CONSTRUCTION-R004 — Construction progress over time
// GAME-CITY-CONSTRUCTION-R005 — Construction completion and road reopening

/** Construction zone state. */
export const ConstructionState = {
  Active: 'active',
  Complete: 'complete',
} as const;
export type ConstructionState = (typeof ConstructionState)[keyof typeof ConstructionState];

/** Construction zone on a road segment. */
export interface ConstructionZone {
  /** Unique zone ID. */
  id: number;
  /** Road tile X coordinate. */
  roadX: number;
  /** Road tile Y coordinate. */
  roadY: number;
  /** Current progress (0-100). */
  progress: number;
  /** Current state. */
  state: ConstructionState;
  /** Construction vehicles assigned to this zone. */
  vehicles: ConstructionVehicle[];
  /** Whether the road is closed. */
  roadClosed: boolean;
  /** Duration in ticks for completion. */
  duration: number;
  /** Ticks elapsed. */
  elapsed: number;
}

/** Construction vehicle. */
export interface ConstructionVehicle {
  /** Vehicle ID. */
  id: number;
  /** Associated construction zone. */
  zoneId: number;
  /** Vehicle type (truck, excavator, crane). */
  type: 'truck' | 'excavator' | 'crane';
  /** Whether the vehicle is active. */
  active: boolean;
}

/** Construction manager. */
export class ConstructionManager {
  private zones: ConstructionZone[] = [];
  private vehicles: ConstructionVehicle[] = [];
  private nextZoneId = 0;
  private nextVehicleId = 0;
  private maxZones = 10;

  /**
   * Place a construction zone on a road segment.
   * Closes the road and adds vehicles.
   */
  placeZone(roadX: number, roadY: number, duration: number): ConstructionZone {
    if (this.zones.length >= this.maxZones) {
      return this.zones[0]; // Reuse first zone
    }

    const zone: ConstructionZone = {
      id: this.nextZoneId++,
      roadX,
      roadY,
      progress: 0,
      state: ConstructionState.Active,
      vehicles: [],
      roadClosed: true,
      duration,
      elapsed: 0,
    };

    this.zones.push(zone);

    // Place 2-3 construction vehicles
    const vehicleTypes: ('truck' | 'excavator' | 'crane')[] = ['truck', 'excavator', 'crane'];
    for (let i = 0; i < 3; i++) {
      const vehicle: ConstructionVehicle = {
        id: this.nextVehicleId++,
        zoneId: zone.id,
        type: vehicleTypes[i % vehicleTypes.length],
        active: true,
      };
      this.vehicles.push(vehicle);
      zone.vehicles.push(vehicle);
    }

    return zone;
  }

  /**
   * Progress a construction zone over time.
   * Increments progress based on elapsed ticks.
   */
  progressZone(zoneId: number): boolean {
    const zone = this.zones.find((z) => z.id === zoneId);
    if (!zone || zone.state === ConstructionState.Complete) return false;

    zone.elapsed++;
    zone.progress = Math.min(100, Math.floor((zone.elapsed / zone.duration) * 100));

    return zone.progress < 100;
  }

  /**
   * Complete a construction zone and reopen the road.
   */
  completeZone(zoneId: number): boolean {
    const zone = this.zones.find((z) => z.id === zoneId);
    if (!zone) return false;

    zone.progress = 100;
    zone.state = ConstructionState.Complete;
    zone.roadClosed = false;

    // Deactivate all vehicles
    for (const v of zone.vehicles) {
      v.active = false;
    }

    return true;
  }

  /**
   * Update all active zones (tick progress).
   */
  tickZones(): void {
    for (const zone of this.zones) {
      if (zone.state === ConstructionState.Active) {
        const stillActive = this.progressZone(zone.id);
        if (!stillActive) {
          this.completeZone(zone.id);
        }
      }
    }
  }

  /**
   * Close a road segment near a construction zone.
   */
  closeRoad(zoneId: number): boolean {
    const zone = this.zones.find((z) => z.id === zoneId);
    if (!zone) return false;
    zone.roadClosed = true;
    return true;
  }

  /**
   * Get all active construction zones.
   */
  getZones(): ConstructionZone[] {
    return this.zones.filter((z) => z.state === ConstructionState.Active);
  }

  /**
   * Get a zone by ID.
   */
  getZoneById(id: number): ConstructionZone | undefined {
    return this.zones.find((z) => z.id === id);
  }

  /**
   * Check if a road tile is closed.
   */
  isRoadClosed(x: number, y: number): boolean {
    for (const zone of this.zones) {
      if (zone.roadX === x && zone.roadY === y && zone.roadClosed) {
        return true;
      }
    }
    return false;
  }
}
