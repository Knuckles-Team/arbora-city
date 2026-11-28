/**
 * @file layoutEdit.ts
 * @description The layout overrides an operator persists (CITY-WORLD-R032):
 * one override document — building moves and rotations, drawn or removed
 * road segments, district styles — is the delta over the derived layout.
 * The derived layout stays the default: applying an empty document restores
 * the derived placement. Validation (no plot overlap, the road graph stays
 * connected, quarter-turn rotations, known districts) is pure over the world
 * state and the live road graph, so the bar is testable without a renderer;
 * storage is an authorised write through the city gateway (R021's served
 * layout operation), never browser-local state.
 */
import { type RoadGraph } from '../scene3d/roads';
import type { DistrictArchetype } from '../scene3d/generators';
import type { world as SimWorld } from './sim';
export type World = typeof SimWorld;
/** The only override document version the city reads or writes. */
export declare const LAYOUT_VERSION: 1;
/** Rotations snap to quarter turns (the door re-projects from the plot). */
export declare const ROTATIONS: readonly [0, 90, 180, 270];
export type Rotation = (typeof ROTATIONS)[number];
/** The district archetypes an operator can set (the generator's vocabulary). */
export declare const ARCHETYPES: readonly DistrictArchetype[];
/** One building override: the plot it sits on and its quarter-turn rotation. */
export interface BuildingMove {
    buildingId: string;
    plot: number;
    rotation: Rotation;
}
/** One road override: a drawn segment (endpoints) or a removed one. */
export interface RoadOverride {
    kind: 'add' | 'remove';
    segmentId: string;
    from?: string;
    to?: string;
}
/** One district style override: the domain's archetype. */
export interface DistrictStyle {
    domain: string;
    archetype: DistrictArchetype;
}
/**
 * The stored layout override document (R032): final state, not deltas —
 * every viewer applies the same document to the same derived placement and
 * gets the same city.
 */
export interface LayoutOverride {
    version: typeof LAYOUT_VERSION;
    moves: BuildingMove[];
    roads: RoadOverride[];
    styles: DistrictStyle[];
    /**
     * Medulla KV stores styles as a record (domain → archetype),
     * which is the effective world state after applying DistrictStyle[].
     * Read-only for the layout doc; the array form is the edit form.
     */
    stylesMap?: Record<string, string>;
    /** Monotonically increasing revision number (Medulla-backed, R021). */
    revision?: number;
    /** Arbitrary metadata (Medulla KV store uses this for world-level data). */
    buildings?: {
        id: string;
        x: number;
        z: number;
        rot: number;
        plot: number;
        door?: {
            x: number;
            z: number;
        };
    }[];
    seed?: string;
    captured_at?: string;
    roads_extended?: {
        id: string;
        from: string;
        to: string;
        x1?: number;
        z1?: number;
        x2?: number;
        z2?: number;
    }[];
}
export declare function emptyLayoutOverride(): LayoutOverride;
/** One edit the operator makes in the edit mode (R032). */
export type LayoutEdit = {
    kind: 'move-building';
    buildingId: string;
    plot: number;
    rotation?: Rotation;
} | {
    kind: 'rotate-building';
    buildingId: string;
    rotation: Rotation;
} | {
    kind: 'add-road';
    from: string;
    to: string;
} | {
    kind: 'remove-road';
    segmentId: string;
} | {
    kind: 'district-style';
    domain: string;
    archetype: DistrictArchetype;
} | {
    kind: 'reset';
};
export interface EditVerdict {
    ok: boolean;
    /** The operator-facing refusal reason (see {@link REFUSAL_TEXT}). */
    reason?: string;
}
/** The stable id of a drawn segment: deterministic in its endpoints. */
export declare function roadSegmentId(from: string, to: string): string;
/**
 * Validate one edit against the current world and the live road graph
 * (R032): the target plot must exist and be free (a plot that carries
 * another building, a reservation or a construction site is taken), the
 * road edit must keep the graph connected and overlap-free (the shared
 * validator, OVERSTORY-DESIGN-R012.6), and the district style must name a
 * known domain and archetype. A refused edit is never applied.
 */
export declare function validateEdit(edit: LayoutEdit, world: World, graph: RoadGraph): EditVerdict;
/**
 * The override document after one edit (R032). The document is final state:
 * a second move of the same building replaces its entry, and removing all
 * edits (`reset`) yields the empty document whose application restores the
 * derived layout.
 */
export declare function nextDocument(doc: LayoutOverride | null, edit: LayoutEdit, world: World): LayoutOverride;
/**
 * Validate a whole stored document (R032, the boot and second-viewer path):
 * every move's final plot is free (two buildings may never share a plot, and
 * a moved building never steals a reservation), the road overrides applied
 * in order keep the graph connected and overlap-free, and every district
 * style is known. Returns the refusal reasons (empty when the document is
 * sound) — an unsound document is never applied.
 */
export declare function validateDocument(doc: LayoutOverride, world: World, graph: RoadGraph): {
    ok: boolean;
    reasons: string[];
};
/** The road graph the derived layout ships with (the grid the district grew on). */
export declare function derivedRoadGraph(): RoadGraph;
/**
 * Apply one stored layout document to the world (R032): final state over the
 * derived placement. Every connector building with a move entry sits on its
 * overridden plot at its rotation; every connector without an entry sits
 * back on its derived plot — so an empty document restores the derived
 * layout exactly. The road graph is re-derived and the overrides applied in
 * order; the district styles replace the derived archetypes. Idempotent:
 * applying the same document twice leaves the world unchanged.
 */
export declare function applyDocument(world: World, doc: LayoutOverride): RoadGraph;
/**
 * A serializable snapshot of the effective layout (R032's round-trip proof):
 * the connector placements, the road segments with their endpoints and the
 * district styles. Two viewers applying the same document to the same
 * derived city serialize identically.
 */
export declare function serializeLayout(world: World, graph: RoadGraph): unknown;
/** The operator-facing wording for each refusal reason (R032). */
export declare const REFUSAL_TEXT: Record<string, string>;
//# sourceMappingURL=layoutEdit.d.ts.map