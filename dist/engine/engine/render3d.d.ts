/**
 * render3d.ts — 3D renderer entry point.
 *
 * Composes the scene, buildings, characters, roads, traffic, labels,
 * picking, river, trimSheet, and windowEmissive modules into a single
 * public API that the mountCity() harness calls every frame.
 *
 * Three.js is a *peer* dependency — imported lazily so the engine
 * can load without it. The bundler injects Three.js at build time.
 */
import type { CityWorld, RendererRef } from './types.js';
export interface Render3DOptions {
    quality?: 'low' | 'medium' | 'high';
    reducedMotion?: boolean;
}
export interface Render3D extends RendererRef {
    /** Current Three.js renderer, if available */
    readonly renderer: unknown | null;
    /** Current Three.js scene, if available */
    readonly scene: unknown | null;
    /** Current Three.js camera, if available */
    readonly camera: unknown | null;
    /** Raycaster for picking */
    readonly raycaster: unknown | null;
    /** Pick at screen coordinates (returns hit or null) */
    pickAt(clientX: number, clientY: number): {
        kind: string;
        id: string;
    } | null;
    /** Night factor (computed from world clock) */
    readonly nightFactor: number;
}
/**
 * Create a 3D renderer that wraps the scene module and all
 * render3d sub-modules.
 */
export declare function create(container: HTMLElement, world: CityWorld, opts?: Render3DOptions): Render3D;
export { computeNightFactor } from './render3d/scene.js';
export type { SceneOptions as Render3DSceneOptions, WeatherType, BackendKind } from './render3d/scene.js';
//# sourceMappingURL=render3d.d.ts.map