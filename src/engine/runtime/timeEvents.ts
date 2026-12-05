// spec: CITY-RUNTIME-R005.4
/**
 * @file timeEvents.ts
 * @description Time events fire at game-minute boundaries. The clock sample
 * carries the game minute — `floor(clockS / 60)` of the time of day — and
 * `advanceTimeEvents` fires the named events `minute`, `hour`, `dawn`,
 * `noon`, `dusk` and `midnight` when the game minute crosses their boundary:
 * at most once per boundary per tick, even if one tick spans several minutes
 * at 10 times speed. Subscribers register by name. Events are part of the
 * replayed state and are not wall-clock events: the same clock trajectory
 * always fires the same sequence, so a replayed run fires the events of the
 * run it replays. The day marks follow the light cycle of R002.2: midnight
 * 00:00, dawn 06:00, noon 12:00 and dusk 18:00. Caller chain: `step` in
 * `src/engine/runtime/step.ts` -> `advanceTimeEvents`.
 */

/** The named events, in firing order. */
export const TIME_EVENT_NAMES = ['minute', 'hour', 'dawn', 'noon', 'dusk', 'midnight'] as const

/** One named time event. */
export type TimeEventName = (typeof TIME_EVENT_NAMES)[number]

/** One fired time event. */
export interface TimeEvent {
  name: TimeEventName
  /** The game minute whose boundary was crossed: the minute of the game day, 0 = 00:00. */
  minute: number
  /** The clock time of the crossing, in seconds since midnight. */
  clockS: number
}

/** The game minutes of the four day marks (R002.2's light cycle). */
const DAY_MARK_BY_MINUTE: Readonly<Record<number, TimeEventName>> = Object.freeze({
  0: 'midnight',
  360: 'dawn',
  720: 'noon',
  1080: 'dusk',
})

const MINUTE_S = 60
const MINUTES_PER_DAY = 1440

type Listener = (event: TimeEvent) => void
const listeners = new Map<TimeEventName, Set<Listener>>()

/** Register a subscriber by name; the returned function unregisters it. */
export function onTimeEvent(name: TimeEventName, listener: Listener): () => void {
  let set = listeners.get(name)
  if (!set) {
    set = new Set()
    listeners.set(name, set)
  }
  set.add(listener)
  return () => {
    set.delete(listener)
  }
}

/** Drop every subscriber: scene teardown and tests. */
export function resetTimeEvents(): void {
  listeners.clear()
}

const NO_EVENTS: readonly TimeEvent[] = Object.freeze([])

/**
 * Advance the time events from one clock sample to the next (CITY-RUNTIME-
 * R005.4): every game-minute boundary between the two samples fires once —
 * `minute` at every boundary, `hour` at every hour, and the day marks at
 * their minutes — and the fired events go to the subscribers of their name.
 * The clock is assumed to move forward, past midnight by wrapping; a tick
 * that spans several minutes fires each of its crossed boundaries once. The
 * returned list is the same sequence a replay of the same clock trajectory
 * fires.
 */
export function advanceTimeEvents(prevClockS: number, nextClockS: number): readonly TimeEvent[] {
  const fired: TimeEvent[] = []
  const prevMinute = Math.floor(prevClockS / MINUTE_S)
  const nextMinute = Math.floor(nextClockS / MINUTE_S)
  const fire = (name: TimeEventName, minute: number): void => {
    const event: TimeEvent = { name, minute, clockS: nextClockS }
    fired.push(event)
    const set = listeners.get(name)
    if (set) for (const listener of set) listener(event)
  }
  const emit = (absolute: number): void => {
    const minute = ((absolute % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
    fire('minute', minute)
    if (minute % 60 === 0) fire('hour', minute)
    const mark = DAY_MARK_BY_MINUTE[minute]
    if (mark !== undefined) fire(mark, minute)
  }
  if (nextMinute >= prevMinute) {
    for (let m = prevMinute + 1; m <= nextMinute; m++) emit(m)
  } else {
    // The tick wrapped past midnight: the boundaries run to the end of the
    // day and restart at midnight.
    for (let m = prevMinute + 1; m < MINUTES_PER_DAY; m++) emit(m)
    for (let m = 0; m <= nextMinute; m++) emit(m)
  }
  return fired.length === 0 ? NO_EVENTS : fired
}