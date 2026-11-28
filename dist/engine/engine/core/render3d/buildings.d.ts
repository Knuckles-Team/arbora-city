/**
 * @file buildings.ts
 * @description Building and construction visuals for the 3D city (part of
 * the render3d/ split, T025), rebuilt on the shared scene pipeline
 * (CITY-WORLD-R031): connector buildings are kit-built from the
 * building generator (per-district archetype, per-storey window bands),
 * split into a wall geometry and a roof geometry so the two R025 emissive
 * channels — lit windows and error flash — ride their own cloned materials
 * over the one shared trim sheet; core landmarks keep their bespoke
 * silhouettes with trim-sheet PBR; undressed plots get dressed blocks
 * (parks, plazas, lots); construction sites run the R012.5 sequence with
 * the scaffold gated by phase. Colours that encode a fact come from the
 * one encoding table (R025).
 * R101: demand markers draw ghost low-opacity buildings on empty lots.
 * R102: building economic health modulates wall colour/roughness (R102).
 */
import * as THREE from 'three';
import { type NightWindowReport } from './windowEmissive';
import type { world as SimWorld } from '../sim';
export type World = typeof SimWorld;
/** The wall multiplier for an economic health in [0, 1]: a healthy building keeps its colour, a failing one darkens. */
export declare function healthTint(health: number): number;
/** The dressing an undressed plot carries (R031: the empty grid becomes dressed blocks). */
export type PlotDressing = 'park' | 'plaza' | 'lot';
/**
 * The dressing an undressed plot gets (R031). A pure function of the plot
 * coordinates — seeded, so the dressed layout is identical on every boot
 * (R014) and the fidelity test can re-derive it from the layout alone.
 */
export declare function dressingForPlot(x: number, z: number): PlotDressing;
export interface BuildingsApi {
    /** Create visuals for buildings that appeared since the last sync. */
    syncBuildings(): void;
    /** One frame of building, plot and construction updates. */
    update(dtReal: number, timeAcc: number): void;
    /** The live night-window resolution over every kit building (R066). */
    nightWindows(clockS: number): NightWindowReport;
    /** Detach from the scene and release this layer's GPU resources. */
    dispose(): void;
}
export declare function createBuildings(scene: THREE.Scene, world: World, markerRoot: THREE.Object3D | null, groundHeight?: (x: number, z: number) => number): BuildingsApi;
//# sourceMappingURL=buildings.d.ts.map