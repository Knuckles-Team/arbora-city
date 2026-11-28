/**
 * @file encoding.ts
 * @description The one visual-encoding table for the city (CITY-WORLD-R025).
 * Each visual property maps to exactly one fact, declared once here; the
 * scene modules (render3d/buildings.ts, render3d/characters.ts, render2d.ts)
 * read this table instead of carrying private copies, and the HUD legend is
 * derived from it so the two can never drift apart.
 */
/** One row: a visual channel and the single fact it encodes. */
export interface EncodingRow {
    /** Stable id the scene modules and tests address the row by. */
    id: string;
    /** The visual channel — what the viewer sees. */
    visual: string;
    /** The single fact the channel encodes (one visual = one fact). */
    fact: string;
    /** The colour the channel uses, when the encoding is colour-coded. */
    colorHex?: number;
}
/**
 * The v1 encoding table. Every entry is one-to-one: a channel encodes one
 * fact and nothing else, so the city's geography and motion carry meaning
 * and stay consistent across the 3D scene, the 2D schematic and the tests.
 */
export declare const ENCODING: readonly EncodingRow[];
/**
 * The state → colour mapping, declared once here (R025): the "state colour"
 * channel of the single source. The 3D scene, the 2D schematic and the HUD
 * all read it — none of them carries a private copy, so a state can never
 * mean two different colours in two views. Simulated operators ('npc')
 * always read gold, whatever their state.
 */
export declare const STATE_FALLBACK_COLOR = "#8a94a8";
export declare const NPC_COLOR = "#ffd166";
export declare const STATE_COLORS: Record<string, string>;
/** The one state → colour lookup (R025): `npc` characters read gold. */
export declare function stateColor(state: string, kind?: string): string;
/** Address one encoding row by its stable id. */
export declare function encodingById(id: string): EncodingRow | undefined;
/** The colour a colour-coded encoding uses (falling back to a neutral grey). */
export declare function encodingColor(id: string): number;
/** The legend the HUD renders — one line per table row, derived from it. */
export declare function legendLines(): string[];
/** The legend as a single string (for a <pre> or tooltip). */
export declare function legendText(): string;
//# sourceMappingURL=encoding.d.ts.map