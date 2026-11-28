/**
 * @file routes.ts
 * @description Route validation over the physical network (CITY-WORLD-R064):
 * car routes over road lanes with live traffic state, plane routes with
 * takeoff/landing fields and clearance envelopes, train routes on rail
 * corridors with station access, and boat routes across navigable water.
 * A route failing any constraint — connectivity, clearance, depth, level
 * — is refused, never patched, and the decision is deterministic under the
 * seed: the same network replays the same accept/refuse decisions.
 */
import { type NetworkManifest } from './network';
export type RouteRefusalReason = 'unreachable' | 'blocked-lane' | 'no-station' | 'shallow-water' | 'no-airfield' | 'clearance-violation';
export interface RouteDecision {
    ok: boolean;
    reason: RouteRefusalReason | null;
    /** The node ids along the validated path, deterministic under the seed. */
    path: string[];
}
/**
 * Car routes over road lanes (level 0), with the live traffic state as
 * blocked lanes (edge ids). A blocked lane that severs the only path is a
 * refusal, never a patched route.
 */
export declare function validateCarRoute(network: NetworkManifest, from: {
    x: number;
    z: number;
}, to: {
    x: number;
    z: number;
}, opts?: {
    blockedLanes?: string[];
}): RouteDecision;
/**
 * Train routes on rail corridors (level 1): the endpoints must be rail
 * stations on dry ground with station access to the rail level.
 */
export declare function validateTrainRoute(network: NetworkManifest, fromStation: string, toStation: string): RouteDecision;
/**
 * Boat routes across navigable water (level 2): every edge on the path
 * must be at least the hull's minimum depth. A shallow reach that severs
 * the only path is a refusal.
 */
export declare function validateBoatRoute(network: NetworkManifest, from: {
    x: number;
    z: number;
}, to: {
    x: number;
    z: number;
}, opts?: {
    minDepthM?: number;
}): RouteDecision;
/** The clearance envelope keeps this many metres above every surface. */
export declare const PLANE_CLEARANCE_M = 15;
/** The takeoff/landing field a plane route endpoint must hold in full. */
export declare const AIRFIELD_FOOTPRINT: {
    readonly w: 60;
    readonly d: 24;
};
/**
 * Plane routes: takeoff and landing fields (dry ground holding the full
 * airfield footprint) and a clearance envelope — the flight path must stay
 * at least PLANE_CLEARANCE_M above every surface it crosses.
 */
export declare function validatePlaneRoute(network: NetworkManifest, from: {
    x: number;
    z: number;
}, to: {
    x: number;
    z: number;
}, opts?: {
    altitudeM?: number;
}): RouteDecision;
//# sourceMappingURL=routes.d.ts.map