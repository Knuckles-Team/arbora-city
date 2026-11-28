/**
 * @file cityState.ts
 * @description The city-state system (CITY-WORLD-R047): the browser
 * hydrates characters from Arbora's revisioned city-state snapshot rather
 * than recreating a private world on refresh. Every viewer of one tenant
 * receives the same AI, NPC and human virtual positions, headings, activity
 * state, targets, provenance and layout revision for one snapshot revision.
 *
 * The renderer interpolates between snapshots but never writes AI or NPC
 * state. A verified human may publish only its own virtual avatar heartbeat
 * through the host; the anonymous sandbox reads only its isolated simulated
 * state and cannot publish.
 *
 * When the state capability is unavailable, the city shows the labelled
 * simulated fallback and never presents client-local movement as shared
 * live state.
 */
/** A virtual position in the city (scene units, metres). */
export interface VirtualPosition {
    x: number;
    y: number;
    z: number;
    heading: number;
}
/** One entity (AI, NPC, or human avatar) in the city-state snapshot. */
export interface EntityState {
    id: string;
    kind: 'ai' | 'npc' | 'avatar';
    role: string;
    position: VirtualPosition;
    activity: string;
    target?: string;
    provenance: string;
    revision: number;
}
/** The full city-state snapshot (the shared state source). */
export interface CityStateSnapshot {
    revision: number;
    clock: number;
    layoutRevision: number;
    entities: readonly EntityState[];
    /** Whether this snapshot came from the live Arbora source (true) or
     *  local simulation (false). */
    live: boolean;
}
/** A human avatar heartbeat (the only write a verified client can send). */
export interface AvatarHeartbeat {
    avatarId: string;
    position: VirtualPosition;
    activity: string;
    timestamp: number;
}
/** A city-state change event. */
export type CityStateEventType = 'snapshot-received' | 'snapshot-refresh' | 'heartbeat-published' | 'heartbeat-refused' | 'fallback-to-simulated' | 'state-capability-unavailable';
/**
 * An outgoing heartbeat (the client's own avatar update).
 * The gateway rejects any heartbeat where avatarId does not match the
 * verified subject, so callers never need to check this themselves.
 */
export interface OutgoingHeartbeat {
    avatarId: string;
    position: VirtualPosition;
    activity: string;
    timestamp: number;
}
export interface CityStateClient {
    /** The current snapshot. Null when the client has not been created or
     *  when the state capability is unavailable. */
    readonly current: CityStateSnapshot | null;
    /** Subscribe to city-state events. Returns an unsubscribe function. */
    on(event: CityStateEventType, handler: (data: unknown) => void): () => void;
    /** Publish an avatar heartbeat. The gateway rejects non-matching
     *  avatarIds (subject-bound). Returns true on success. */
    publishHeartbeat(heartbeat: OutgoingHeartbeat): Promise<boolean>;
    /** Stop the client. The snapshot becomes null. */
    dispose(): void;
}
/**
 * Create a city-state client. The client polls for snapshots through
 * `fetchCityState` (the caller injects a real or test fetch).
 *
 * In LIVE mode the client hydrates from Arbora's city-state API.
 * In SIMULATED mode the client produces a local snapshot from the seed
 * and PRNG, never publishing heartbeats.
 */
export declare function createCityStateClient(
/** Whether the page is in LIVE (fleet read succeeded) mode. */
liveMode: boolean, 
/** A fetch-like function that returns a city-state response. When null,
 *  the client falls back to simulated mode and never publishes. */
fetchState: ((url: string, init?: RequestInit) => Promise<CityStateSnapshot>) | null, 
/** Deterministic seed for simulated snapshots. */
seed?: number): CityStateClient;
/**
 * Build a deterministic simulated snapshot from a seed.
 * This is used when the city is in SIMULATED mode (no Arbora connection).
 *
 * The same seed always produces the same entity list — positions, headings,
 * roles, and provenance are all derived from the seed.
 *
 * Exported for testing (R047): test harnesses can verify that two clients
 * with the same seed produce identical snapshots.
 */
export declare function buildSimulatedSnapshot(seed: number): CityStateSnapshot;
//# sourceMappingURL=cityState.d.ts.map