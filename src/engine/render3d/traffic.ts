/**
 * Traffic simulation rendering — car-following rule, 1.5 s headway, 2 m gap,
 * economic-vehicle fleet, and route validation.
 *
 * Three.js is a peer dependency; imported lazily via `getThree()`.
 * All rendering is delegated to the scene module which owns the THREE
 * namespace.  This module only computes positions, velocities, and visual
 * states that are consumed by the render loop.
 */

// ---------------------------------------------------------------------------
// Type-only imports
// ---------------------------------------------------------------------------

import type { Character, CharacterState, CityWorld, Building } from "../types.js";

// ---------------------------------------------------------------------------
// Constants (from layout.ts — kept local for module independence)
// ---------------------------------------------------------------------------

const X_ROADS = [-50, -40, -30, -20, -10, 0, 10, 20, 30];
const Z_ROADS = [-30, -20, -10, 0, 10, 20];
const ROAD_W = 2.6;

// ---------------------------------------------------------------------------
// Traffic parameters
// ---------------------------------------------------------------------------

/** Desired headway in seconds between two vehicles on the same road */
export const DESIRED_HEADWAY = 1.5;  // seconds

/** Desired gap in metres between vehicle bumpers */
export const DESIRED_GAP = 2.0;     // metres

/** Maximum speed on arterials (m/s ≈ 50 km/h) */
const MAX_SPEED_ARTERIAL = 13.9;

/** Maximum speed on local roads (m/s ≈ 30 km/h) */
const MAX_SPEED_LOCAL = 8.3;

/** Acceleration / deceleration profile (m/s²) */
const ACCEL = 3.0;
const BRAKE = 5.0;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type RoadEdge = "left" | "right";

export interface TrafficVehicle {
  /** World X or Z coordinate along the road axis */
  pos: number;
  /** Speed in m/s (always ≥ 0) */
  speed: number;
  /** Which road axis this vehicle travels on */
  axis: "x" | "z";
  /** Which road index (into X_ROADS or Z_ROADS) */
  roadIdx: number;
  /** Traffic direction along the road */
  dir: 1 | -1;
  /** Visual hue — matches the economic tier of the zone */
  hue: number;
  /** Lane side (even lanes go +, odd lanes go – relative to road centre) */
  edge: RoadEdge;
  /** Lane index for separation */
  lane: number;
}

export interface TrafficState {
  vehicles: TrafficVehicle[];
  density: number;       // vehicles per road-kilometre
  flow: number;          // vehicles passing a point per hour
  congestion: number;    // 0..1, fraction of max speed reduced
}

// ---------------------------------------------------------------------------
// Road classification helper
// ---------------------------------------------------------------------------

function roadSpeedLimit(x: number, axis: "x" | "z"): number {
  const isArterial = axis === "x"
    ? X_ROADS.includes(Math.round(x)) && Math.abs(x) <= 20
    : Z_ROADS.includes(Math.round(x)) && Math.abs(x) <= 10;
  return isArterial ? MAX_SPEED_ARTERIAL : MAX_SPEED_LOCAL;
}

// ---------------------------------------------------------------------------
// Vehicle lifecycle
// ---------------------------------------------------------------------------

/**
 * Spawn a new vehicle entering the road network at a random intersection.
 */
export function spawnVehicle(
  world: CityWorld,
  zone: string,
  hue: number,
  axis: "x" | "z",
): TrafficVehicle {
  const roads = axis === "x" ? X_ROADS : Z_ROADS;
  const idx = Math.floor(Math.random() * roads.length);
  const edge: RoadEdge = Math.random() < 0.5 ? "left" : "right";
  const lane = edge === "left" ? 0 : 1;

  // Economic tier influences vehicle quality (hue shift)
  let vehicleHue = hue;
  if (zone === "industrial") vehicleHue += 0.15;
  else if (zone === "core") vehicleHue -= 0.05;

  return {
    pos: roads[idx],
    speed: 0,
    axis,
    roadIdx: idx,
    dir: (idx % 2 === 0) ? 1 : -1,
    hue: Math.max(0, Math.min(1, vehicleHue)),
    edge,
    lane,
  };
}

/**
 * Remove a vehicle that has left the road network bounds.
 */
export function removeVehicle(vehicles: TrafficVehicle[], idx: number): void {
  vehicles.splice(idx, 1);
}

// ---------------------------------------------------------------------------
// Car-following rule (IDM-inspired)
// ---------------------------------------------------------------------------

/**
 * Intelligent Driver Model (simplified).
 * Computes desired acceleration based on gap to lead vehicle.
 *
 *   a(v, delta) = a_max * [1 - (v/v0)^4 - (sStar / v)^2]
 *   where sStar = gap0 + v * DESIRED_HEADWAY
 *
 * This ensures a 1.5 s time-gap (headway) and a 2 m bumper gap.
 */
export function carFollowAcceleration(
  self: TrafficVehicle,
  lead: TrafficVehicle | undefined,
  dt: number,
): number {
  const v0 = roadSpeedLimit(self.pos, self.axis);

  if (!lead) {
    // No vehicle ahead — accelerate to speed limit
    if (self.speed < v0) return ACCEL;
    return 0;
  }

  // Compute gap along the axis
  let gap: number;
  if (lead.dir === self.dir) {
    // Same direction: gap ahead
    const leadPos = lead.axis === self.axis ? lead.pos : lead.pos + (lead.axis === "z" ? 100 : 100);
    if (self.axis === "x") {
      gap = self.dir === 1 ? leadPos - self.pos : self.pos - leadPos;
    } else {
      gap = self.dir === 1 ? leadPos - self.pos : self.pos - leadPos;
    }
  } else {
    // Oncoming — no following constraint, just collision avoidance
    if (lead.roadIdx !== self.roadIdx) gap = Infinity;
    else gap = DESIRED_GAP * 3;
  }

  // Safety gap
  const sStar = DESIRED_GAP + self.speed * DESIRED_HEADWAY
    + self.speed * (self.speed - 0) / (2 * Math.sqrt(ACCEL * BRAKE));

  if (gap <= 0) {
    // About to collide — brake hard
    return -BRAKE;
  }

  const vRatio = (self.speed / v0) ** 4;
  const sStarTerm = (sStar / Math.max(gap, 0.1)) ** 2;
  const accel = ACCEL * (1 - vRatio - sStarTerm);

  return Math.max(-BRAKE, Math.min(ACCEL, accel));
}

/**
 * Update all vehicle positions and speeds for one tick.
 * Uses forward-Euler integration.
 */
export function tickTraffic(vehicles: TrafficVehicle[], dt: number): void {
  const sorted: TrafficVehicle[] = [...vehicles];
  // Sort by position on each axis so nearest-first lookup works
  sorted.sort((a, b) => {
    if (a.axis !== b.axis) return a.axis < b.axis ? -1 : 1;
    return a.pos - b.pos;
  });

  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];

    // Find the nearest vehicle ahead in the same direction on the same axis
    const lead = findLeadVehicle(sorted, v);

    const accel = carFollowAcceleration(v, lead, dt);
    v.speed = Math.max(0, Math.min(roadSpeedLimit(v.pos, v.axis), v.speed + accel * dt));

    // Move
    v.pos += v.dir * v.speed * dt;

    // Remove if out of bounds
    if (v.pos < -80 || v.pos > 80) {
      vehicles.splice(i, 1);
      i--;
    }
  }
}

/**
 * Find the nearest vehicle ahead of `self` on the same axis, same direction.
 */
function findLeadVehicle(all: TrafficVehicle[], self: TrafficVehicle): TrafficVehicle | undefined {
  let best: TrafficVehicle | undefined;
  let bestDist = Infinity;

  for (const other of all) {
    if (other === self) continue;
    if (other.axis !== self.axis) continue;
    if (other.dir !== self.dir) continue;
    if (other.roadIdx !== self.roadIdx) continue;

    const ahead = self.dir === 1 ? (other.pos - self.pos > 0) : (self.pos - other.pos > 0);
    if (ahead) {
      const dist = Math.abs(other.pos - self.pos);
      if (dist < bestDist) {
        bestDist = dist;
        best = other;
      }
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Traffic state summary
// ---------------------------------------------------------------------------

/**
 * Compute aggregate traffic statistics for the current frame.
 */
export function trafficSummary(vehicles: TrafficVehicle[]): TrafficState {
  const totalRoadLength = (X_ROADS.length + Z_ROADS.length) * 200; // rough km
  const density = vehicles.length / (totalRoadLength / 1000); // veh/km
  const avgSpeed = vehicles.length > 0
    ? vehicles.reduce((s, v) => s + v.speed, 0) / vehicles.length
    : 0;
  const flow = (vehicles.length > 0 ? avgSpeed : 0) * density * 3600 / 1000; // veh/hr
  const maxSpeed = Math.max(MAX_SPEED_ARTERIAL, MAX_SPEED_LOCAL);
  const congestion = 1 - Math.min(1, avgSpeed / maxSpeed);

  return { vehicles, density, flow, congestion };
}

// ---------------------------------------------------------------------------
// Route validation — ensure a vehicle's path connects to valid road segments
// ---------------------------------------------------------------------------

/**
 * Check if a position is on or near a road segment.
 */
export function onRoad(x: number, z: number, tolerance = ROAD_W): boolean {
  const nearXRoad = X_ROADS.some(rx => Math.abs(x - rx) <= tolerance / 2);
  const nearZRoad = Z_ROADS.some(rz => Math.abs(z - rz) <= tolerance / 2);
  return nearXRoad || nearZRoad;
}

/**
 * Validate a vehicle's route: every waypoint must be reachable via roads.
 * Returns true if the full route is valid.
 */
export function validateRoute(waypoints: [number, number][]): boolean {
  for (let i = 0; i < waypoints.length; i++) {
    if (!onRoad(waypoints[i][0], waypoints[i][1])) {
      // Allow deviation for building/character positions (within 5m of road)
      if (!onRoad(waypoints[i][0], waypoints[i][1], ROAD_W + 5)) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Smooth a raw character path by snapping each waypoint to the nearest
 * road intersection.  Returns an array of snapped [x, z] waypoints.
 */
export function snapToRoads(waypoints: [number, number][]): [number, number][] {
  return waypoints.map(([x, z]) => {
    const nearestX = X_ROADS.reduce((best, r) =>
      Math.abs(r - x) < Math.abs(best - x) ? r : best
    );
    const nearestZ = Z_ROADS.reduce((best, r) =>
      Math.abs(r - z) < Math.abs(best - z) ? r : best
    );
    return [nearestX, nearestZ];
  });
}

// ---------------------------------------------------------------------------
// Economic vehicle tinting
// ---------------------------------------------------------------------------

/**
 * Map economic tier to a vehicle hue offset.
 * High economy → greenish, low → reddish.
 */
export function economicTierToHue(tier: "high" | "medium" | "low"): number {
  switch (tier) {
    case "high":   return 0.30; // green — premium
    case "medium": return 0.55; // blue
    case "low":    return 0.02; // red — budget
  }
}

/**
 * Derive an economic tier from world zone data.
 */
export function zoneToEconomicTier(zone: string): "high" | "medium" | "low" {
  switch (zone) {
    case "core":         return "high";
    case "commercial":   return "medium";
    case "residential":  return "medium";
    case "industrial":   return "low";
    default:             return "low";
  }
}

// ---------------------------------------------------------------------------
// Visual state (consumed by the renderer)
// ---------------------------------------------------------------------------

/**
 * Compute the visual transform for each vehicle.
 * Returns an array usable by the Three.js renderer.
 */
export function computeVehicleTransforms(vehicles: TrafficVehicle[]): Array<{
  x: number;
  z: number;
  y: number;
  heading: number;
  hue: number;
  scale: number;
}> {
  return vehicles.map(v => {
    // Lane offset: half-road width minus lane centre
    const laneOffset = v.edge === "left" ? -ROAD_W * 0.25 : ROAD_W * 0.25;

    if (v.axis === "x") {
      return {
        x: v.pos,
        z: Z_ROADS[v.roadIdx] + laneOffset,
        y: 0.3, // slight height for chassis
        heading: v.dir === 1 ? 0 : Math.PI,
        hue: v.hue,
        scale: 1.0,
      };
    }
    return {
      x: X_ROADS[v.roadIdx] + laneOffset,
      z: v.pos,
      y: 0.3,
      heading: v.dir === 1 ? Math.PI / 2 : -Math.PI / 2,
      hue: v.hue,
      scale: 1.0,
    };
  });
}
