/**
 * @file generators/props.ts
 * @description The street-furniture generator (OVERSTORY-DESIGN-R012.10):
 * seeded, parametric low-poly props — trees, streetlamps, benches, signs
 * and bins — the street edges carry at a declared density per block
 * (R012.3). Each prop is clean geometry onto the shared atlas, deterministic
 * for its seed, and within its triangle budget. Instanced rendering is the
 * default for the repeated pieces on the city side.
 */
import * as THREE from 'three';
/** The street-furniture kinds the kit produces (R012.3). */
export type PropKind = 'tree' | 'streetlamp' | 'bench' | 'sign' | 'bin';
export interface PropParams {
    seed: number;
    kind: PropKind;
    /** The overall scale in metres (1 = the kit's nominal size). */
    scale?: number;
}
export interface PropAsset {
    geometry: THREE.BufferGeometry;
    triangles: number;
    hash: number;
}
/** The triangle budget a street-furniture prop must stay within (R012.8/asset QA). */
export declare const PROP_TRIANGLE_BUDGET = 200;
/**
 * Generate one street-furniture prop (R012.10): a merged, clean low-poly
 * mesh from the kit's primitives, seeded per instance so repeated pieces
 * vary (canopy width, lamp head tilt) without ever leaving the budget.
 */
export declare function propAsset(params: PropParams): PropAsset;
//# sourceMappingURL=props.d.ts.map