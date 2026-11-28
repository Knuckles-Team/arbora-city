import type { CityWorld } from './types.js';
import type { RendererRef } from './index.js';
interface UIActions {
    dispatch(): void;
    onboard(id: string): void;
    focus(x: number, z: number): void;
    overview(): void;
    setSelected(hit: {
        kind: string;
        id: string;
    } | null): void;
    speed(v: number): void;
}
export declare function initUI(world: CityWorld, renderer: RendererRef, actions: UIActions): {
    tick: (dt: number) => void;
    select: (hit: {
        kind: string;
        id: string;
    } | null) => void;
    refresh: () => void;
};
export {};
//# sourceMappingURL=ui.d.ts.map