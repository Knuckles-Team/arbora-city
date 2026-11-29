// GAME-HAZARDS-FIRE-R001 — Fire placement at a location
// GAME-HAZARDS-FIRE-R002 — Fire spread to adjacent flammable objects
// GAME-HAZARDS-FIRE-R003 — Fire damage to entities near fire
// GAME-HAZARDS-FIRE-R004 — Burn and destroy flammable objects
// GAME-HAZARDS-FIRE-R005 — Extinguish a fire
// GAME-HAZARDS-FIRE-R006 — Fire visual effect rendering

/** Fire state. */
export const FireState = {
  Starting: 'starting',
  Active: 'active',
  Smoldering: 'smoldering',
  Extinguished: 'extinguished',
} as const;
export type FireState = (typeof FireState)[keyof typeof FireState];

/** Fire instance. */
export interface Fire {
  /** Unique fire ID. */
  id: number;
  /** Fire X position. */
  x: number;
  /** Fire Y position. */
  y: number;
  /** Intensity (0-100). */
  intensity: number;
  /** Current state. */
  state: FireState;
  /** Age in ticks. */
  age: number;
  /** Spread radius in tiles. */
  spreadRadius: number;
  /** Spread rate (tiles per tick). */
  spreadRate: number;
  /** Burned objects in this fire's area. */
  burnedObjects: number;
  /** Damage dealt per tick. */
  damagePerTick: number;
}

/** Fire hazard manager. */
export class FireManager {
  private fires: Fire[] = [];
  private damageEvents: FireDamageEvent[] = [];
  private nextId = 0;
  private maxFires = 100;

  /**
   * Place a fire at a location.
   */
  placeFire(x: number, y: number, intensity: number = 50): Fire {
    if (this.fires.length >= this.maxFires) {
      // Reuse oldest extinguished fire
      const extinguished = this.fires.find((f) => f.state === FireState.Extinguished);
      if (extinguished) {
        extinguished.x = x;
        extinguished.y = y;
        extinguished.intensity = intensity;
        extinguished.state = FireState.Starting;
        extinguished.age = 0;
        extinguished.burnedObjects = 0;
        extinguished.damagePerTick = 5;
        return extinguished;
      }
    }

    const fire: Fire = {
      id: this.nextId++,
      x,
      y,
      intensity,
      state: FireState.Starting,
      age: 0,
      spreadRadius: 3,
      spreadRate: 0.05,
      burnedObjects: 0,
      damagePerTick: 5,
    };

    this.fires.push(fire);
    return fire;
  }

  /**
   * Spread fire to adjacent flammable objects.
   */
  spreadFire(fireId: number): Fire | null {
    const fire = this.fires.find((f) => f.id === fireId);
    if (!fire || fire.state !== FireState.Active) return null;

    fire.spreadRate += 0.01;

    // Check adjacent tiles for flammable objects
    const spreadPositions = [
      [fire.x - 1, fire.y],
      [fire.x + 1, fire.y],
      [fire.x, fire.y - 1],
      [fire.x, fire.y + 1],
    ];

    for (const [sx, sy] of spreadPositions) {
      if (sx >= 0 && sx < 512 && sy >= 0 && sy < 512) {
        // Each adjacent tile has a chance to catch fire
        if (Math.random() < fire.spreadRate) {
          const newFire = this.placeFire(sx, sy, fire.intensity * 0.7);
          if (newFire) {
            fire.burnedObjects++;
          }
        }
      }
    }

    return fire;
  }

  /**
   * Apply fire damage to entities near fire.
   */
  damageEntities(fireId: number): FireDamageEvent[] {
    const fire = this.fires.find((f) => f.id === fireId);
    if (!fire || fire.state !== FireState.Active) return [];

    const radius = Math.ceil(fire.intensity / 20);
    const damage: FireDamageEvent = {
      id: this.nextId++,
      x: fire.x,
      y: fire.y,
      radius,
      amount: fire.damagePerTick,
      active: true,
    };

    this.damageEvents.push(damage);
    return [damage];
  }

  /**
   * Burn and destroy flammable objects.
   */
  burnObjects(fireId: number): boolean {
    const fire = this.fires.find((f) => f.id === fireId);
    if (!fire) return false;

    if (fire.intensity > 0) {
      fire.intensity = Math.max(0, fire.intensity - 10);
      fire.burnedObjects++;
    }

    return fire.intensity <= 0;
  }

  /**
   * Extinguish a fire.
   */
  extinguishFire(fireId: number): boolean {
    const fire = this.fires.find((f) => f.id === fireId);
    if (!fire) return false;

    fire.intensity = 0;
    fire.state = FireState.Extinguished;
    return true;
  }

  /**
   * Render fire effects (return visual data).
   */
  getRenderData(): { x: number; y: number; intensity: number; color: string }[] {
    return this.fires
      .filter((f) => f.state === FireState.Active)
      .map((f) => {
        const colors: Record<number, string> = {
          1: '#FF4500', // Bright orange-red
          2: '#FF8C00', // Orange
          3: '#FFD700', // Yellow
        };
        return {
          x: f.x,
          y: f.y,
          intensity: f.intensity,
          color: colors[Math.floor(f.intensity / 34)] || '#FF4500',
        };
      });
  }

  /**
   * Tick all fires.
   */
  tickFires(): void {
    for (const fire of this.fires) {
      fire.age++;

      switch (fire.state) {
        case FireState.Starting:
          if (fire.age > 5) {
            fire.state = FireState.Active;
          }
          break;
        case FireState.Active:
          fire.intensity = Math.max(0, fire.intensity - 0.1);
          if (fire.intensity <= 20) {
            fire.state = FireState.Smoldering;
          }
          this.spreadFire(fire.id);
          break;
        case FireState.Smoldering:
          fire.intensity = Math.max(0, fire.intensity - 0.05);
          if (fire.intensity <= 0) {
            fire.state = FireState.Extinguished;
          }
          break;
        case FireState.Extinguished:
          break;
      }
    }

    // Clean up old damage events
    this.damageEvents = this.damageEvents.filter((d) => d.active);
  }

  /**
   * Get all active fires.
   */
  getFires(): Fire[] {
    return this.fires.filter((f) => f.state === FireState.Active);
  }

  /**
   * Check if a position is near fire.
   */
  isNearFire(x: number, y: number, radius: number = 10): boolean {
    for (const fire of this.fires) {
      if (fire.state === FireState.Active) {
        const dx = x - fire.x;
        const dy = y - fire.y;
        if (dx * dx + dy * dy <= radius * radius) {
          return true;
        }
      }
    }
    return false;
  }
}

/** Fire damage event. */
export interface FireDamageEvent {
  id: number;
  x: number;
  y: number;
  radius: number;
  amount: number;
  active: boolean;
}
