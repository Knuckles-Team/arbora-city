export interface TerrainParams {
    seed: number;
    /** Grid cells per side. */
    size: number;
    /** Noise octaves. */
    octaves: number;
    /** Amplitude falloff per octave. */
    persistence: number;
    /** Base feature size in cells. */
    scale: number;
    /** Heights at or below this are water. */
    seaLevel: number;
    /** Thermal erosion passes. */
    erosion: number;
    /** Largest height difference a cell keeps against a neighbour. */
    talus: number;
}
export declare const DEFAULT_TERRAIN: TerrainParams;
export interface Heightmap {
    size: number;
    heights: Float32Array;
}
/** Build the heightmap in [0, 1]. Pure and deterministic. */
export declare function generateTerrain(p?: TerrainParams): Heightmap;
/** The steepest height difference between neighbouring cells. */
export declare function maxSlope(m: Heightmap): number;
/** The fraction of cells at or below sea level. */
export declare function waterFraction(m: Heightmap, seaLevel: number): number;
//# sourceMappingURL=terrain.d.ts.map