import type { CityWorld, RendererRef } from '../types.js';
export type BackendKind = 'webgpu' | 'webgl2';
export interface SceneOptions {
    quality?: 'low' | 'medium' | 'high';
    reducedMotion?: boolean;
}
export interface Scene extends RendererRef {
    /** Switch active backend */
    setBackend(backend: BackendKind): boolean;
    /** Current backend name */
    readonly backend: BackendKind;
    /** Day/night factor  0 = full day  1 = full night */
    readonly nightFactor: number;
    /** Set weather (seeded) */
    setWeather(weather: WeatherType, seed: number): void;
    /** Take a photo and download PNG */
    takePhoto(maxLongSide?: number): Promise<void>;
}
export type WeatherType = 'clear' | 'rain' | 'fog';
/**
 * Create a 3D scene attached to *container*.
 *
 * Backend selection:
 *   1. Try WebGPU (primary).
 *   2. Fall back to WebGL2.
 *   3. Fall back to 2D canvas schematic when neither works.
 */
export declare function createScene(container: HTMLElement, world: CityWorld, opts?: SceneOptions): Scene;
/**
 * Night factor from 0 (full day) → 1 (full night).
 * Uses the in-game clock; transitions at sunset/sunrise.
 */
export declare function computeNightFactor(clock: number, timeScale: number): number;
export { computeNightFactor };
export type { BackendKind, SceneOptions, WeatherType };
//# sourceMappingURL=scene.d.ts.map