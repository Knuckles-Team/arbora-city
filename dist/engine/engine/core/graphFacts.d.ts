/**
 * @file graphFacts.ts
 * @description The typed graph facts the city is derived from
 * (CITY-MAPPING-R001). The shapes mirror what the served neighbourhood
 * read returns (R021). The bundled neighbourhood is a labelled simulated
 * fixture with neutral ids: it exists so the derivation is testable and so
 * the city has something honest to show when the served read is absent. It
 * names no user, business, product or connector.
 */
/** One graph node: a fact with a class, a domain and a creation sequence. */
export interface GraphNode {
    id: string;
    /** The ontology class; the mapping registry (R035) turns it into a form. */
    cls: string;
    label: string;
    /** The business domain: the zoning key. */
    domain: string;
    /** The owner node (organization for a connector, connector for an app). */
    parent?: string;
    /** Importance; heavier nodes grow taller. */
    weight: number;
    /** Creation sequence: growth processes nodes in this order (R039). */
    seq: number;
}
/** One graph edge: a relationship the road network is built from. */
export interface GraphEdge {
    id: string;
    from: string;
    to: string;
    /** The relationship kind (see the road-class table, R036). */
    kind: string;
    /** The edge weight or observed traffic. */
    weight: number;
}
/** The stored memory counts per modality (the Hall of Records, R038). */
export interface RecordCount {
    modality: string;
    count: number;
}
export interface GraphFacts {
    /** Always `simulated` for the bundled neighbourhood; `live` when served. */
    provenance: 'simulated' | 'live';
    nodes: GraphNode[];
    edges: GraphEdge[];
    records: RecordCount[];
}
/** The labelled bundled neighbourhood: neutral ids, covers every starting class. */
export declare const BUNDLED_FACTS: GraphFacts;
//# sourceMappingURL=graphFacts.d.ts.map