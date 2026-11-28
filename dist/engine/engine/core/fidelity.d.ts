/**
 * @file fidelity.ts
 * @description The city's fidelity test seam (OVERSTORY-DESIGN-R012.9,
 * CITY-WORLD-R031): a small, documented handle the golden-viewpoint
 * harness drives through the same seams the UI uses. It places the camera
 * at the declared golden viewpoints, freezes the ambient scene time so a
 * frame is identical on every run, seeks the recorded history through the
 * real scrub action (R029) for the night view, runs the R012.2 / R012.3 /
 * R012.7 audits over the live scene graph, and measures real frame time —
 * constants asserted in a test do not count. The handle installs only in
 * development builds and exposes `window.__cityFidelity`; the production
 * bundle carries none of it.
 */
import { type DensityAuditResult, type MaterialAuditResult } from '../scene3d/audit';
import { type ProvenanceRecord, type SceneAuditIssue } from './provenance';
import type { FrameBudgetView } from './frameBudget';
import type { NightWindowReport } from './render3d/windowEmissive';
import type { world as simWorld } from './sim';
import type { CityActions, CityFidelityCore, CityRenderDiagnostics } from './types';
/**
 * The declared golden viewpoints (R012.9): position + orbit target, in
 * scene units. `overview` is the renderer's own overview pose (the one
 * `actions.overview()` eases to); `district` frames the connector district;
 * `street` looks down the main grid. `close-up` and `night` are placed from
 * the live world state at capture time.
 *
 * R041.1 approved overview captures for the production-world visual slice:
 * `waterway` frames the river/waterfront, `skyline` shows the horizon,
 * `dense-core` shows the built-up centre with landmarks.
 */
export declare const GOLDEN_VIEWS: {
    readonly overview: {
        readonly cam: readonly [62, 55, 112];
        readonly target: readonly [-8, 2, 10];
    };
    readonly district: {
        readonly cam: readonly [-90, 42, 78];
        readonly target: readonly [-50, 2, 5];
    };
    readonly street: {
        readonly cam: readonly [-20, 5.5, 38];
        readonly target: readonly [-20, 1.2, 4];
    };
    readonly waterway: {
        readonly cam: readonly [40, 30, -55];
        readonly target: readonly [-10, 1.5, -40];
    };
    readonly skyline: {
        readonly cam: readonly [0, 80, 120];
        readonly target: readonly [-8, 0, 10];
    };
    readonly 'dense-core': {
        readonly cam: readonly [-40, 35, 40];
        readonly target: readonly [-15, 2, 5];
    };
};
export type GoldenView = keyof typeof GOLDEN_VIEWS | 'close-up' | 'night';
/**
 * The declared street-edge density (R012.3): at least one street-edge
 * furniture item — a streetlamp, a dressed prop, a park tree or a door mat —
 * on every block's street edges. The scene's streetlamp rule (every other
 * interior intersection) alone covers the street grid; this is the bar the
 * audit enforces over the dressed layout.
 */
export declare const MIN_EDGE_FURNITURE_PER_BLOCK = 1;
export interface CityFidelityState {
    mode: 'LIVE' | 'SIMULATED';
    view: '3d' | '2d';
    clock: number;
    day: number;
}
export interface CityFidelityLabelAudit {
    visible: number;
    hidden: number;
    overlaps: number;
    underMinFont: number;
}
export interface CityFidelityAudits {
    /** R012.2: the material audit over the live scene graph. */
    material: MaterialAuditResult;
    /** R012.3: the density audit over the dressed plot blocks. */
    density: DensityAuditResult;
    /** Content blocks below the declared street-edge density. */
    sparseStreetEdges: string[];
    /** Blocks the dressed layout leaves to the background (water, shore, sky). */
    backgroundBlocks: string[];
    /** R012.7: the label set at the current camera. */
    labels: CityFidelityLabelAudit;
    /**
     * R063: the asset-provenance manifest (every live catalog family with its
     * instance count and source stage) plus the live scene audit. Joining
     * `ok` once the catalog-first wipe (R067) removes the launch-era
     * generated passes it reports.
     */
    provenance: CityFidelityProvenanceAudit;
    /** R041.1: geometry-audit — no floating roofs, walls, or windows. */
    geometry: CityFidelityGeometryAudit;
    ok: boolean;
}
/** The live provenance audit over the rendered scene (R063). */
export interface CityFidelityProvenanceAudit {
    /** Clean when every visible mesh is a catalog family or a declared exempt primitive. */
    clean: boolean;
    /** The unplaced meshes (launch-era generated geometry until R067). */
    issues: SceneAuditIssue[];
    /** Every live catalog family with its instance count and source stage. */
    manifest: ProvenanceRecord[];
}
/** Geometry-audit result: disconnected meshes that violate R041.1. */
export interface CityFidelityGeometryAudit {
    /** Total meshes walked. */
    totalMeshes: number;
    /** Meshes that fail the connection check (floating roofs, walls, windows). */
    disconnected: {
        id: string;
        type: string;
        position: [number, number, number];
    }[];
    /** Passes when every building volume is watertight (no floating roofs, walls, or windows). */
    watertight: boolean;
}
export interface CityFidelityFrameTime {
    p95Ms: number;
    p50Ms: number;
    frames: number;
}
export interface CityFidelityHandle {
    state(): CityFidelityState;
    /**
     * Place the camera at one golden viewpoint and freeze the ambient time;
     * the page keeps rendering identical frames until the hold is released.
     */
    capture(view: GoldenView): Promise<void>;
    /**
     * Seek the recorded history to in-game seconds through the real scrub
     * seam (R029); resolves once the clock has settled at the target.
     */
    holdAt(clockS: number): Promise<void>;
    /** Switch to the 2D schematic through the real action seam (R027). */
    setSchematic(): Promise<void>;
    /** The R012.2 / R012.3 / R012.7 audits over the live scene. */
    audits(): CityFidelityAudits;
    /**
     * The SHA-256 of the next rendered frame (the canvas is read mid-frame,
     * where the WebGL buffer is still live) — the determinism check the
     * golden viewpoints stand on.
     */
    frameDigest(): Promise<string>;
    /**
     * Measure real animation-frame time: percentiles over the sampled frames
     * while the page's loop renders (no asserted constants).
     */
    frameTime(samples: number): Promise<CityFidelityFrameTime>;
    /** The WebGL renderer string (the harness uses it to declare the GPU tier). */
    gpu(): string;
    /** The live frame-budget report (R065); null while the 2D schematic is active. */
    budget(): FrameBudgetView | null;
    /** The live night-window resolution (R066); null while the 2D schematic is active. */
    nightWindows(): NightWindowReport | null;
    /** View-independent diagnostics: average FPS, floor FPS, slow frames (R078). */
    diagnostics(): CityRenderDiagnostics | null;
    dispose(): void;
}
export interface CityFidelityDeps {
    /** The live 3D fidelity core (absent while the 2D schematic is active). */
    core: () => CityFidelityCore | null;
    view: () => '3d' | '2d';
    mode: () => 'LIVE' | 'SIMULATED';
    /** The same action seam the UI consumes (scrub, setView, ...). */
    actions: () => CityActions;
    /** The live simulation world (the only writer is the sim itself). */
    world: typeof simWorld;
    viewport: () => {
        width: number;
        height: number;
    };
}
declare global {
    interface Window {
        /** The city's fidelity seam (development builds only; R012.9). */
        __cityFidelity?: CityFidelityHandle;
    }
}
export declare function installCityFidelity(deps: CityFidelityDeps): CityFidelityHandle;
//# sourceMappingURL=fidelity.d.ts.map