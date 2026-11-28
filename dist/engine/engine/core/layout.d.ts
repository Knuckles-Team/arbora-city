export declare const X_ROADS: number[];
export declare const Z_ROADS: number[];
export declare const ROAD_W = 2.6;
export declare const WATER_Z = 74;
/** Regional world extent; the serviced city occupies the central basin. */
export declare const GROUND_SIZE = 900;
export interface Vec2 {
    x: number;
    z: number;
}
export declare function buildingDoor(id: string): Vec2 | null;
export declare function plotDoor(plot: Vec2 & {
    access?: {
        roadX: number;
        roadZ: number;
    };
}): Vec2;
export declare const BUILDING_POS: Record<string, Vec2 & {
    w: number;
    d: number;
}>;
export declare const PLOTS: Vec2[];
export declare const PLOT_W = 7;
/**
 * District plot ordering (R002 amendment). Plots are reserved in business-
 * domain order — the domains declared in `CONNECTOR_DISTRICT` (ecosystem.ts)
 * — so each domain is a contiguous block of the district, never a
 * catalog-order scatter: the sim's `initSim` places connectors through
 * `connectorsByDomain`, which orders by these bands. The core landmarks
 * (BUILDING_POS above) sit at the map's centre, east of the district.
 */
export declare const DISTRICT_DOMAINS: readonly string[];
export declare const HOUSES: Vec2[];
export interface Park {
    x: number;
    z: number;
    trees: number;
}
export declare const PARKS: Park[];
export declare const PIER: {
    x: number;
    z0: number;
    z1: number;
    w: number;
};
export declare const SHIPS: {
    x: number;
    z: number;
}[];
export declare function nearestNode(x: number, z: number): {
    xi: number;
    zi: number;
    x: number;
    z: number;
} | null;
export declare function findPath(fromX: number, fromZ: number, toX: number, toZ: number): number[][];
export declare function inWater(x: number, z: number): boolean;
//# sourceMappingURL=layout.d.ts.map