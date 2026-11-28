/**
 * @file roads.ts
 * @description The road network the operator can shape
 * (OVERSTORY-DESIGN-R012.6 / CITY-WORLD-R032): roads are a generated
 * graph with curved segments and typed intersections (each with crosswalks),
 * derived from the layout; an edit (draw or remove a segment, move or rotate
 * a building) is validated — the graph stays connected and nothing overlaps —
 * before it is stored as a layout override. The pure graph, crosswalk
 * derivation and edit validation live here so the bar is testable without a
 * renderer; the city's scene module builds the geometry from this graph.
 */
/** One centreline sample shared by the road mesh and the traffic layer. */
export interface RoadPathSample {
    x: number;
    z: number;
    tangentX: number;
    tangentZ: number;
}
/**
 * Deterministically sample the exact quadratic road centreline.  Traffic
 * calls this same seam, so it can never drive a straight invisible lane
 * while its visible asphalt bends beneath it.
 */
export declare function sampleRoadCurve(x1: number, z1: number, x2: number, z2: number, curve: number, id: string, maxSpacing?: number, inset?: number): RoadPathSample[];
/** One node of the road graph. */
export interface RoadNode {
    id: string;
    x: number;
    z: number;
    kind: 'intersection' | 'endpoint';
}
/** One road segment between two nodes; `curve` bows the segment out of the straight line. */
export interface RoadSegment {
    id: string;
    from: string;
    to: string;
    /** Lateral bow in metres (0 = straight); the segment renders curved. */
    curve: number;
    width: number;
}
export interface RoadGraph {
    nodes: Record<string, RoadNode>;
    segments: Record<string, RoadSegment>;
}
/**
 * Derive the road graph from the layout's road grid (R012.6): every
 * x/z road crossing is a typed intersection, the runs between them are
 * segments with a gentle curve so the network reads authored, not gridded.
 * The derived layout is the default the operator edits override.
 */
export declare function deriveRoadGraph(xRoads: number[], zRoads: number[], opts?: {
    segmentWidth?: number;
    curve?: number;
}): RoadGraph;
/**
 * The crosswalks for one intersection (R012.6: every intersection has
 * crosswalks): one band per arm, placed just off the node along each
 * connected segment, oriented across the road.
 */
export declare function crosswalksFor(graph: RoadGraph, nodeId: string): {
    x: number;
    z: number;
    rotation: number;
}[];
/** True when every node can reach every other node over the segments. */
export declare function graphConnected(graph: RoadGraph): boolean;
/** A proposed network edit (R012.6 / R032). */
export interface RoadEdit {
    kind: 'add-segment' | 'remove-segment';
    segment?: RoadSegment;
}
export interface EditVerdict {
    ok: boolean;
    /** Why the edit was refused, when it was. */
    reason?: 'disconnects-graph' | 'overlaps-existing-segment' | 'unknown-node';
}
/**
 * Validate a network edit before it is stored (R012.6): the graph must stay
 * connected, the edit must not overlap an existing segment, and both ends
 * must be known nodes. A refused edit is never applied; the caller surfaces
 * the refusal to the operator.
 */
export declare function validateRoadEdit(graph: RoadGraph, edit: RoadEdit): EditVerdict;
/**
 * The re-route after an accepted edit (R012.6): BFS shortest path between
 * two points snapped to the graph. Returns the node ids along the route, or
 * null when the points are disconnected (the caller keeps the last route).
 */
/** The nearest node of the live graph to a ground point (R032 re-route). */
export declare function snapToNode(graph: RoadGraph, x: number, z: number): RoadNode | null;
/** Route along the same sampled centrelines used to render each road. */
export declare function pathOn(graph: RoadGraph, fromX: number, fromZ: number, toX: number, toZ: number): number[][] | null;
export declare function route(graph: RoadGraph, fromNodeId: string, toNodeId: string): string[] | null;
//# sourceMappingURL=roads.d.ts.map