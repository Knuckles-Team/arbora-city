/**
 * Label rendering layer — nameplates for buildings and characters,
 * encoding legend always visible, status glyphs + words.
 * Uses type-only imports so Three.js stays a peer dependency.
 */
export interface LabelDef {
    /** World position (x, z) for the label */
    position: {
        x: number;
        z: number;
        y?: number;
    };
    /** Label text */
    text: string;
    /** Label type: building, character, legend */
    type: 'building' | 'character' | 'legend' | 'status';
    /** Color for the label background */
    color?: number;
    /** Whether this label should always be visible (legend) */
    alwaysVisible?: boolean;
    /** Status glyph for character state (used with characters) */
    glyph?: string;
    /** Building category (core/connector) */
    category?: 'core' | 'connector';
    /** Character kind (ai/human) */
    kind?: 'ai' | 'human';
}
export interface LabelLayerHandle {
    /** Refresh all label positions and content */
    updateLabels(): void;
    /** Render all labels */
    render(): void;
    /** Dispose resources */
    dispose(): void;
}
/**
 * Initialise the label layer.
 */
export declare function init(): LabelLayerHandle;
//# sourceMappingURL=labelLayer.d.ts.map