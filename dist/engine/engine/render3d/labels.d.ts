/**
 * Label rendering — nameplates, encoding legend, status glyphs + words.
 *
 * Labels are rendered as canvas textures mapped onto sprite billboards that
 * always face the camera.  Three.js is a peer dependency imported lazily.
 *
 * This module generates the 2D canvas textures and provides the positioning
 * logic.  The actual Three.js sprite creation happens in the buildings module
 * which calls `createLabelTexture`.
 */
import type { Character, Building, CharacterState } from "../types.js";
export interface LabelParams {
    /** Primary text (building/character name) */
    text: string;
    /** Secondary line (status, role, etc.) */
    subtext?: string;
    /** Background padding in pixels */
    padding?: number;
    /** Border radius in pixels */
    borderRadius?: number;
    /** Whether to draw a status indicator dot */
    showDot?: boolean;
    /** Dot color (hex) */
    dotColor?: string;
    /** Maximum label width before truncation */
    maxWidth?: number;
    /** Whether this is a building label (affects styling) */
    isBuilding?: boolean;
    /** Economic tier for color coding */
    tier?: "high" | "medium" | "low";
}
export interface LabelTexture {
    /** The canvas element (can be used as a texture source) */
    canvas: HTMLCanvasElement;
    /** Width in CSS pixels */
    width: number;
    /** Height in CSS pixels */
    height: number;
}
/**
 * Generate a nameplate texture for a building.
 * Shows the building name, optionally a LIVE badge, and a status dot.
 */
export declare function buildNameplate(params: LabelParams): LabelTexture;
/**
 * Generate a compact status label for a character.
 * Shows a colored dot + status word.
 */
export declare function buildCharacterStatus(character: Character): LabelTexture;
/**
 * Get the visual glyph for a state — just the dot color and label word.
 */
export declare function stateGlyph(state: CharacterState): {
    color: string;
    word: string;
};
export interface EncodingEntry {
    symbol: string;
    label: string;
    description: string;
}
/**
 * Generate the encoding legend texture shown in the HUD corner.
 */
export declare function buildEncodingLegend(): LabelTexture;
/**
 * Build a label for the inspector panel when a building or character is
 * selected.  Shows name, role/status, and additional metadata.
 */
export declare function buildInspectorLabel(building?: Building, character?: Character): {
    title: string;
    body: string;
    color: string;
} | null;
//# sourceMappingURL=labels.d.ts.map