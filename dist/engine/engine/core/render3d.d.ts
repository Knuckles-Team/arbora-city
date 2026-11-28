import type { world as simWorld } from './sim';
import type { CityRenderer, SelectionHit } from './types';
type World = typeof simWorld;
export declare function init3D(container: HTMLElement, world: World, opts: {
    onSelect: (hit: SelectionHit | null) => void;
    /** Called once when the WebGL context is lost; the page overlays the 2D schematic. */
    onContextLost?: () => void;
    /** Called when a lost context is restored; the page resumes this renderer (R015). */
    onContextRestored?: () => void;
}): Promise<CityRenderer>;
export {};
//# sourceMappingURL=render3d.d.ts.map