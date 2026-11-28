/**
 * @file pipeline.ts
 * @description The shared 3D scene pipeline (OVERSTORY-DESIGN-R012.1): linear
 * lighting with physically based materials, image-based environment lighting,
 * filmic tone mapping and sRGB output, one sun light that follows the scene
 * clock and casts soft shadows, screen-space ambient occlusion, bloom limited
 * to emissive surfaces, anti-aliasing, atmospheric fog and a sky model — each
 * a declared pass a quality tier keeps or drops (tiers.ts). The tier is
 * chosen from measured frame time and can be overridden by the operator.
 *
 * The module is seam-injectable so the pass wiring is verifiable without a
 * WebGL context: tests supply a stub renderer and a stub composer and assert
 * exactly which passes each tier enables (R012.1's `passes_per_tier` bar).
 */
import * as THREE from 'three';
import { type TierName } from './tiers';
/**
 * The renderer surface the pipeline touches (duck-typed). The real
 * `THREE.WebGLRenderer` satisfies it; tests supply a stub that records the
 * state the pipeline sets.
 */
export interface PipelineRenderer {
    shadowMap: {
        enabled: boolean;
        type: number;
    };
    toneMapping: number;
    toneMappingExposure: number;
    outputColorSpace: string;
    setPixelRatio(ratio: number): void;
    /** The bare-renderer frame (used when no composer seam is supplied). */
    render(scene: THREE.Scene, camera: THREE.Camera): void;
}
/** The post-processing composer surface: the optional passes a tier toggles. */
export interface PipelineComposer {
    /** Screen-space ambient occlusion (high tier only). */
    aoPass: {
        enabled: boolean;
    } | null;
    /** Bloom, limited to emissive surfaces (high and medium tiers). */
    bloomPass: {
        enabled: boolean;
    } | null;
    /** Anti-aliasing pass (high and medium tiers). */
    fxaaPass: {
        enabled: boolean;
    } | null;
    setSize(width: number, height: number): void;
    render(): void;
    dispose(): void;
}
/** The one sun light: direction, colour and intensity follow the scene clock. */
export interface PipelineSun {
    position: THREE.Vector3;
    color: THREE.Color;
    intensity: number;
    castShadow: boolean;
    shadow: {
        mapSize: {
            set(width: number, height: number): void;
        };
    };
}
/** Everything one tier application touches. */
export interface PipelineSurfaces {
    renderer: PipelineRenderer;
    scene: {
        environment: THREE.Texture | null;
        fog: THREE.Fog | THREE.FogExp2 | null;
    };
    sun: PipelineSun;
    /** The sky dome; its visibility follows the tier's sky pass. */
    sky: {
        visible: boolean;
    } | null;
}
/**
 * Apply one declared tier to the renderer and scene surfaces (R012.1).
 * Exactly the tier's declared passes are enabled; nothing else is. The
 * environment stays bound whenever the tier keeps the `environment` pass —
 * that is the "never unlit" guarantee of R012 at every tier.
 */
export declare function applyTier(surfaces: PipelineSurfaces, tier: TierName): void;
/** Apply one declared tier to the composer's optional passes (R012.1). */
export declare function applyTierToComposer(composer: PipelineComposer, tier: TierName): void;
/**
 * The default sun model (R012.1): one light whose direction, colour and
 * intensity follow the scene clock in seconds. Daylight is warm-white and
 * rises with the elevation; the low-sun window reads amber; night keeps a
 * dim cool moonlight so the scene never goes unlit.
 */
export declare function sunFromClock(timeAcc: number, sun: PipelineSun): void;
/**
 * The frame-time tracker behind tier selection (R012.1): a bounded window of
 * per-frame durations; p95 over it drives the tier. Null until there is
 * enough evidence (30 frames), so a cold start never drops the tier.
 */
export declare class FrameTimeTracker {
    private samples;
    private sorted;
    private readonly capacity;
    constructor(capacity?: number);
    /** Record the duration (ms) of the frame that just ended. */
    record(ms: number): void;
    /** The p95 frame time in ms, or null until 30 frames are recorded. */
    p95(): number | null;
    reset(): void;
}
export interface ScenePipelineOptions {
    /** Injectable renderer factory (tests supply a stub recording the state). */
    createRenderer?: (container: HTMLElement) => PipelineRenderer;
    /** Injectable composer factory (tests supply a stub recording the passes). */
    createComposer?: (renderer: PipelineRenderer, scene: THREE.Scene, camera: THREE.Camera, width: number, height: number) => PipelineComposer;
    /** The image-based environment texture to bind (R012.1). */
    environment?: THREE.Texture | null;
    /** The atmospheric fog instance; visibility follows the tier. */
    fog?: THREE.Fog | null;
    /** The sky dome; visibility follows the tier. */
    sky?: {
        visible: boolean;
    } | null;
    /** The initial tier before any frame-time evidence exists. */
    initialTier?: TierName;
    /** Notified whenever the active tier changes (the HUD shows it). */
    onTierChange?: (tier: TierName) => void;
}
/** The composed pipeline a 3D surface renderer (the city) drives per frame. */
export interface ScenePipeline {
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: PipelineRenderer;
    composer: PipelineComposer;
    sun: PipelineSun;
    /** The active tier. */
    tier: TierName;
    /** The operator override, if any (wins over the measured selection). */
    override: TierName | null;
    /** Set or clear the operator tier override (R012.1). */
    setOverride(tier: TierName | null): void;
    /** One frame of sun animation from the scene clock (R012.1). */
    updateEnvironment(timeAcc: number): void;
    /** Record the ended frame; drop the tier when its budget is exceeded. */
    endFrame(frameMs: number): void;
    /** One rendered frame through the composer, or directly at the low tier. */
    renderFrame(): void;
    onResize(width: number, height: number): void;
    dispose(): void;
}
/**
 * Compose the shared scene pipeline (R012): renderer state, environment
 * binding, the one clock-following sun, the tier and its selection from
 * measured frame time with an operator override. The consumer (the city's
 * render3d facade) layers its world content into `scene` and drives
 * `updateEnvironment` / `endFrame` / `renderFrame` per frame.
 */
export declare function createScenePipeline(container: HTMLElement, opts?: ScenePipelineOptions): ScenePipeline;
//# sourceMappingURL=pipeline.d.ts.map