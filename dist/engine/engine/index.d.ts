import type { CitySource } from '../source/index.js';
import { world, dispatchTask } from './sim.js';
import { setMode } from './events.js';
export interface MountOptions {
    /** The data source for city events */
    source: CitySource;
    /** Base URL for kit assets */
    kitBaseUrl?: string;
    /** Quality preset */
    quality?: 'low' | 'medium' | 'high';
    /** Reduced motion preference */
    reducedMotion?: boolean;
    /** Renderer choice: '3d' | '2d' | 'auto' */
    renderer?: '3d' | '2d' | 'auto';
}
export interface CityHandle {
    /** Dispatch a task to an idle agent */
    dispatch(): boolean;
    /** Onboard a connector by ID */
    onboard(connectorId: string): boolean;
    /** Focus the camera on a world position */
    focus(x: number, z: number): void;
    /** Reset camera to overview */
    overview(): void;
    /** Set selected character or building */
    setSelected(hit: {
        kind: string;
        id: string;
    } | null): void;
    /** Get performance data */
    getPerf(): {
        fps: number;
        drawCalls: number;
        frameTime: number;
        heapDelta: number;
    };
    /** Get current world state (read-only) */
    getState(): typeof world;
    /** Set simulation speed */
    speed(v: number): void;
    /** Dispose all engine subsystems */
    dispose(): void;
}
export declare function mountCity(container: HTMLElement, options: MountOptions): CityHandle;
export { world, initSim, tickSim, dispatchTask, getWorld } from './sim.js';
export { bus, makeEvent, setMode } from './events.js';
export { pinBytes, pinnedBytes } from './assets.js';
export { CORE_COMPONENTS, CONNECTOR_CATALOG, ROSTER } from './ecosystem.js';
export { PLOTS, X_ROADS, Z_ROADS, WATER_Z, isNight, buildRoadNetwork } from './layout.js';
export { TARGET_FPS, MAX_DRAW_CALLS, TARGET_FRAME_TIME_MS, checkBudgets, getDebugHUD, type BudgetCheck, type BudgetViolation, type DebugHUD, type PerfSnapshot, type Severity, } from './performance.js';
export { create as createRender3D, computeNightFactor, type Render3D, type Render3DOptions, type Render3DSceneOptions, type WeatherType, type BackendKind } from './render3d.js';
export { init as initRender2D, type Render2D, type Render2DOptions } from './render2d.js';
export { initAvatar, type AvatarOpts } from './avatar.js';
export { initAudio, type AudioOpts } from './audio.js';
export { initAccessibility, type AccessibilityOpts } from './accessibility.js';
export { initInteriors, type InteriorsOpts } from './interiors.js';
export { init as initTraffic, type TrafficHandle } from './traffic.js';
export { init as initEconomy, type EconomyHandle } from './economy.js';
export { init as initWorldGen, type WorldGenOpts } from './worldgen.js';
declare const _default: {
    mountCity: typeof mountCity;
    dispatchTask: typeof dispatchTask;
    setMode: typeof setMode;
};
export default _default;
//# sourceMappingURL=index.d.ts.map