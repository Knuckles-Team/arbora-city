/**
 * @file shell.ts
 * @description The DOM the city UI binds to, built with plain DOM calls so the
 * engine holds no UI framework (CITY-PACKAGE-R001.4). `createShell` mounts the
 * markup into a container and returns the elements `initUI` needs.
 */
import type { CityUiElements } from './types';
/** The mounted shell: its root, the holder the renderer fills, and the UI element table. */
export interface CityShell {
    root: HTMLElement;
    holder: HTMLElement;
    booting: HTMLElement;
    fps: HTMLSpanElement | null;
    cameraBadge: HTMLSpanElement;
    enterButton: HTMLButtonElement;
    els: CityUiElements;
    dispose(): void;
}
export declare function createShell(container: HTMLElement, options?: {
    debugFps?: boolean;
}): CityShell;
//# sourceMappingURL=shell.d.ts.map