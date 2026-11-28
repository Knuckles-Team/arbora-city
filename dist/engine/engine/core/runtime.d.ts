/**
 * @file runtime.ts
 * @description `createCityRuntime`: the lifecycle of one mounted city
 * (CITY-PACKAGE-R001.4). It reads the fleet and the stored layout through the
 * injected `CitySource`, verifies the pinned assets, boots the simulation,
 * mounts the 3D or 2D renderer, binds the UI, runs the frame loop and frees
 * every resource on `dispose`. It holds no network code and no UI framework.
 */
import type { CitySource } from '../../source/citySource';
import { type CityAction } from './actions';
import type { CityRenderDiagnostics, SelectionHit } from './types';
/** The simulation speeds the UI offers. */
export declare const SPEEDS: readonly [0, 0.5, 1, 1.25, 1.5, 2, 4, 8, 20];
export type CityQuality = 'low' | 'medium' | 'high' | 'auto';
export interface MountOptions {
    /** Where every city read and write goes. The host injects it. */
    source: CitySource;
    /** The directory the host serves the verified kit from. */
    kitBaseUrl: string;
    quality?: CityQuality;
    seed?: number;
    reducedMotion?: boolean;
}
/** What the host can read about the city at any time. */
export interface CitySnapshot {
    status: 'booting' | 'ready' | 'error';
    error?: string;
    source: 'arbora' | 'demo';
    view: '3d' | '2d';
    speed: number;
    activity: 'quiet' | 'demo';
    cameraMode: string;
    clock: number;
    day: number;
    selection: SelectionHit | null;
    quality: CityQuality;
    seed: number;
    reducedMotion: boolean;
}
/** One measurement of the renderer. */
export interface PerfSample extends CityRenderDiagnostics {
    view: '3d' | '2d';
}
export interface ConfirmRequest {
    planRef: string;
    summary: string;
}
interface HandleEvents {
    state: CitySnapshot;
    select: SelectionHit | null;
    mode: {
        view: '3d' | '2d';
        cameraMode: string;
    };
    confirm: ConfirmRequest;
}
export interface CityHandle {
    dispatch(action: CityAction): void;
    getState(): CitySnapshot;
    getPerf(): PerfSample;
    on<E extends keyof HandleEvents>(event: E, listener: (payload: HandleEvents[E]) => void): () => void;
    dispose(): void;
}
/** Build the runtime of one city inside `container`. */
export declare function createCityRuntime(container: HTMLElement, options: MountOptions): CityHandle;
export {};
//# sourceMappingURL=runtime.d.ts.map