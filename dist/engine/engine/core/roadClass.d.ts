/**
 * @file roadClass.ts
 * @description Edges become roads (CITY-TRAFFIC-R002). The class comes
 * from the edge kind, the weight and whether the edge crosses a domain
 * boundary; the lane count comes from the weight. The table is declared data.
 */
export type RoadClass = 'freeway' | 'arterial' | 'lane' | 'bridge' | 'highway';
/** Edge weight at or above which a link counts as strong or frequent. */
export declare const STRONG_WEIGHT = 5;
/** The edge kinds that always make a weak local lane, whatever their weight. */
export declare const LOCAL_KINDS: readonly string[];
/** Lanes per weight band: the heavier the traffic, the wider the road. */
export declare const LANE_BANDS: readonly {
    min: number;
    lanes: number;
}[];
export interface RoadEdgeInput {
    kind: string;
    weight: number;
    /** The two endpoint domains. */
    fromDomain: string;
    toDomain: string;
    /** The two endpoint classes (a class change inside a domain is a bridge). */
    fromClass: string;
    toClass: string;
}
/** The lane count for a weight, read from the band table. */
export declare function lanesFor(weight: number): number;
/**
 * Classify one edge. A link across a domain boundary is a highway when it
 * is strong and a bridge otherwise; a very strong local link is a freeway,
 * a strong one an arterial, and everything else a lane.
 */
export declare function roadFor(edge: RoadEdgeInput): {
    cls: RoadClass;
    lanes: number;
};
//# sourceMappingURL=roadClass.d.ts.map