/**
 * @file palette.ts
 * @description The machine-readable half of the art direction
 * (OVERSTORY-DESIGN-R012.8): the scene colour palette, where every colour
 * derives from a browser design token in `src/index.css` (a direct copy or
 * a declared derivative), the per-archetype vocabulary that pins the
 * building generator code, the shared trim-sheet layout, the per-family
 * material sets and the asset budgets. `docs/art-direction.md` documents
 * these; the asset lock checks them
 * (`assets.test.ts::style_guide_conformance`), so the style guide can
 * never drift from the tokens or from the generators.
 */
import type { DistrictArchetype, PropKind } from './generators';
/** One scene colour and its provenance (the design tokens are the source of truth). */
export interface SceneColor {
    /** The authored hex value (lowercase). */
    hex: string;
    /** The design token (a CSS custom property in src/index.css) this colour derives from. */
    token: string;
    /** `'direct'` copies the token; anything else is the declared derivative note. */
    derivation: string;
}
/**
 * The scene palette (R012.8). Every entry names the token it derives from;
 * a `direct` entry must equal the token value (the asset test reads
 * `src/index.css` and verifies). Nothing in the scene may carry a colour
 * that is not in this table.
 */
export declare const SCENE_COLORS: Record<string, SceneColor>;
/** The district archetypes and their documented vocabulary (R012.8). */
export declare const ARCHETYPE_GUIDE: Record<DistrictArchetype, {
    floorH: number;
    parapet: boolean;
    windowBand: number;
    wall: string;
    roof: string;
    signage: string;
}>;
/** The street-furniture kit the guide documents (R012.3/R012.10). */
export declare const PROP_KINDS: PropKind[];
/** The shared trim sheet the whole city renders from (R012.2/R012.10). */
export declare const TRIM_SHEET: {
    id: string;
    /** The authored sheet size in pixels (RGBA8). */
    sizePx: number;
    /** The disjoint UV bands the generators map onto (v ranges, 0–1). */
    bands: {
        'prop-band': [number, number];
        'building-band': [number, number];
        'road-band': [number, number];
    };
};
/** The asset budgets the style guide declares per generator family (R012.10 QA). */
export declare const ASSET_BUDGETS: Record<'building' | 'road-tile' | 'prop', {
    triangles: number;
}>;
/** The whole-scene texture budget in bytes (R028: RGBA8, deduped per texture). */
export declare const TEXTURE_BUDGET_BYTES: number;
/**
 * The material budget (R012.2/R012.8): one authored material per family —
 * the city families share the single trim-sheet PBR material, and the
 * characters carry the shared rig's kit material (role variants through
 * the role palette).
 */
export declare const FAMILY_MATERIALS: Record<'building' | 'road-tile' | 'prop' | 'character', string>;
/**
 * The license allowlist (R012.8): generated and third-party assets are
 * admitted only under permissive licenses — the asset lock checks every
 * entry against this list.
 */
export declare const LICENSE_ALLOWLIST: readonly ['MIT', 'Apache-2.0', 'CC0-1.0', 'CC-BY-4.0', 'Unlicense'];
//# sourceMappingURL=palette.d.ts.map