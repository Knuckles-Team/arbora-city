import { type ConnectorDef } from './ecosystem';
export interface ConnectorSnapshot {
    id: string;
    name: string;
    blurb: string;
    archetype: string;
    color: number;
    tools: string[];
    packStatus: 'served' | 'registered_unpublished';
    simTools: boolean;
}
export interface LandmarkSnapshot {
    id: string;
    name: string;
    kind: string;
    color: number;
    role: string;
    tools: string[];
    rooms: string[];
    /** Whether the landmark is currently online (from Arbora status). */
    online: boolean;
}
export interface FleetStatusSnapshot {
    /** Total connector count reported by Arbora. */
    totalConnectors: number;
    /** Served (online) connector count. */
    servedConnectors: number;
    /** Registered but unpublished connector count. */
    registeredConnectors: number;
    /** Arbora reachability from the city host. */
    arboraReachable: boolean;
    /** Whether the fleet cache is stale. */
    cacheStale: boolean;
}
export interface ArboraState {
    /** Connector catalog (fleet.read equivalent). */
    connectors: ConnectorSnapshot[];
    /** Core platform components with live online status. */
    landmarks: LandmarkSnapshot[];
    /** Fleet / status summary. */
    fleet: FleetStatusSnapshot;
    /** Timestamp of this snapshot (ISO string). */
    capturedAt: string;
}
export type EcosystemEventType = 'connector-create' | 'connector-update' | 'connector-destroy' | 'landmark-update' | 'fleet-update';
export interface EcosystemEvent {
    type: EcosystemEventType;
    /** Connector / landmark id (type-dependent). */
    id?: string;
    /** Human-readable description. */
    detail: string;
    /** Snapshot of the affected resource (present for create/update). */
    snapshot?: ConnectorSnapshot | LandmarkSnapshot;
    /** Previous state id for cross-reference (destroy). */
    previousId?: string;
    /** Monotonic sequence number for deterministic ordering. */
    seq: number;
    /** Arbora capturedAt this event derives from. */
    capturedAt: string;
}
export interface MirrorState {
    /** Last seen connector ids (deterministic lookup key). */
    connectorIds: Set<string>;
    /** Last seen connector snapshots keyed by id. */
    connectorMap: Map<string, ConnectorSnapshot>;
    /** Last seen landmark ids. */
    landmarkIds: Set<string>;
    /** Last seen landmark snapshots keyed by id. */
    landmarkMap: Map<string, LandmarkSnapshot>;
    /** Last known fleet status. */
    fleetStatus: FleetStatusSnapshot | null;
    /** Monotonic sequence counter. */
    seq: number;
    /** Buffered events not yet consumed. */
    eventQueue: EcosystemEvent[];
}
/**
 * Apply ecosystem events to the city world state (R020).
 * The connector-create case places a new connector on the next available plot.
 * connector-destroy removes the building (used during rollback/sync).
 * connector-update mutates the building's properties.
 * landmark-update updates the landmark's online status.
 * fleet-update updates the world connectors list.
 */
export declare function applyToCity(events: EcosystemEvent[], city: {
    buildings: Record<string, import('./sim').Building>;
    plots: import('./sim').Plot[];
    connectors: ConnectorDef[];
    overflow: ConnectorDef[];
}): void;
/**
 * Convert an ArboraState to a deterministic sequence of EcosystemEvent.
 * Uses the previous state (if any) to diff and only emit changes.
 * The base ecosystem data (fleetToConnectors from FLEET_SNAPSHOT) serves
 * as the initial state so the first sync emits only *new* connectors.
 */
export declare function syncFromArbora(state: ArboraState, prev: MirrorState | null, baseConnectors: ConnectorSnapshot[] | null): {
    events: EcosystemEvent[];
    nextState: MirrorState;
};
export interface EcosystemMirror {
    /** Sync the mirror against a new ArboraState snapshot. Returns events. */
    sync(state: ArboraState): EcosystemEvent[];
    /** Peek at buffered events without draining. */
    events(): EcosystemEvent[];
    /** Drain and return all buffered events. */
    drain(): EcosystemEvent[];
    /** Reset the mirror to its initial state. */
    reset(): void;
    /** Whether the mirror is active (LIVE mode). */
    isActive(): boolean;
    /** Start auto-polling (LIVE mode only). */
    startPolling(): void;
    /** Stop auto-polling. */
    stopPolling(): void;
}
/**
 * Create a live ecosystem mirror that polls Arbora and mirrors changes
 * into the city simulation (CITY-SOURCE-R004).
 *
 * @param options - Configuration for the mirror.
 * @returns An EcosystemMirror instance.
 */
export declare function createEcosystemMirror(options: {
    /** Poll interval in milliseconds (default 3000). */
    pollIntervalMs?: number;
    /** Base connectors to use as initial state (from FLEET_SNAPSHOT via fleetToConnectors). */
    baseConnectors: ConnectorDef[];
    /** Whether to auto-poll (default true). */
    autoPoll?: boolean;
    /** The injected request function for Arbora API calls; without one every request rejects. */
    fetchFn?: typeof fetch;
    /** Optional log function for fallback logging. */
    log?: (msg: string) => void;
}): EcosystemMirror;
//# sourceMappingURL=ecosystemMirror.d.ts.map