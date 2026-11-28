/**
 * @file labelLayer.ts
 * @description The city's screen-space label layer (OVERSTORY-DESIGN-R012.7 /
 * CITY-WORLD-R031): labels are a 2D canvas overlay driven by the shared
 * label resolver — no two visible labels overlap, text never drops below the
 * 12 px floor, and the visible set changes with the semantic-zoom band
 * (city → district signage, district → building names, building →
 * characters and tools). Candidates are projected from the world state by
 * {@link collectLabelCandidates}; the layer projects nothing itself.
 */
import * as THREE from 'three';
import { type LabelCandidate, type Viewport, type ZoomBand } from '../../scene3d/labels';
import type { world as SimWorld } from '../sim';
export type World = typeof SimWorld;
/** One city label: a resolved screen-space candidate plus its plate styling. */
export interface CityLabel extends LabelCandidate {
    /** The plate text (drawn by the layer). */
    text: string;
    /** The plate border / state-dot colour (hex), when the candidate carries one. */
    colorHex?: number;
}
/** The plate height in CSS px (font floor 12 px + padding). */
export declare const LABEL_PLATE_H = 26;
/**
 * Collect every label candidate from the world state, projected into screen
 * space by the camera (R012.7): district signs, core landmark names,
 * building names, construction state, character names and tool chips. A
 * candidate behind the camera is dropped.
 */
export declare function collectLabelCandidates(world: World, camera: THREE.Camera, viewport: Viewport, band?: ZoomBand): CityLabel[];
export interface LabelLayerApi {
    /** Resolve and draw the visible labels for one zoom band. */
    update(candidates: CityLabel[], viewport: Viewport, band: ZoomBand): void;
    /** Fit the overlay to a new container size (CSS pixels). */
    setSize(width: number, height: number): void;
    /** Remove the overlay from the container. */
    dispose(): void;
}
/**
 * Create the screen-space label overlay: an absolutely positioned,
 * pointer-transparent canvas inside the container. The layer resolves the
 * visible set through the shared collision resolver (R012.7) and draws the
 * plates at a fixed font at or above the 12 px floor.
 */
export declare function createLabelLayer(container: HTMLElement): LabelLayerApi;
/** The minimum font the layer draws with (R012.7's floor, asserted in tests). */
export declare const LABEL_FONT_PX = 14;
//# sourceMappingURL=labelLayer.d.ts.map