import type { CityWorld } from './types.js';
export declare const world: CityWorld;
export declare const NIGHT_START: number;
export declare const NIGHT_END: number;
export declare const isNight: (clock: number) => boolean;
export declare function initSim(): void;
export declare function onboardConnector(connectorId: string): boolean;
export declare function dispatchTask(agentId?: string): boolean;
export declare function tickSim(dtGame: number, dtReal: number): void;
export declare function getWorld(): CityWorld;
//# sourceMappingURL=sim.d.ts.map