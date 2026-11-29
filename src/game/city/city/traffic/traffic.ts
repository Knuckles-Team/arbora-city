// GAME-CITY-TRAFFIC-R001 — Traffic generation on road segments
// GAME-CITY-TRAFFIC-R002 — Vehicle flow simulation along roads
// GAME-CITY-TRAFFIC-R003 — Traffic handling at intersections
// GAME-CITY-TRAFFIC-R004 — Traffic light timing simulation
// GAME-CITY-TRAFFIC-R005 — Congestion detection
// GAME-CITY-TRAFFIC-R006 — Rerouting traffic around congestion

/** Traffic light state. */
export const TrafficLightState = {
  Green: 'green',
  Yellow: 'yellow',
  Red: 'red',
} as const;
export type TrafficLightState = (typeof TrafficLightState)[keyof typeof TrafficLightState];

/** Vehicle on a road segment. */
export interface TrafficVehicle {
  /** Unique vehicle ID. */
  id: number;
  /** Current road tile X. */
  roadX: number;
  /** Current road tile Y. */
  roadY: number;
  /** Direction of movement (0=N, 1=E, 2=S, 3=W). */
  direction: number;
  /** Speed (tiles per tick). */
  speed: number;
  /** Whether the vehicle is moving. */
  moving: boolean;
  /** Vehicle type. */
  type: 'car' | 'truck' | 'bus' | 'emergency';
}

/** Intersection with traffic light control. */
export interface Intersection {
  /** Intersection X coordinate. */
  x: number;
  /** Intersection Y coordinate. */
  y: number;
  /** Current traffic light state. */
  lightState: TrafficLightState;
  /** Timer for light transitions. */
  timer: number;
  /** Duration for green state in ticks. */
  greenDuration: number;
  /** Duration for yellow state in ticks. */
  yellowDuration: number;
  /** Vehicles waiting at this intersection. */
  waitingVehicles: TrafficVehicle[];
}

/** Congestion on a road segment. */
export interface Congestion {
  /** Congestion ID. */
  id: number;
  /** Road tile X. */
  x: number;
  /** Road tile Y. */
  y: number;
  /** Number of vehicles causing congestion. */
  vehicleCount: number;
  /** Severity (0-1). */
  severity: number;
  /** Whether rerouting is active. */
  rerouted: boolean;
}

/** Traffic manager. */
export class TrafficManager {
  private vehicles: TrafficVehicle[] = [];
  private intersections: Intersection[] = [];
  private congestions: Congestion[] = [];
  private nextId = 0;
  private maxVehicles = 500;
  private congestionThreshold = 5;

  /**
   * Generate traffic on road segments.
   */
  generateTraffic(count: number): TrafficVehicle[] {
    const generated: TrafficVehicle[] = [];
    const types: TrafficVehicle['type'][] = ['car', 'truck', 'bus', 'emergency'];

    for (let i = 0; i < count && this.vehicles.length < this.maxVehicles; i++) {
      const vehicle: TrafficVehicle = {
        id: this.nextId++,
        roadX: Math.floor(Math.random() * 512),
        roadY: Math.floor(Math.random() * 512),
        direction: Math.floor(Math.random() * 4),
        speed: 0.5 + Math.random() * 0.5,
        moving: true,
        type: types[Math.floor(Math.random() * types.length)],
      };

      this.vehicles.push(vehicle);
      generated.push(vehicle);
    }

    return generated;
  }

  /**
   * Simulate vehicle flow along roads.
   */
  simulateFlow(): void {
    for (const vehicle of this.vehicles) {
      if (!vehicle.moving) continue;

      // Move in the current direction
      switch (vehicle.direction) {
        case 0: vehicle.roadY -= vehicle.speed; break; // North
        case 1: vehicle.roadX += vehicle.speed; break; // East
        case 2: vehicle.roadY += vehicle.speed; break; // South
        case 3: vehicle.roadX -= vehicle.speed; break; // West
      }

      // Clamp to map bounds
      vehicle.roadX = Math.max(0, Math.min(511, vehicle.roadX));
      vehicle.roadY = Math.max(0, Math.min(511, vehicle.roadY));
    }
  }

  /**
   * Handle traffic at intersections.
   * Vehicles slow down or stop based on traffic light state.
   */
  handleIntersections(): void {
    for (const intersection of this.intersections) {
      intersection.timer++;

      // Light state transitions
      switch (intersection.lightState) {
        case TrafficLightState.Green:
          if (intersection.timer >= intersection.greenDuration) {
            intersection.lightState = TrafficLightState.Yellow;
            intersection.timer = 0;
          }
          break;
        case TrafficLightState.Yellow:
          if (intersection.timer >= intersection.yellowDuration) {
            intersection.lightState = TrafficLightState.Red;
            intersection.timer = 0;
          }
          break;
        case TrafficLightState.Red:
          if (intersection.timer >= intersection.greenDuration) {
            intersection.lightState = TrafficLightState.Green;
            intersection.timer = 0;
          }
          break;
      }

      // Check if vehicles are at this intersection
      for (const vehicle of this.vehicles) {
        if (
          Math.abs(vehicle.roadX - intersection.x) < 2 &&
          Math.abs(vehicle.roadY - intersection.y) < 2
        ) {
          if (intersection.lightState === TrafficLightState.Red) {
            vehicle.moving = false;
            if (!intersection.waitingVehicles.includes(vehicle)) {
              intersection.waitingVehicles.push(vehicle);
            }
          } else {
            vehicle.moving = true;
            intersection.waitingVehicles = intersection.waitingVehicles.filter(
              (v) => v !== vehicle,
            );
          }
        }
      }
    }
  }

  /**
   * Simulate traffic light timing.
   */
  simulateLights(): void {
    for (const intersection of this.intersections) {
      intersection.timer++;

      switch (intersection.lightState) {
        case TrafficLightState.Green:
          if (intersection.timer >= intersection.greenDuration) {
            intersection.lightState = TrafficLightState.Yellow;
            intersection.timer = 0;
          }
          break;
        case TrafficLightState.Yellow:
          if (intersection.timer >= intersection.yellowDuration) {
            intersection.lightState = TrafficLightState.Red;
            intersection.timer = 0;
          }
          break;
        case TrafficLightState.Red:
          if (intersection.timer >= intersection.greenDuration) {
            intersection.lightState = TrafficLightState.Green;
            intersection.timer = 0;
          }
          break;
      }
    }
  }

  /**
   * Detect traffic congestion on road segments.
   */
  detectCongestion(): Congestion[] {
    this.congestions = [];
    const idMap: Map<string, number> = new Map();
    let id = 0;

    // Group vehicles by road segment (every 8 tiles)
    for (const vehicle of this.vehicles) {
      const key = `${Math.floor(vehicle.roadX / 8)},${Math.floor(vehicle.roadY / 8)}`;
      if (!idMap.has(key)) {
        idMap.set(key, id++);
      }
    }

    // Count vehicles per segment and detect congestion
    for (const vehicle of this.vehicles) {
      // Count: simple heuristic
      const count = this.vehicles.filter(
        (v) =>
          Math.floor(v.roadX / 8) === Math.floor(vehicle.roadX / 8) &&
          Math.floor(v.roadY / 8) === Math.floor(vehicle.roadY / 8),
      ).length;

      if (count >= this.congestionThreshold) {
        const existing = this.congestions.find(
          (c) => c.x === Math.floor(vehicle.roadX / 8) * 8,
        );
        if (existing) {
          existing.vehicleCount = Math.max(existing.vehicleCount, count);
          existing.severity = Math.min(1, count / 20);
        } else {
          const congestion: Congestion = {
            id: this.congestions.length,
            x: Math.floor(vehicle.roadX / 8) * 8,
            y: Math.floor(vehicle.roadY / 8) * 8,
            vehicleCount: count,
            severity: Math.min(1, count / 20),
            rerouted: false,
          };
          this.congestions.push(congestion);
        }
      }
    }

    return this.congestions;
  }

  /**
   * Reroute traffic around congestion.
   */
  rerouteTraffic(congestionId: number): boolean {
    const congestion = this.congestions.find((c) => c.id === congestionId);
    if (!congestion) return false;

    congestion.rerouted = true;

    // Redirect vehicles away from congested area
    for (const vehicle of this.vehicles) {
      if (
        Math.abs(vehicle.roadX - congestion.x) < 10 &&
        Math.abs(vehicle.roadY - congestion.y) < 10
      ) {
        // Move vehicle away from congestion
        if (vehicle.roadX <= congestion.x) {
          vehicle.roadX -= 5;
        } else {
          vehicle.roadX += 5;
        }
        vehicle.moving = true;
      }
    }

    return true;
  }

  /**
   * Add an intersection with traffic lights.
   */
  addIntersection(x: number, y: number, greenDuration: number = 30, yellowDuration: number = 5): Intersection {
    const intersection: Intersection = {
      x,
      y,
      lightState: TrafficLightState.Green,
      timer: 0,
      greenDuration,
      yellowDuration,
      waitingVehicles: [],
    };
    this.intersections.push(intersection);
    return intersection;
  }

  /**
   * Get all active vehicles.
   */
  getVehicles(): TrafficVehicle[] {
    return this.vehicles;
  }

  /**
   * Get all congestions.
   */
  getCongestions(): Congestion[] {
    return this.congestions;
  }

  /**
   * Tick all traffic systems.
   */
  tickTraffic(): void {
    this.simulateFlow();
    this.handleIntersections();
    this.simulateLights();
  }
}
