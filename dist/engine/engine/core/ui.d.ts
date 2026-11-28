import type { world as simWorld } from './sim';
import type { CityActions, CityRenderer, CityUiElements, SelectionHit } from './types';
type World = typeof simWorld;
/** The session-storage key that makes the tour run once per session (R030). */
export declare const TOUR_SESSION_KEY = "arbora-city.tour";
export interface CityUi {
    tick(dt: number): void;
    select(hit: SelectionHit | null): void;
    refresh(): void;
    /** Re-point the UI at a freshly mounted renderer (the view swap, R027). */
    setRenderer(r: CityRenderer): void;
    /** (Re)start the first-visit tour (R030). */
    startTour(): void;
    /** Drop the event-bus subscription (page unmount safety). */
    dispose(): void;
}
export declare function initUI(world: World, renderer: CityRenderer, actions: CityActions, els: CityUiElements): CityUi;
/** Projected treasury over next 50 ticks (R114). */
export declare function getProjectedTreasury(): number[];
/** Policy change timeline (R111). */
export declare function getPolicyTimeline(): {
    tick: number;
    type: string;
    zone?: string;
    effect?: string;
}[];
/** Upcoming obligation: a building whose construction/maintenance is due. */
export interface TreasuryObligation {
    /** The building id. */
    buildingId: string;
    /** Maintenance cost per tick. */
    maintenancePerTick: number;
    /** Name label (from world.buildings if available). */
    label: string;
}
/**
 * Compute upcoming obligations: every construction state still active
 * that will charge maintenance next tick.
 */
export declare function getUpcomingObligations(): TreasuryObligation[];
/**
 * Check whether the treasury can afford the cheapest construction for a zone.
 * Returns an array of zone types that are currently affordable.
 */
export declare function getAffordableConstructions(): {
    zone: string;
    cost: number;
}[];
/**
 * Render the mini ASCII-style projection chart (R114).
 * Returns an HTML string with a simple bar chart of projected treasury.
 */
export declare function renderTreasuryChart(data: number[], width: number, height: number): string;
/**
 * Format a single policy change entry as an HTML string.
 * Color-coded: green for increases, red for decreases.
 * Format: `[tick 42] Commercial tax: 20% → 25% — revenue +$120/tick`
 */
export declare function formatPolicyEntry(entry: {
    tick: number;
    type: string;
    zone?: string;
    effect?: string;
    oldValue?: number;
    newValue?: number;
}): string;
/**
 * Render the policy timeline panel (last 10 entries) as HTML.
 */
export declare function renderPolicyTimelinePanel(timeline: {
    tick: number;
    type: string;
    zone?: string;
    effect?: string;
    oldValue?: number;
    newValue?: number;
}[]): string;
/** Zone types available in the zoning tool. */
export declare const ZONE_TYPES: ('residential' | 'commercial' | 'industrial' | 'mixed')[];
/** Zone color for preview indicators. */
export declare const ZONE_COLORS: Record<string, string>;
/**
 * The zoning tool state: current selected zone type and undo stack.
 */
export interface ZoningToolState {
    selectedZone: 'residential' | 'commercial' | 'industrial' | 'mixed';
    /** Stack of { plotIndex, previousZone } for undo. */
    undoStack: {
        plotIndex: number;
        previousZone: 'residential' | 'commercial' | 'industrial' | 'mixed' | undefined;
    }[];
}
/**
 * Create a new zoning tool state with the given initial zone.
 */
export declare function createZoningToolState(zone?: ZoningToolState['selectedZone']): ZoningToolState;
/**
 * Record a zone change so it can be undone.
 * Returns a function that, when called, restores the previous zone.
 */
export declare function recordZoneChange(state: ZoningToolState, plotIndex: number, previousZone: ZoningToolState['selectedZone'] | undefined): () => void;
/**
 * Undo the last zone change applied by this tool.
 * Returns the old zone value, or undefined if nothing to undo.
 */
export declare function undoLastZoneChange(state: ZoningToolState): ZoningToolState['selectedZone'] | undefined;
/**
 * Render the zoning tool selector as HTML with active state indicator.
 */
export declare function renderZoningToolSelector(selectedZone: string): string;
/**
 * Render a zone paint preview indicator for a plot.
 */
export declare function renderZonePreview(zone: string): string;
/** Service network data for overlay (R113). */
export declare function getServiceNetworkData(): {
    x: number;
    z: number;
    radius: number;
    type: string;
    funded: boolean;
}[];
export {};
//# sourceMappingURL=ui.d.ts.map