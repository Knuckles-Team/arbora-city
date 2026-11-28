import type { BuildingDef, CharacterDef } from './types.js';
export declare const CORE_COMPONENTS: BuildingDef[];
export declare const CONNECTOR_CATALOG: BuildingDef[];
export declare const INITIAL_CONNECTED: string[];
export declare const ROSTER: CharacterDef[];
export declare const MAPPING_CATALOG: {
    capability: string;
    form: string;
    anchor?: string;
    priority: number;
}[];
export declare function roleFor(connector: BuildingDef): {
    form: string;
    anchor?: string;
    scenery: boolean;
};
//# sourceMappingURL=ecosystem.d.ts.map