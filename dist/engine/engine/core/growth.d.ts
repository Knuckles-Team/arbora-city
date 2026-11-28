/**
 * @file growth.ts
 * @description Deterministic seeded growth (CITY-WORLD-R039, constitution
 * R-G3). The city is derived from graph facts: zoning by domain, road
 * attachment by edge, height by weight and degree, districts expanding
 * outward along their edges. The same facts and the same seed give the same
 * city. All randomness is the one seeded generator; the module never calls
 * `Math.random` and never reads the clock.
 */
import { type Archetype } from './mapping';
import { type RoadClass } from './roadClass';
import { type Hall } from './hall';
import type { GraphFacts, GraphNode } from './graphFacts';
/** The declared growth rules (data, not code). */
export declare const GROWTH_RULES: {
    /** Grid pitch in metres between cell centres. */
    readonly cellPitch: 10;
    /** Spacing in cells between district hubs on the district ring. */
    readonly districtSpacing: 8;
    /** Floors = 1 + round(sqrt(degree + weight)), capped. */
    readonly maxFloors: 12;
    /** Chunk edge in cells: the unit of the streamed neighbourhood (R041). */
    readonly chunkCells: 8;
    /** How far, in cells, a node may be pushed from its attach point before growth gives up. */
    readonly maxProbeRadius: 24;
};
export interface Cell {
    x: number;
    z: number;
}
export interface DerivedBuilding {
    id: string;
    cls: string;
    archetype: Archetype;
    district: string;
    cell: Cell;
    floors: number;
    /** The node that placed this one: its attach target (a hub, or an earlier node). */
    attach: string;
}
export interface DerivedRoad {
    id: string;
    from: string;
    to: string;
    cls: RoadClass;
    lanes: number;
    /** True when the road is a local access lane added so the network stays connected. */
    access: boolean;
}
export interface DerivedCity {
    seed: number;
    provenance: 'simulated' | 'live';
    districts: {
        id: string;
        hub: Cell;
        domain: string;
    }[];
    buildings: DerivedBuilding[];
    roads: DerivedRoad[];
    hall: Hall;
    hallCell: Cell;
}
export interface GrowOptions {
    /** Nodes fixed to a cell (pinned edits, R040): never placed elsewhere. */
    reserved?: ReadonlyMap<string, Cell>;
    /** Cells occupied by non-derived elements (decor, pinned roads): growth avoids them. */
    blocked?: ReadonlySet<string>;
}
export declare function cellKey(c: Cell): string;
/** The cell at ring-order index `i` of an outward square spiral from the origin. */
export declare function spiralCell(i: number): Cell;
/** Height in floors by node weight and degree. */
export declare function floorsFor(node: GraphNode, degree: number): number;
/** Derive the city. Pure: the same inputs always give the same output. */
export declare function deriveCity(facts: GraphFacts, seed: number, opts?: GrowOptions): DerivedCity;
/** Chunk key for a cell: the unit of the streamed neighbourhood read (R041). */
export declare function chunkOf(c: Cell): string;
/** Group the derived buildings into streamed chunks. */
export declare function chunksOf(city: DerivedCity): Map<string, DerivedBuilding[]>;
/** True when the road network is connected (every building, hub and the hall reach each other). */
export declare function roadsConnected(city: DerivedCity): boolean;
//# sourceMappingURL=growth.d.ts.map