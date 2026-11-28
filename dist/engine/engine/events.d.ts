export declare const EVENT_TYPES: readonly ["character.spawned", "character.idle", "character.traveling", "character.sleeping", "character.waking", "task.assigned", "task.queued", "task.pending_approval", "task.approved", "tool.call", "tool.result", "task.failed", "task.done", "knowledge.committed", "context.compacted", "connector.joined", "construction.progress", "building.completed", "operator.dispatched", "asset.verified", "asset.failed", "mode.selected", "simulation.tick", "economy.demand", "economy.construction", "economy.tax"];
export type EventType = typeof EVENT_TYPES[number];
export interface EventRecord {
    id: string;
    type: EventType;
    [key: string]: unknown;
}
export declare function setTimeSource(fn: () => number): void;
declare function emit(evt: EventRecord): EventRecord;
export declare const bus: {
    emit: typeof emit;
    subscribe(fn: (evt: EventRecord) => void): () => boolean;
    recent: () => EventRecord[];
};
export declare function makeEvent(type: EventType, refs?: Record<string, string>, detail?: string): EventRecord;
export declare function setMode(mode: "simulated" | "live"): void;
export declare function getMode(): "simulated" | "live";
/**
 * Inject an external (live) event. Shape: { type, character?, building?,
 * task?, detail?, ts? }. Returns true when accepted.
 */
export declare function injectLive(evt: Partial<EventRecord>): boolean;
export declare function externalDropped(): number;
export {};
//# sourceMappingURL=events.d.ts.map