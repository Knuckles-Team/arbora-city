export declare const EVENT_TYPES: readonly ['character.spawned', 'character.idle', 'character.traveling', 'character.sleeping', 'character.waking', 'task.assigned', 'task.queued', 'task.pending_approval', 'task.approved', 'tool.call', 'tool.result', 'task.failed', 'task.done', 'knowledge.committed', 'context.compacted', 'connector.joined', 'construction.progress', 'building.completed', 'operator.dispatched', 'layout.edited', 'layout.version', 'layout.published', 'asset.verified', 'asset.failed', 'mode.selected', 'economy', 'economy.construction', 'economy.goods_chain', 'economy.migration', 'economy.transit', 'economy.weather', 'economy.character_scaling', 'economy.character_behaviour', 'economy.traffic_density', 'economy.production', 'economy.consumption', 'economy.price_update', 'economy.jobs_typed', 'economy.wage_update', 'economy.population', 'economy.land_value', 'economy.service_coverage', 'economy.congestion', 'economy.cost', 'economy.demand', 'economy.growth', 'economy.treasury', 'avatar.heartbeat', 'avatar.zone-change', 'avatar.disconnected', 'presence.update', 'npc.dialogue', 'npc.dialogue.error'];
export type EventType = (typeof EVENT_TYPES)[number];
export type EventProvenance = 'simulated' | 'live';
export interface CityEvent {
    id?: string;
    type: string;
    ts?: number;
    character?: string;
    building?: string;
    task?: string;
    mode?: string;
    detail?: string;
    /** The avatar id for avatar-related events (R023). */
    avatar?: string;
    /** Where this event came from: the seeded simulation, or the live stream. */
    provenance: EventProvenance;
    /** True when the event fired inside a replayed run (R029): the feed labels the replayed window. */
    replay?: boolean;
}
type Listener = (evt: CityEvent) => void;
export declare function setTimeSource(fn: () => number): void;
export declare function setReplaying(r: boolean): void;
export declare function isReplaying(): boolean;
declare function emit(evt: CityEvent): CityEvent;
export declare const bus: {
    emit: typeof emit;
    subscribe(fn: Listener): () => void;
    recent: () => CityEvent[];
    /** Test seam: clear all state between cases. */
    reset(): void;
};
export declare function makeEvent(type: string, refs?: Partial<CityEvent>, detail?: string): CityEvent;
export declare function setMode(mode: 'simulated' | 'live'): void;
export declare function getMode(): 'simulated' | 'live';
/**
 * Inject an external (live) event. Shape: { type, character?, building?,
 * task?, detail?, ts? }. Returns true when accepted. Live events are stamped
 * `provenance: 'live'` so the feed can tell them apart from the simulation
 * (R010) — the caller never sets it.
 */
export declare function injectLive(evt: (Partial<CityEvent> & {
    type: string;
}) | null | undefined): boolean;
export declare function externalDropped(): number;
/**
 * True while the recent ring holds only simulated events — the condition the
 * feed badge ("simulated activity") shows on. It clears the first time a live
 * event lands (R020), never before.
 */
export declare function feedFullySimulated(): boolean;
export {};
//# sourceMappingURL=events.d.ts.map