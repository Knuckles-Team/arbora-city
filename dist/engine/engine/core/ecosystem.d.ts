export interface FleetServer {
    /** Fleet server name, e.g. "sql-mcp". */
    server: string;
    /** Served tool count (0 for registered-unpublished packs). */
    toolCount: number;
    /** Representative served tool names (≤12); [] when none are served. */
    tools: string[];
    /** Pack status as reported by the fleet catalog. */
    packStatus: 'served' | 'registered_unpublished';
}
export interface ConnectorDef {
    id: string;
    name: string;
    blurb: string;
    archetype: string;
    color: number;
    tools: string[];
    packStatus: 'served' | 'registered_unpublished';
    /** True when the tool list is simulated (snapshot fallback). */
    simTools: boolean;
}
export interface CoreDef {
    id: string;
    name: string;
    kind: string;
    color: number;
    role: string;
    tools: string[];
    rooms: string[];
}
export declare const CORE_LANDMARKS: CoreDef[];
export declare const ARBORA_CORE_SERVER = "arbora";
export declare const FLEET_SNAPSHOT: FleetServer[];
export declare const SIM_TOOLS: string[];
/** Map a fleet catalog read onto the connector district (CITY-WORLD-R002). */
export declare function fleetToConnectors(fleet: FleetServer[]): ConnectorDef[];
export interface DistrictDomain {
    id: string;
    /** A connector joins this domain when its name contains one of these. */
    keywords: string[];
}
export declare const CONNECTOR_DISTRICT: readonly DistrictDomain[];
/** The business domain a connector name belongs to (R002). */
export declare function domainOf(server: string): string;
/**
 * Connectors ordered by district domain (stable within each domain, so the
 * catalog order still decides the sequence inside a domain). The sim places
 * plots in this order — never in raw catalog order — so each domain is a
 * contiguous block of the district (R002).
 */
export declare function connectorsByDomain(connectors: ConnectorDef[]): ConnectorDef[];
/** The shared rig every character is built on (R033): one pinned file. */
export declare const RIG_PATH = "city-assets/characters/robot-expressive.glb";
/** The R025 role vocabulary the character colour encodes. */
export type RoleId = 'operations' | 'maintenance' | 'security' | 'core';
/** The role display labels (the inspector and badge surface these). */
export declare const ROLE_LABELS: Record<RoleId, string>;
export interface RosterEntry {
    kind: 'ai' | 'npc';
    /** The stable pseudonymous id (R020) — the character's name is this id. */
    id: string;
    /** The R025 role the silhouette, outfit and colour encode. */
    role: RoleId;
}
export declare const ROSTER: RosterEntry[];
//# sourceMappingURL=ecosystem.d.ts.map