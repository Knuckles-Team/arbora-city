/**
 * @file budgets.ts
 * @description The city's performance and asset-QA budgets, as data
 * (CITY-KIT-R007/R028). The asset-QA tests (R028 assetQa) and the scene
 * measurement tests (R028 perfBudget) read this one table rather than
 * carrying their own copies, so the budgets a locked asset must clear and the
 * budgets the scene must hold are stated once and stay in agreement.
 */
/**
 * The budget table. `asset*` are the per-locked-GLB QA budgets a pinned
 * asset must clear before it enters the lock (R013/R024); the rest are the
 * scene performance budgets checked against the bundled snapshot (R028).
 */
export declare const BUDGETS: {
    readonly assetTriangles: 4000;
    readonly assetMaterials: 16;
    readonly assetTexturePx: 2048;
    readonly trianglesPerBuilding: 4000;
    readonly drawCallsPerDistrict: 150;
    readonly textureMemoryMB: 32;
    readonly fpsIntegrated: 60;
    readonly fpsMobile: 30;
    readonly initialLoadBytes: number;
    readonly chunkBytes: number;
    readonly chunkDrawCalls: 50;
    readonly chunkMemoryMB: 8;
};
export type Budgets = typeof BUDGETS;
/** The measured cost of one streamed chunk (R028, R041). */
export interface ChunkCost {
    /** The serialized payload size: what the chunk costs on the wire. */
    bytes: number;
    /** Instanced draw calls: one per archetype family, plus roads and decor. */
    drawCalls: number;
    /** Instance matrices (64 B each) plus the road ribbon vertices, in MB. */
    memoryMB: number;
}
/** Measure a chunk from its real payload. The instanced layout fixes draw calls per family. */
export declare function chunkCost(chunk: {
    buildings: {
        archetype: {
            family: string;
        };
    }[];
    roads: unknown[];
}): ChunkCost;
/** The chunk gate: the budgets a streamed chunk must hold. Returns the broken budgets, empty when it passes. */
export declare function chunkBreaches(cost: ChunkCost): string[];
//# sourceMappingURL=budgets.d.ts.map