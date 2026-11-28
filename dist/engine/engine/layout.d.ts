export declare const X_ROADS: number[];
export declare const Z_ROADS: number[];
export declare const ROAD_W = 2.6;
export declare const WATER_Z = 24;
export declare const GROUND_SIZE = 140;
export declare const BUILDING_POS: {
    [id: string]: {
        x: number;
        z: number;
        w: number;
        d: number;
    };
};
export declare const PLOTS: {
    x: number;
    z: number;
}[];
export declare const PLOT_W = 7;
export declare const HOUSES: {
    x: number;
    z: number;
}[];
export declare const PARKS: {
    x: number;
    z: number;
    trees: number;
}[];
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
export declare function buildingDoor(id: string): {
    x: number;
    z: number;
} | null;
export declare function plotDoor(plot: {
    x: number;
    z: number;
}): {
    x: number;
    z: number;
};
export declare function nearestNode(x: number, z: number): {
    xi: number;
    zi: number;
    x: number;
    z: number;
} | null;
export declare function findPath(fromX: number, fromZ: number, toX: number, toZ: number): [number, number][];
export declare function inWater(x: number, z: number): boolean;
export declare function terrainHeight(x: number, z: number): number;
export declare function isDryFootprint(x: number, z: number, w: number, d: number): boolean;
export type RoadClass = 'freeway' | 'tollway' | 'one_way' | 'two_lane' | 'dirt' | 'country';
export declare function roadClassFor(x: number): RoadClass;
export declare function roadClassForZ(z: number): RoadClass;
export type JunctionControl = 'stop_sign' | 'yield_sign' | 'uncontrolled' | 'overpass';
export declare function junctionControl(xArm: RoadClass, zArm: RoadClass): JunctionControl;
export type ZoneType = 'core' | 'commercial' | 'residential' | 'industrial' | 'park' | 'water';
export declare function zoneFor(x: number, z: number): ZoneType;
export type EconomicTier = 'high' | 'medium' | 'low';
export declare function economicTierFor(zone: ZoneType): EconomicTier;
export interface ServiceCoverage {
    type: string;
    radius: number;
    capacity: number;
    currentLoad: number;
}
export declare function computeServiceCoverage(buildings: {
    id: string;
    x: number;
    z: number;
    category: string;
}[], radius?: number): ServiceCoverage[];
export declare function coverageForPoint(x: number, z: number, coverages: ServiceCoverage[]): number;
//# sourceMappingURL=layout.d.ts.map