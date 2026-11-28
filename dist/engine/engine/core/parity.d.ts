/**
 * @file parity.ts
 * @description One system, two views (CITY-WORLD-R043, constitution R-G6).
 * Every city WebMCP tool is classified: `view` actions change only how the
 * city is seen and need no web UI twin; `work` actions change the system
 * and must match a web UI route, or name the follow-on row that closes the
 * gap. The parity test reads this table against the registered tool set.
 */
export interface ParityEntry {
    /** The WebMCP tool name suffix (`overstory.apps.city.<action>`). */
    action: string;
    kind: 'view' | 'work';
    /** The web UI route that does the same work (work actions only). */
    route?: string;
    /** The row that closes a recorded gap (work actions without a route). */
    gap?: string;
}
export declare const PARITY: readonly ParityEntry[];
//# sourceMappingURL=parity.d.ts.map