import type { LayoutOverride } from './layoutEdit';
import type { LayoutEvent, MedullaLayoutClient, PublishedLayout } from './types';
/**
 * Deterministic layout serialization: sorted keys, stable JSON.
 * Two identical layouts always produce the same byte string.
 */
export declare function serializeLayout(doc: LayoutOverride): string;
/**
 * Parse a deterministic serialization back to a LayoutOverride.
 */
export declare function parseLayout(json: string): LayoutOverride | null;
export interface MedullaStore {
    data: Map<string, string>;
}
/**
 * A Medulla KV-backed layout client.
 *
 * The client uses the city's existing API routes (PUT /layout) to talk
 * through the host to the served layout operation, which routes through
 * Arbora to Medulla's durable storage.
 *
 * For tests, the store can be injected to simulate Medulla.
 */
/** The injected write path to the served layout operation. */
export type RemoteLayoutSave = (doc: Pick<LayoutOverride, 'version' | 'moves' | 'roads' | 'styles'>) => Promise<unknown>;
export declare class MedullaLayoutImpl implements MedullaLayoutClient {
    private store;
    private tenant;
    private localDoc;
    private localRevision;
    private listeners;
    private pollTimer;
    private lastSeenRevision;
    private key;
    private saveRemote;
    constructor(options?: {
        /** The Medulla KV store (injected for tests). */
        store?: MedullaStore;
        /** The tenant identifier. */
        tenant?: string;
        /** A custom layout key (default: primary layout). */
        key?: string;
        /** The injected write path to the served layout operation; absent means local-only. */
        saveRemote?: RemoteLayoutSave;
    });
    /** True when we have an in-memory store available (tests). */
    private get hasStore();
    /** Write through the injected remote; a missing remote rejects like an unavailable one. */
    private persistRemote;
    /**
     * Persist the layout document to Medulla KV.
     * Increments the version, serializes deterministically, and fires
     * a `layout-save` event.
     */
    saveLayout(doc: LayoutOverride): Promise<void>;
    /**
     * Retrieve the latest layout from Medulla KV.
     * Returns null when no layout exists.
     */
    loadLayout(): Promise<LayoutOverride | null>;
    /**
     * Remove the layout from Medulla KV.
     * Returns silently when Medulla is unavailable.
     */
    deleteLayout(): Promise<void>;
    /**
     * List layout version keys for a tenant.
     * Returns an empty array when Medulla is unavailable.
     */
    listLayouts(_tenant: string): Promise<string[]>;
    /**
     * Publish the layout to Arbora as a world-layout change event.
     * Best-effort: returns a PublishedLayout regardless of Arbora reachability.
     */
    publishLayout(doc: LayoutOverride): Promise<PublishedLayout>;
    /**
     * Subscribe to layout change events via polling.
     * Returns an unsubscribe function.
     */
    subscribeToLayoutChanges(callback: (event: LayoutEvent) => void): () => void;
    pollForChanges(): void;
    medullaKey(): string;
    /** Get the current local doc (for testing). */
    getLocalDoc(): LayoutOverride | null;
    /** Get the local revision (for testing). */
    getLocalRevision(): number;
    /** Get the last seen revision (for testing). */
    getLastSeenRevision(): number;
    /** Clear all listeners (for testing). */
    clearListeners(): void;
    /** Stop polling (for testing). */
    stopPolling(): void;
    /** Reset the client (for testing). */
    reset(): void;
}
/**
 * Create a Medulla-backed layout client for a tenant.
 *
 * @param tenant - The tenant identifier (default: 'city-default').
 * @param options - Optional configuration (store, key).
 * @returns A MedullaLayoutClient instance.
 */
export declare function createMedullaLayoutClient(tenant?: string, options?: {
    store?: MedullaStore;
    key?: string;
    saveRemote?: RemoteLayoutSave;
}): MedullaLayoutClient;
//# sourceMappingURL=medullaLayout.d.ts.map