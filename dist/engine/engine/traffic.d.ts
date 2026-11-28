import { type RoadClass } from './layout.js';
import type { EventRecord } from './types.js';
/** Directional segment identifier: from-node → to-node via `roadClassForZ`. */
export interface LaneSegment {
    from: {
        xi: number;
        zi: number;
    };
    to: {
        xi: number;
        zi: number;
    };
    length: number;
    speedLimit: number;
    roadClass: RoadClass;
}
/** A vehicle in the traffic simulation. */
export interface Vehicle {
    id: string;
    kind: 'commuter' | 'freight' | 'construction';
    /** World-space position. */
    pos: {
        x: number;
        z: number;
    };
    /** Heading in radians (0 = north / −Z). */
    heading: number;
    /** Speed in m/s. */
    speed: number;
    /** Current lane segment (null when waiting at a junction). */
    segment: LaneSegment | null;
    /** Waypoints to follow along the segment (array of [x,z]). */
    waypoints: [number, number][];
    /** Segment waypoint index. */
    wayIdx: number;
    /** Distance to vehicle ahead (m). */
    gap: number;
    /** Source building / character that spawned this vehicle. */
    origin: string;
    /** Destination building (id). */
    dest: string;
    /** Timestamp of last state transition. */
    spawnedAt: number;
    /** Events associated with this vehicle. */
    events: EventRecord[];
}
/** Per-junction congestion ratio 0…1 (0 = free flow, 1 = fully blocked). */
export interface CongestionMap {
    [junctionKey: string]: number;
}
/**
 * Advance traffic simulation by `dt` real seconds.
 * Vehicles move along their lane segments, apply car-following rules,
 * and handle junction transitions.
 */
export declare function tickTraffic(dt: number): void;
/**
 * Compute congestion level for each junction.
 *
 * Congestion = (vehicles within R junction meters) / (capacity * buffer)
 * where capacity = number of approach lanes and buffer = 1.2x safety factor.
 *
 * Returns a map of junction keys → congestion ratio 0..1.
 */
export declare function getCongestion(): CongestionMap;
/**
 * Get all active vehicles (read-only reference).
 */
export declare function getVehicles(): ReadonlyArray<Vehicle>;
/**
 * Remove a vehicle by ID. Returns true if found.
 */
export declare function removeVehicle(id: string): boolean;
/**
 * Render traffic as simple shapes on the canvas.
 * Used by 2D schematic renderer; 3D renderer uses its own geometry.
 */
export declare function render(canvas: HTMLCanvasElement): void;
/**
 * Get a summary of traffic state for the performance monitor.
 */
export declare function getTrafficSummary(): {
    vehicleCount: number;
    averageSpeed: number;
    congestionCount: number;
    congestionAvg: number;
};
/**
 * Verify that a path stays on the road network.
 * Returns false if any waypoint is too far from a road node.
 */
export declare function validateRoute(path: [number, number][]): boolean;
/**
 * Check if a position is on-road (near a road node).
 */
export declare function onRoad(x: number, z: number): boolean;
//# sourceMappingURL=traffic.d.ts.map