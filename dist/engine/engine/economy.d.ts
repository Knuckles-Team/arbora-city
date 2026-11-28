import { ZoneType } from './layout.js';
export type EconomicTier = 'high' | 'medium' | 'low';
/**
 * Economic state snapshot.  Read by the renderer to adjust visual appearance
 * and by the UI to display charts.
 */
export interface EconomicState {
    /** Treasury balance in simulated currency. */
    treasury: number;
    /** Treasury projection for next N periods (10 values). */
    treasuryProjection: number[];
    /** RCI demand ratio: { residential: 0.3, commercial: 0.5, industrial: 0.2 } */
    rciDemand: {
        residential: number;
        commercial: number;
        industrial: number;
    };
    /** Average land value across the island (currency per unit area). */
    landValue: number;
    /** Overall economic mood: 0 = depressed, 1 = thriving. */
    mood: number;
    /** Current tax policy multiplier (0.5 = cut, 1.0 = normal, 1.5 = high). */
    taxPolicy: number;
    /** Services coverage ratio: services available / services needed. */
    servicesCoverage: number;
    /** Per-zone economic health (0..1). */
    zoneHealth: {
        [zone: string]: number;
    };
    /** Production chain index (goods produced per period). */
    productionIndex: number;
    /** Log of treasury snapshots for the projection chart. */
    treasuryHistory: TreasurySnapshot[];
}
/** A single treasury snapshot for charting. */
export interface TreasurySnapshot {
    /** In-game day. */
    day: number;
    /** In-game clock (seconds since midnight). */
    clock: number;
    /** Treasury balance. */
    balance: number;
    /** Tax revenue this period. */
    revenue: number;
    /** Expenditure this period. */
    expenditure: number;
}
/** A demand marker (ghost building outline) on an empty plot. */
export interface DemandMarker {
    plot: {
        x: number;
        z: number;
    };
    zoneType: ZoneType;
    demandIntensity: number;
    color: number;
    label: string;
}
/**
 * Get demand markers for empty plots — ghost building outlines.
 */
export declare function getDemandMarkers(): DemandMarker[];
/**
 * Compute economic health for each building based on:
 *   - Freshness (recently completed → healthy)
 *   - Task activity (active tasks → productive)
 *   - Visit count (visitors → popular)
 *   - Economic tier of its zone
 *
 * Health affects visual appearance:
 *   - Color tint: healthier = brighter, sadder = darker
 *   - Roughness: older buildings look more worn
 *   - Window emissive: occupancy-driven (more occupied = more lights)
 */
interface BuildingHealth {
    health: number;
    occupancy: number;
    roughness: number;
}
/**
 * Get health map for all buildings.  Used by renderer for visual updates.
 */
export declare function getBuildingHealthMap(): {
    [buildingId: string]: BuildingHealth;
};
/**
 * Window emissive intensity based on building occupancy and time of day.
 * Returns 0 (off) for day, 0..1 for night.
 */
export declare function getWindowEmissive(buildingId: string): number;
/**
 * Get the full treasury projection for the UI chart.
 */
export declare function getTreasuryProjection(): number[];
/**
 * Get the walk speed multiplier from economic mood.
 * 0.7× at minimum mood, 1.2× at maximum mood.
 */
export declare function getWalkSpeedMultiplier(): number;
/**
 * Set zoning for an area.  Called by the zoning paint tool.
 *
 * @param x      Center X of the zone circle
 * @param z      Center Z of the zone circle
 * @param radius Radius in metres
 * @param type   Zone type to apply
 */
export declare function setZoningArea(x: number, z: number, radius: number, type: string): void;
/**
 * Get ghost preview for zoning paint tool.
 * Returns the area that would be affected by the current paint operation.
 */
export declare function getZoningPreview(x: number, z: number, radius: number): {
    center: {
        x: number;
        z: number;
    };
    radius: number;
    currentZones: {
        x: number;
        z: number;
        zoneType: ZoneType;
    }[];
    affectedPlots: {
        x: number;
        z: number;
    }[];
};
/**
 * Economic simulation tick.  Called once per frame from the main loop.
 *
 * @param dtGame  In-game time delta (seconds).
 * @param dtReal  Real time delta (seconds).
 */
export declare function tick(dtGame: number, dtReal: number): void;
/**
 * Get the full economic state.
 */
export declare function getEconomicState(): EconomicState;
/**
 * Set the tax policy.  0.5 = tax cut, 1.0 = normal, 1.5 = high.
 * Visible on the timeline UI.
 */
export declare function setTaxPolicy(policy: number): void;
/**
 * Set the zoning for an area.
 */
export { setZoningArea };
/**
 * Reset economic state to initial values.
 */
export declare function resetEconomy(): void;
//# sourceMappingURL=economy.d.ts.map