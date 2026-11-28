/**
 * @file cityEntityStore.ts
 * @description Medolla-backed entity store for optimized rendering of
 * thousands of city data points (CITY-WORLD-R047 extension).
 *
 * Uses Medolla's batch operations for rendering:
 * - `eg.graph.GetNodePropertiesBatch` - Batch read of entity properties
 * - `eg.graph.HasNodesBatch` - Batch existence check
 * - `eg.graph.GetNodesByLabel` - Get entities by type (vehicle, character, etc.)
 * - `query.uql` - Unified query for complex city analytics
 *
 * This enables rendering 10,000+ characters, vehicles, and buildings
 * at 60 FPS with Medolla's optimized graph operations.
 */
/** Entity type for batch operations. */
export type EntityType = 'character' | 'vehicle' | 'vessel' | 'building' | 'connector' | 'event';
/** Entity property for batch reads. */
export interface EntityProperty {
    /** Entity ID (unique within city). */
    id: string;
    /** Entity type. */
    kind: EntityType;
    /** Position (x, y, z) in scene units. */
    x?: number;
    y?: number;
    z?: number;
    /** Heading (radians, 0 = +Z). */
    heading?: number;
    /** Activity state. */
    activity?: string;
    /** Role/domain. */
    role?: string;
    /** Building function. */
    buildingFunction?: string;
    /** Vehicle speed. */
    speed?: number;
    /** Direction (lane direction). */
    direction?: number;
    /** Whether visible. */
    visible?: boolean;
    /** Custom properties (extensible). */
    [key: string]: unknown;
}
/** Medolla query parameters for batch reads. */
export interface MedollaQueryParams {
    /** Entity types to filter by (empty = all). */
    kinds?: EntityType[];
    /** District filter (empty = all districts). */
    district?: string;
    /** Position filter (bounding box). */
    bbox?: {
        xMin: number;
        xMax: number;
        zMin: number;
        zMax: number;
    };
    /** Maximum results to return. */
    limit?: number;
    /** Whether to include hidden entities. */
    includeHidden?: boolean;
}
/** Result of a batch read operation. */
export interface BatchReadResult {
    /** Total entities matching the query. */
    totalCount: number;
    /** Entities returned (up to limit). */
    entities: readonly EntityProperty[];
    /** Whether Medolla used batch operations (true = optimized). */
    usedBatchOps: boolean;
    /** Query execution time in ms. */
    queryTimeMs: number;
}
/** Medolla-backed entity store interface. */
export interface CityEntityStore {
    /**
     * Batch read entities with Medolla's optimized operations.
     * This is the primary interface for rendering thousands of data points.
     */
    batchQuery(params: MedollaQueryParams): Promise<BatchReadResult>;
    /**
     * Get entity by ID (falls back to single-node read).
     */
    getEntity(id: string): Promise<EntityProperty | null>;
    /**
     * Batch check entity existence (Medolla HasNodesBatch).
     */
    hasEntities(ids: string[]): Promise<Record<string, boolean>>;
    /**
     * Get entities by type (Medolla GetNodesByLabel).
     */
    getEntitiesByType(kind: EntityType, limit?: number): Promise<readonly EntityProperty[]>;
    /**
     * Get nearby entities (Medolla subgraph query).
     */
    getNearbyEntities(center: {
        x: number;
        z: number;
    }, radius: number, kinds?: EntityType[]): Promise<readonly EntityProperty[]>;
    /**
     * Get entity count by type (Medolla NodeCount).
     */
    countEntitiesByType(kind: EntityType): Promise<number>;
    /**
     * Full city state (all entities).
     */
    fullState(): Promise<readonly EntityProperty[]>;
}
/**
 * Create a Medolla-backed entity store for optimized city rendering.
 *
 * The store uses Medolla's batch operations under the hood:
 * - `GetNodePropertiesBatch` for bulk reads (thousands of entities)
 * - `HasNodesBatch` for existence checks
 * - `GetNodesByLabel` for type-based queries
 * - `query.uql` for complex analytics
 */
export declare function createCityEntityStore(): CityEntityStore;
//# sourceMappingURL=cityEntityStore.d.ts.map