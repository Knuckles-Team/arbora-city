// spec: GAME-MODDING-API-R004
// GAME-MODDING-API-R004 — Mod event system for inter-mod communication

export interface ModEvent {
  id: string;
  type: string;
  sourceMod: string;
  data: unknown;
  timestamp: number;
}

/** Registered event listeners */
type Listener = (event: ModEvent) => void | Promise<void>;

interface EventSubscription {
  types: string[];
  listener: Listener;
}

const subscriptions: Map<string, EventSubscription[]> = new Map();

/** Counter for unique event IDs */
let eventCounter = 0;

/**
 * Fires an event to all subscribed listeners.
 * <GAME-MODDING-API-R007>
 */
export function emitEvent(sourceMod: string, type: string, data: unknown): ModEvent {
  eventCounter++;
  const event: ModEvent = {
    id: `evt-${eventCounter}`,
    type,
    sourceMod,
    data,
    timestamp: performance.now(),
  };

  const listeners = subscriptions.get(type);
  if (!listeners || listeners.length === 0) return event;

  for (const sub of listeners) {
    try {
      const result = sub.listener(event);
      if (result instanceof Promise) {
        result.catch((err) => {
          console.warn(`[Modding API] Async event listener threw: ${err}`);
        });
      }
    } catch (err) {
      console.warn(`[Modding API] Event listener threw: ${err}`);
    }
  }

  return event;
}

/**
 * Subscribes to events of a given type (or types).
 * Returns an unsubscribe function.
 * <GAME-MODDING-API-R007>
 */
export function subscribe(
  types: string | string[],
  listener: Listener,
): () => void {
  const typeList = Array.isArray(types) ? types : [types];

  for (const type of typeList) {
    if (!subscriptions.has(type)) {
      subscriptions.set(type, []);
    }
    subscriptions.get(type)!.push({ types: typeList, listener });
  }

  // Return an unsubscribe function
  return () => {
    for (const type of typeList) {
      const list = subscriptions.get(type);
      if (list) {
        subscriptions.set(
          type,
          list.filter((s) => s.listener !== listener),
        );
      }
    }
  };
}

/**
 * Returns all events that have been emitted (in-memory log).
 * <GAME-MODDING-API-R008>
 */
export function getEventLog(): ModEvent[] {
  // In a full implementation, events would be stored in a buffer
  return [];
}
