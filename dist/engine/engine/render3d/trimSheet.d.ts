/**
 * Trim / sprite sheet management — texture atlas for road markings,
 * character details, and props.
 *
 * Generates a single texture atlas from named regions, each region
 * containing a specific visual element (road line, character detail, prop).
 * Three.js is a peer dependency; imported lazily.
 */
export interface AtlasRegion {
    /** Unique identifier for this region */
    name: string;
    /** X offset in atlas (pixels) */
    x: number;
    /** Y offset in atlas (pixels) */
    y: number;
    /** Width in pixels */
    width: number;
    /** Height in pixels */
    height: number;
    /** UV coordinates (0-1) */
    u: number;
    v: number;
    uWidth: number;
    uHeight: number;
}
export interface TrimAtlasState {
    /** The source canvas */
    canvas: HTMLCanvasElement;
    /** 2D rendering context */
    ctx: CanvasRenderingContext2D;
    /** Atlas texture (Three.js) */
    texture: unknown;
    /** Known regions keyed by name */
    regions: Map<string, AtlasRegion>;
    /** Current width / height of the atlas */
    width: number;
    height: number;
    /** Current write position (X) */
    nextX: number;
    /** Current write position (Y) */
    nextY: number;
    /** Row height (max height written so far on current row) */
    rowHeight: number;
    /** Whether the system is active */
    active: boolean;
}
/**
 * Build the trim atlas by packing all predefined trim elements into a
 * texture atlas using a simple shelf/pack algorithm.
 */
export declare function createAtlas(): TrimAtlasState;
/**
 * Get the UV region for a named trim element.
 *
 * @param region — the name of the region (e.g. "road-dash")
 * @returns The AtlasRegion, or null if not found
 */
export declare function getTexture(region: string): AtlasRegion | null;
/**
 * Add a custom trim element to the atlas at runtime.
 */
export declare function addTrim(name: string, drawFn: (ctx: CanvasRenderingContext2D) => void, size: {
    w: number;
    h: number;
}): void;
/**
 * Render the atlas (update the Three.js texture if available).
 */
export declare function render(): void;
/**
 * Dispose of all trim atlas resources.
 */
export declare function dispose(): void;
//# sourceMappingURL=trimSheet.d.ts.map