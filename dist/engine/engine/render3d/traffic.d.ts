/**
 * Traffic simulation rendering — car-following rule, 1.5 s headway, 2 m gap,
 * economic-vehicle fleet, and route validation.
 *
 * Three.js is a peer dependency; imported lazily via `getThree()`.
 * All rendering is delegated to the scene module which owns the THREE
 * namespace.  This module only computes positions, velocities, and visual
 * states that are consumed by the render loop.
 */
import type { CityWorld } from "../types.js";
/** Desired headway in seconds between two vehicles on the same road */
export declare const DESIRED_HEADWAY = 1.5;
/** Desired gap in metres between vehicle bumpers */
export declare const DESIRED_GAP = 2;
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
    density: number;
    flow: number;
    congestion: number;
}
/**
 * Spawn a new vehicle entering the road network at a random intersection.
 */
export declare function spawnVehicle(world: CityWorld, zone: string, hue: number, axis: "x" | "z"): TrafficVehicle;
/**
 * Remove a vehicle that has left the road network bounds.
 */
export declare function removeVehicle(vehicles: TrafficVehicle[], idx: number): void;
export declare function carFollowAcceleration(self: TrafficVehicle, lead: TrafficVehicle | undefined, dt: number): number;
/**
 * Update all vehicle positions and speeds for one tick.
 * Uses forward-Euler integration.
 */
export declare function tickTraffic(vehicles: TrafficVehicle[], dt: number): void;
/**
 * Compute aggregate traffic statistics for the current frame.
 */
export declare function trafficSummary(vehicles: TrafficVehicle[]): TrafficState;
/**
 * Check if a position is on or near a road segment.
 */
export declare function onRoad(x: number, z: number, tolerance?: number): boolean;
/**
 * Validate a vehicle's route: every waypoint must be reachable via roads.
 * Returns true if the full route is valid.
 */
export declare function validateRoute(waypoints: [number, number][]): boolean;
/**
 * Smooth a raw character path by snapping each waypoint to the nearest
 * road intersection.  Returns an array of snapped [x, z] waypoints.
 */
export declare function snapToRoads(waypoints: [number, number][]): [number, number][];
/**
 * Map economic tier to a vehicle hue offset.
 * High economy → greenish, low → reddish.
 */
export declare function economicTierToHue(tier: "high" | "medium" | "low"): number;
/**
 * Derive an economic tier from world zone data.
 */
export declare function zoneToEconomicTier(zone: string): "high" | "medium" | "low";
/**
 * Compute the visual transform for each vehicle.
 * Returns an array usable by the Three.js renderer.
 */
export declare function computeVehicleTransforms(vehicles: TrafficVehicle[]): Array<{
    x: number;
    z: number;
    y: number;
    heading: number;
    hue: number;
    scale: number;
}>;
//# sourceMappingURL=traffic.d.ts.map