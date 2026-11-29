// GAME-ANIMATIONS-CORE-R004 — Trigger animation event at a specific frame

/** Animation event listener callback. */
export type AnimationEventListener = (eventName: string, frame: number, data?: unknown) => void;

/** Registered event per animation clip. */
interface ClipEvent {
  frame: number;      // normalized 0-1
  eventName: string;
  data?: unknown;
}

const clipEvents = new Map<string, ClipEvent[]>();
const globalListeners = new Set<AnimationEventListener>();

/**
 * Register an event at a specific frame on a clip.
 * @param clipName — the animation clip name
 * @param frame — normalized frame position (0-1)
 * @param eventName — event name
 * @param data — optional event data
 */
export function registerEvent(
  clipName: string,
  frame: number,
  eventName: string,
  data?: unknown,
): void {
  const events = clipEvents.get(clipName) ?? [];
  events.push({ frame, eventName, data });
  clipEvents.set(clipName, events);
}

/**
 * Register a global animation event listener.
 * @param listener — callback called on every animation event
 */
export function onEvent(listener: AnimationEventListener): void {
  globalListeners.add(listener);
}

/**
 * Unregister a global listener.
 * @param listener — the callback to remove
 */
export function offEvent(listener: AnimationEventListener): void {
  globalListeners.delete(listener);
}

/**
 * Fire events for a character's current playhead.
 * Triggers all events at or before the current playhead for the current clip.
 * @param characterId — the character identifier
 * @param playhead — current normalized playhead (0-1)
 */
export function fireEvents(characterId: string, playhead: number): void {
  const state = globalState.get(characterId);
  if (!state) return;

  const clip = state.currentAnimation;
  if (!clip) return;

  const events = clipEvents.get(clip);
  if (!events) return;

  for (const event of events) {
    if (event.frame <= playhead) {
      for (const listener of globalListeners) {
        listener(event.eventName, event.frame, event.data);
      }
    }
  }
}

/** Internal state store (shared with state.ts in production). */
const globalState = new Map<string, { currentAnimation: string | null }>();
