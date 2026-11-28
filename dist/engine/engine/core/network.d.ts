import type { RoadGraph } from '../scene3d/roads';
import { type WorldRect } from './worldgen';
/** Network levels: 0 ground, 1 rail, 2 water, 3 walk. */
export declare const NETWORK_LEVELS: {
    readonly ground: 0;
    readonly rail: 1;
    readonly water: 2;
    readonly walk: 3;
};
export type NetworkLevel = (typeof NETWORK_LEVELS)[keyof typeof NETWORK_LEVELS];
export interface NetworkNode {
    id: string;
    x: number;
    z: number;
    level: NetworkLevel;
    /** Terrain elevation in metres at the node (rail follows the terrain; viaducts span water). */
    elevation: number;
}
export interface NetworkEdge {
    id: string;
    kind: 'road' | 'rail' | 'water' | 'walk';
    from: string;
    to: string;
    level: NetworkLevel;
    width: number;
    length: number;
    /** The generator rule that produced this edge (R060). */
    rule: string;
    /** For walk edges: the road edge the sidewalk is cut off from. */
    roadId?: string;
    /** For water edges: the channel depth in metres (R064). */
    depthM?: number;
}
export interface NetworkStation {
    id: string;
    kind: 'rail' | 'port';
    x: number;
    z: number;
    /** Nearest physical-network node, for access. */
    accessNode?: string;
    /** The generator rule that placed this station (R060). */
    rule: string;
}
export interface NetworkManifest {
    seed: number;
    nodes: Record<string, NetworkNode>;
    edges: NetworkEdge[];
    stations: NetworkStation[];
    /** The road graph the manifest was derived from (the physical network). */
    roadGraph: RoadGraph;
}
/** Every dry district tile in the serviced basin is reachable within this radius. */
export declare const ROAD_SERVICE_RADIUS_M = 60;
/**
 * Complete the road network against the district tiles (R060): every dry
 * tile of the serviced basin gets a road node within the service radius.
 * Growth only ever follows dry ground, so a tile walled off by water is
 * left to the rail ring, which spans water on viaducts.
 */
export declare function completeRoadCoverage(graph: RoadGraph, seed: number): RoadGraph;
/**
 * Solve the full network for a seed (R060): the road network (grown and
 * completed against the district tiles), the rail ring with stations, the
 * navigable water routes over the seeded hydrology and the walking paths
 * cut off the physical network.
 */
export declare function generateNetwork(seed?: number): NetworkManifest;
/**
 * The first dry spot in deterministic search order (8 directions, 4 m rings)
 * within maxRadius of a point. Used by the district-completion pass so a
 * station stands on buildable ground even when the tile centre is not.
 */
export declare function findDrySpot(x: number, z: number, seed: number, maxRadius?: number): {
    x: number;
    z: number;
} | null;
/** The distance from a point to the nearest serviced network point (road node or station). */
export declare function networkServiceDistance(network: NetworkManifest, x: number, z: number): number;
/** A point on dry land for placement checks (R060 level-awareness). */
export declare function isDryPlacement(rect: WorldRect, seed: number): boolean;
//# sourceMappingURL=network.d.ts.map