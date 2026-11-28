/**
 * @file viewParity.ts
 * @description Projection-parity audit (CITY-WORLD-R077): every entity,
 * placement, road and water feature present in one view has a 1:1 counterpart
 * in the other view at the same world coordinates and state encoding.
 * Neither view owns geometry or state of its own — every visible fact
 * derives from the shared model through the same encoding table.
 *
 * The audit walks the shared world model and produces a report listing
 * entities present in one view but not the other, plus any coordinate or
 * state divergence beyond the configurable tolerance.
 */
/** One entity in the shared world model. */
export interface WorldEntity {
    /** Unique id in the world model. */
    id: string;
    /** World-space position (x, z). */
    x: number;
    z: number;
    /** The visual state channel encoding for this entity. */
    state?: string;
    /** The encoding colour for this entity (if applicable). */
    colour?: string;
    /** Entity kind for reporting. */
    kind: string;
}
/** One parity mismatch. */
export interface ParityIssue {
    /** Description of the mismatch. */
    message: string;
    /** The entity that caused it (if identifiable). */
    entity?: string;
}
/** The projection-parity report. */
export interface ParityReport {
    /** True when all entities match between 2D and 3D projections. */
    clean: boolean;
    /** All entities sampled from the shared world model. */
    entities: WorldEntity[];
    /** Mismatches between the two view projections. */
    issues: ParityIssue[];
}
/**
 * Build the projection-parity report from the shared world model.
 * The audit is purely structural — it reads the world model, not either
 * renderer, so it is deterministic regardless of rendering state.
 */
export declare function auditParity(world: typeof import('./sim').world): ParityReport;
/**
 * Verify that the 2D view's coordinate transforms match the 3D view's.
 * Both use the same GROUND_SIZE and WORLD bounds, so the projection is
 * identical for any (x, z) → (screenX, screenY) mapping.
 */
export declare function verifyProjection(world: typeof import('./sim').world): ParityReport;
//# sourceMappingURL=viewParity.d.ts.map