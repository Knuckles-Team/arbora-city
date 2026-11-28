/**
 * @file picking.ts
 * @description Selection and camera focus for the 3D city (part of the
 * render3d/ split, T025): pointer picking maps a click to one character or
 * one building through the scene-graph marks (R011); the focus and overview
 * easings move the orbit controls; the selection ring tracks the selected
 * entity every frame.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { world as SimWorld } from '../sim';
import type { SelectionHit } from '../types';
export type World = typeof SimWorld;
export interface PickingApi {
    /** Ease the view toward one ground point (x, z). */
    focus(x: number, z: number): void;
    /** Ease the view back to the city overview. */
    overview(): void;
    /** Reflect the current selection (ring). */
    setSelected(hit: SelectionHit | null): void;
    /** Ease the focus animation one frame. */
    tick(dtReal: number): void;
    /** Track the selection ring one frame. */
    update(timeAcc: number): void;
    /** Detach the pointer listeners and remove the selection ring. */
    dispose(): void;
}
export declare function createPicking(scene: THREE.Scene, camera: THREE.PerspectiveCamera, dom: HTMLCanvasElement, world: World, controls: OrbitControls, onSelect: (hit: SelectionHit | null) => void): PickingApi;
//# sourceMappingURL=picking.d.ts.map