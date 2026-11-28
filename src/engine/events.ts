// The single typed event bus. Every visible behaviour in the city is driven
// by an event emitted here.

// ---- Event types -------------------------------------------------------------

export const EVENT_TYPES = [
  "character.spawned", "character.idle", "character.traveling",
  "character.sleeping", "character.waking",
  "task.assigned", "task.queued", "task.pending_approval", "task.approved",
  "tool.call", "tool.result", "task.failed", "task.done",
  "knowledge.committed", "context.compacted",
  "connector.joined", "construction.progress", "building.completed",
  "operator.dispatched", "asset.verified", "asset.failed", "mode.selected",
  "simulation.tick", "economy.demand", "economy.construction", "economy.tax",
] as const;

export type EventType = typeof EVENT_TYPES[number];

// ---- Event record ------------------------------------------------------------

export interface EventRecord {
  id: string;
  type: EventType;
  [key: string]: unknown;
}

// ---- Bus state ---------------------------------------------------------------

let seq = 0;
const listeners = new Set<(evt: EventRecord) => void>();
const recent: EventRecord[] = [];
const MAX_RECENT = 200;

let timeSource: (() => number) | null = null;
export function setTimeSource(fn: () => number): void { timeSource = fn; }

function emit(evt: EventRecord): EventRecord {
  evt.id = `ev-${++seq}`;
  evt.ts = (evt as any).ts ?? (timeSource ? timeSource() : 0);
  recent.push(evt);
  if (recent.length > MAX_RECENT) recent.shift();
  for (const fn of listeners) {
    try { fn(evt); } catch {
      // A broken subscriber must not kill the city (fail visibly, not silently).
      console.warn("[events] subscriber failed for", evt.type);
    }
  }
  return evt;
}

// ---- Public API --------------------------------------------------------------

export const bus = {
  emit,
  subscribe(fn: (evt: EventRecord) => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  recent: (): EventRecord[] => recent.slice(),
};

export function makeEvent(type: EventType, refs: Record<string, string> = {}, detail = ""): EventRecord {
  if (!EVENT_TYPES.includes(type)) {
    console.warn("[events] unknown type", type);
  }
  return { type, ...refs, detail } as EventRecord;
}

// ---- Live bridge / mode control ----------------------------------------------

let liveMode = "simulated";
let droppedExternal = 0;

export function setMode(mode: "simulated" | "live"): void {
  liveMode = mode;
  emit(makeEvent("mode.selected", { mode }, mode === "simulated" ? "Running on the deterministic simulation" : "Streaming live platform events"));
}

export function getMode(): "simulated" | "live" {
  return liveMode;
}

/**
 * Inject an external (live) event. Shape: { type, character?, building?,
 * task?, detail?, ts? }. Returns true when accepted.
 */
export function injectLive(evt: Partial<EventRecord>): boolean {
  if (!evt || typeof evt.type !== "string") return false;
  if (!EVENT_TYPES.includes(evt.type as EventType)) {
    droppedExternal++;
    return false;
  }
  emit(evt as EventRecord);
  return true;
}

export function externalDropped(): number {
  return droppedExternal;
}

// ---- Debug / bridge ---------------------------------------------------------

if (typeof window !== "undefined") {
  (window as any).ArboraCity = {
    mode: getMode,
    emit: injectLive,
    subscribe: bus.subscribe,
  };
}
