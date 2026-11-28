/**
 * @file editLayer.ts
 * @description The user edit layer over the derived city (CITY-WORLD-R040,
 * constitution R-G4). The derived layout is the default. Edits are a
 * persistent layer: regrowth respects every pin and grows only around it,
 * and any area resets to its derived form. The layer is a document the
 * served write seam stores (R032, R021); it is never browser-local state.
 */
import { type Cell, type DerivedBuilding, type DerivedCity, type DerivedRoad } from './growth';
import type { GraphFacts } from './graphFacts';
export declare const EDIT_LAYER_VERSION: 1;
/** A building pinned to a cell, optionally restyled or replaced by an authored form. */
export interface BuildingPin {
    id: string;
    cell: Cell;
    rotation?: 0 | 90 | 180 | 270;
    /** A restyle or replacement: the archetype family the user chose. */
    family?: string;
}
/** A road the user drew or removed. */
export interface RoadPin {
    kind: 'add' | 'remove';
    id: string;
    from?: string;
    to?: string;
}
/** A decorative or non-derived element the user placed. */
export interface Decor {
    id: string;
    kind: string;
    cell: Cell;
}
/** A terraform edit: a height delta at a cell. */
export interface TerrainEdit {
    cell: Cell;
    delta: number;
}
/** A zone policy set on a plot (R112). */
export interface PlotZone {
    plotIndex: number;
    zone: 'residential' | 'commercial' | 'industrial' | 'mixed';
}
export interface EditLayer {
    version: typeof EDIT_LAYER_VERSION;
    pins: BuildingPin[];
    roads: RoadPin[];
    decor: Decor[];
    terrain: TerrainEdit[];
    /** Plot zone policies (R112). */
    zones: PlotZone[];
}
export interface Area {
    x0: number;
    z0: number;
    x1: number;
    z1: number;
}
export declare function emptyEditLayer(): EditLayer;
/** The city a viewer sees: the derived layout with the edit layer applied. */
export interface ShownCity extends Omit<DerivedCity, 'buildings' | 'roads'> {
    buildings: (DerivedBuilding & {
        pinned: boolean;
        rotation: number;
    })[];
    roads: (DerivedRoad & {
        drawn: boolean;
    })[];
    decor: Decor[];
    terrain: TerrainEdit[];
}
export declare function inArea(c: Cell, a: Area): boolean;
/** The refusal reasons, in operator-facing wording. */
export declare const PIN_REFUSAL: {
    readonly occupied: 'That cell is already taken by another pinned item.';
    readonly unknown: 'That building is not part of the city.';
};
/** Validate adding one building pin against the current layer. */
export declare function validatePin(layer: EditLayer, pin: BuildingPin, knownIds: ReadonlySet<string>): {
    ok: boolean;
    reason?: string;
};
/** Add or replace a pin; a refused pin returns the layer unchanged and the reason. */
export declare function pinBuilding(layer: EditLayer, pin: BuildingPin, knownIds: ReadonlySet<string>): {
    layer: EditLayer;
    ok: boolean;
    reason?: string;
};
/** Overlay the layer on a derived city. Pure. */
export declare function applyEditLayer(city: DerivedCity, layer: EditLayer): ShownCity;
/**
 * Regrow the city from the facts and the seed around the layer: pinned
 * buildings and decor are fixed first, so growth fills only the cells
 * around them and never overwrites one (R040).
 */
export declare function regrow(facts: GraphFacts, seed: number, layer: EditLayer): ShownCity;
/** Reset an area to its derived form: drop every edit whose cell lies in the area. */
export declare function resetArea(layer: EditLayer, area: Area, derived?: DerivedCity): EditLayer;
/** Set zone on a plot (R112). */
export declare function setPlotZone(layer: EditLayer, plotIndex: number, zone: 'residential' | 'commercial' | 'industrial' | 'mixed'): EditLayer;
/** Clear zone on a plot (R112, undo). */
export declare function clearPlotZone(layer: EditLayer, plotIndex: number): EditLayer;
/** Get zone for a plot. */
export declare function getPlotZone(layer: EditLayer, plotIndex: number): 'residential' | 'commercial' | 'industrial' | 'mixed' | undefined;
//# sourceMappingURL=editLayer.d.ts.map