export interface WaterPoint {
    x: number;
    z: number;
}
export interface WaterVessel {
    kind: 'fishing' | 'yacht' | 'kayak';
    route: WaterPoint[];
    leg: number;
    direction: 1 | -1;
    x: number;
    z: number;
    heading: number;
    speed: number;
    maxSpeed: number;
}
/** Clearance is tested over the vessel's full turning envelope, not just its centre. */
export declare function safeWaterPoint(x: number, z: number, seed: number, draft: number): boolean;
/** Build a connected four-neighbour graph from the same water mask used by the terrain. */
export declare function generateWaterGraph(seed: number, draft?: number): Map<string, WaterPoint[]>;
/** Select reproducible journeys within one connected component, never across land. */
export declare function createWaterFleet(seed: number): WaterVessel[];
/** Turn at waypoints, accelerate and brake in real seconds; reverse without teleporting. */
export declare function tickWaterFleet(fleet: WaterVessel[], dt: number): void;
//# sourceMappingURL=waterways.d.ts.map