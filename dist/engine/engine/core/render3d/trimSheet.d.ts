/**
 * @file trimSheet.ts
 * @description The shared trim sheet and the city's authored textures
 * (CITY-WORLD-R031 / OVERSTORY-DESIGN-R012.2, R012.10): the 1024×1024
 * sheet the kit geometry samples (disjoint bands per `TRIM_SHEET`), the two
 * emissive sheets that carry the R025 window and error channels, and the
 * small authored maps (park, water, wood, metal) the static surfaces use.
 * Every colour comes from the style guide's palette
 * (`src/engine/scene3d/palette.ts`) or from the one encoding table — the
 * material audit (R012.2) enforces that no non-marker surface in the scene
 * is flat-colour. Drawing is deterministic (seeded from the kit's PRNG), so
 * the sheet is byte-identical on every boot (R014).
 */
import * as THREE from 'three';
/**
 * The shared trim sheet (R012.2/R012.10): the building band (one column per
 * building: wall row, window row, roof row), the prop band (one row per
 * kind) and the road band (asphalt with the centre line, tileable along the
 * run). Drawn from the style guide's palette; the generators' UVs are pinned
 * to exactly these bands, and the asset lock verifies the layout.
 */
export declare function trimSheetTexture(): THREE.CanvasTexture;
/**
 * The emissive sheet for the 'lit-windows' channel (R025): black everywhere
 * except the building window rows, painted in the table's lit colour. Every
 * building material shares it; the per-building emissive intensity is the
 * in-flight call count — one channel, one fact.
 */
export declare function litWindowSheet(): THREE.CanvasTexture;
/**
 * The emissive sheet for the 'error-flash' channel (R025): black everywhere
 * except the building roof rows, painted in the table's red. The per-
 * building roof material shares it; its emissive intensity is the fresh-
 * error factor.
 */
export declare function roofFlashSheet(): THREE.CanvasTexture;
/** The zebra texture one crosswalk stripe uses (the road band's stripes). */
export declare function zebraTexture(): THREE.CanvasTexture;
/** Warm concrete with joints and a darker curb edge for the public realm. */
export declare function sidewalkTexture(): THREE.CanvasTexture;
/** The ground park map: the palette's green with a seeded subtle mottle. */
export declare function parkTexture(): THREE.CanvasTexture;
/**
 * A macro terrain map for the regional world: grass, soil and scrub bands
 * avoid the monochrome grey field while remaining deterministic and cheap.
 */
export declare function terrainTexture(): THREE.CanvasTexture;
/** The water map: the palette's slate blue with a seeded wave line. */
export declare function waterTexture(): THREE.CanvasTexture;
/** The deck map: the palette's taupe in planks (pier, hulls, benches). */
export declare function woodTexture(): THREE.CanvasTexture;
/** The hull/metal map: the palette's slate with a faint panel line. */
export declare function metalTexture(): THREE.CanvasTexture;
/**
 * Remap every UV of a geometry into one rectangle of the sheet (for the
 * bespoke landmark meshes and the static surfaces): the box faces' 0–1 UVs
 * all sample the same small region, so the surface reads one authored patch
 * — a base-colour map, never a flat colour (R012.2).
 */
export declare function remapUVs(geometry: THREE.BufferGeometry, u0: number, v0: number, u1: number, v1: number): void;
/**
 * Rewrite a road run plane's UVs onto the sheet's road band: the sheet's u
 * is always across the road width (the centre line sits at the run's
 * middle), and the sheet's v runs along the run, tiled every 10 m so the
 * dashes repeat at a street scale. `uIsLength` says which of the plane's
 * axes is the run.
 */
export declare function roadRunUVs(geometry: THREE.PlaneGeometry, lengthM: number, uIsLength: boolean): void;
/** The day sky dome gradient (the palette's day sky to the field horizon). */
export declare function skyDayTexture(): THREE.CanvasTexture;
/** The night sky dome gradient (the palette's night sky to the field floor). */
export declare function skyNightTexture(): THREE.CanvasTexture;
//# sourceMappingURL=trimSheet.d.ts.map