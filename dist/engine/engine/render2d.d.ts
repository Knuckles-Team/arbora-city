/**
 * render2d.ts — 2D schematic fallback renderer.
 *
 * Canvas-based 2D rendering with pan/zoom.
 * Uses the same city graph as 3D, same characters, same events.
 *
 * This is the fallback when Three.js / WebGL is unavailable.
 */
import type { CityWorld, RendererRef } from './types.js';
import { isNight } from './layout.js';
export interface Render2DOptions {
    quality?: 'low' | 'medium' | 'high';
    reducedMotion?: boolean;
}
export interface Render2D extends RendererRef {
    /** Underlying canvas element */
    readonly canvas: HTMLCanvasElement | null;
    /** 2D context, if available */
    readonly ctx: CanvasRenderingContext2D | null;
}
declare const STATE_COLORS: Record<string, string>;
declare const WORLD: {
    x0: number;
    x1: number;
    z0: number;
    z1: number;
};
/**
 * Initialise the 2D schematic renderer.
 *
 * @param container — DOM element to attach the canvas to
 * @param world — shared city world state
 * @param opts — optional quality & reduced-motion settings
 * @param onSelect — callback invoked when the user clicks a character or building
 * @returns a Render2D handle with render(), dispose(), focus(), overview(), etc.
 */
export declare function init(container: HTMLElement, world: CityWorld, opts?: Render2DOptions, onSelect?: (hit: {
    kind: string;
    id: string;
} | null) => void): Render2D;
export { STATE_COLORS, WORLD, isNight };
//# sourceMappingURL=render2d.d.ts.map