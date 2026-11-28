/**
 * @file labels.ts
 * @description Screen-space labels for 3D scenes (OVERSTORY-DESIGN-R012.7 /
 * CITY-WORLD-R015 amendment): labels sit in screen space with collision
 * avoidance — no two visible labels overlap and the lower-priority label
 * hides first; text is at least 12 CSS px with a contrast plate; and the
 * label set changes with zoom level (the semantic-zoom ladder: city →
 * district → building). The pure resolution and banding live here so the
 * bar is testable without a renderer; the city's label layer projects its
 * entities into screen space and drives this module per frame.
 */
/** The minimum label font size in CSS px (R012.7). */
export declare const MIN_LABEL_FONT_PX = 12;
/** One label candidate projected into screen space by the consumer. */
export interface LabelCandidate {
    /** Stable entity id. */
    id: string;
    /** The label kind (drives the semantic-zoom sets the consumer filters on). */
    kind: string;
    /** Screen-space top-left, CSS px. */
    x: number;
    y: number;
    /** The plate size, CSS px (width × height at MIN_LABEL_FONT_PX or above). */
    width: number;
    height: number;
    /** Higher priority wins a collision: lower-priority labels hide first. */
    priority: number;
}
export interface LabelResolution {
    /** The labels that stay visible, in draw order (top priority first). */
    visible: LabelCandidate[];
    /** The ids hidden by collision or viewport bounds, with the reason. */
    hidden: {
        id: string;
        reason: 'collision' | 'off-screen';
    }[];
}
export interface Viewport {
    width: number;
    height: number;
}
/**
 * Resolve the visible label set (R012.7): candidates are considered in
 * priority order (ties by id, so the result is deterministic); a candidate
 * is hidden if it overlaps an already-visible label or leaves the viewport.
 * The result is a set of rectangles that never intersect.
 */
export declare function resolveLabelSet(candidates: LabelCandidate[], viewport: Viewport): LabelResolution;
/**
 * The semantic-zoom ladder (CITY-WORLD-R015 amendment): the camera
 * distance bands a 3D scene moves between. The 2D schematic is the city
 * level's accessible twin — it is what the ladder reaches when the scene
 * cannot run at all (context loss, R015).
 */
export type ZoomBand = 'city' | 'district' | 'building';
/** The camera-distance bands (metres) for the city's semantic zoom (T044). */
export declare const ZOOM_BANDS: Record<ZoomBand, {
    min: number;
    max: number;
}>;
/** The zoom band for a camera distance (metres) from the focus target. */
export declare function zoomBandFor(distance: number): ZoomBand;
/** The label kinds shown at each zoom band (R012.7: sets change with zoom). */
export declare const LABEL_SETS: Record<ZoomBand, readonly string[]>;
/** The maximum camera-move duration for the damped transitions (R012.7). */
export declare const CAMERA_MOVE_MAX_S = 0.8;
/**
 * The eased camera move for the damped, never-cut transitions (R012.7 /
 * T044): position is an ease-in-out interpolation that finishes in at most
 * `CAMERA_MOVE_MAX_S`, so a band change or a follow-mode recenter is a
 * smooth move, never a cut.
 */
export declare function cameraMoveProgress(elapsedS: number, durationS: number): number;
//# sourceMappingURL=labels.d.ts.map