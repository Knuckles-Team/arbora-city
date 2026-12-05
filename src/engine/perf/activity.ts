// spec: CITY-PERF-R013.3
/**
 * @file activity.ts
 * @description Player activity is captured, categorised and aggregated. The
 * runtime appends one `ActivityEvent` (time, category, name) for each player
 * action. Categories are `travel`, `build`, `govern`, `craft`, `combat`,
 * `social`, `mission` and `system`. `aggregateActivity` buckets events by
 * minute and category and keeps 24 hours. An event with an unknown category
 * is stored under `system` and counted. Session duration is the sum of
 * `Playing` time of CITY-RUNTIME-R005.1. No event holds text typed by the
 * player: `capturePlayerAction` reads the action's type only, never its
 * payload fields. Caller chain: `CityHandle.dispatch` -> `capturePlayerAction`
 * -> `captureActivity` -> `aggregateActivity`.
 */

/** The eight activity categories. */
export const ACTIVITY_CATEGORIES = ['travel', 'build', 'govern', 'craft', 'combat', 'social', 'mission', 'system'] as const

/** One activity category. */
export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number]

/** One captured player action. */
export interface ActivityEvent {
  /** Simulation time in milliseconds since the city started. */
  time: number
  /** One of the eight categories; anything else is stored under `system` and counted. */
  category: ActivityCategory
  /** The action name from the dispatch table — never text typed by the player. */
  name: string
}

/** One minute bucket of the aggregate. */
export interface ActivityBucket {
  /** The bucket's minute start, in milliseconds since the city started. */
  minute: number
  /** Events per category in this minute; every category is present. */
  counts: Record<ActivityCategory, number>
  /** Events in this minute. */
  total: number
}

/** The aggregate of the kept window. */
export interface ActivityAggregate {
  /** The kept buckets, ascending by minute. */
  buckets: ActivityBucket[]
  /** Events per category over the kept window. */
  perCategory: Record<ActivityCategory, number>
  /** Events whose category was unknown and stored under `system`. */
  unknownCount: number
  /** Session duration in milliseconds: the sum of `Playing` time of R005.1. */
  durationMs: number
}

const MINUTE_MS = 60_000
/** The aggregate keeps 24 hours of events. */
const KEEP_MS = 24 * 60 * MINUTE_MS

/** The categories of the dispatch verbs; an unmapped verb is `system`. */
const ACTION_CATEGORIES: Readonly<Record<string, ActivityCategory>> = Object.freeze({
  onboard: 'travel',
  focus: 'travel',
  startTour: 'travel',
  enterBuilding: 'travel',
  exitInterior: 'travel',
  toggleFirstPerson: 'travel',
  layoutEdit: 'build',
  confirm: 'govern',
  openDialogue: 'social',
  sendDialogue: 'social',
  closeDialogue: 'social',
})

/** The category of one dispatch verb; an unknown verb is `system`. */
export function categoryForAction(actionType: string): ActivityCategory {
  return ACTION_CATEGORIES[actionType] ?? 'system'
}

const events: ActivityEvent[] = []
let unknownCount = 0

/**
 * Append one activity event: an event with an unknown category is stored
 * under `system` and counted.
 */
export function captureActivity(event: ActivityEvent): void {
  const known = (ACTIVITY_CATEGORIES as readonly string[]).includes(event.category)
  const category = known ? event.category : 'system'
  if (!known) unknownCount += 1
  events.push({ time: event.time, category, name: event.name })
}

/**
 * Capture one player action (CITY-PERF-R013.3): the event holds the action's
 * type as its name and its mapped category. The action's payload fields are
 * never read, so no text typed by the player reaches the log.
 */
export function capturePlayerAction(action: { type: string }, timeMs: number): void {
  captureActivity({ time: timeMs, category: categoryForAction(action.type), name: action.type })
}

/** The captured events, oldest first. */
export function activityEvents(): readonly ActivityEvent[] {
  return events
}

/** Empty the log and the unknown counter: scene teardown and tests. */
export function resetActivity(): void {
  events.length = 0
  unknownCount = 0
}

/**
 * Bucket the kept events by minute and category (CITY-PERF-R013.3). Events
 * older than 24 hours before `nowMs` are dropped. `durationMs` is the
 * session's `Playing` time, the sum of CITY-RUNTIME-R005.1's counted ticks.
 */
export function aggregateActivity(nowMs: number, durationMs: number): ActivityAggregate {
  const cutoff = nowMs - KEEP_MS
  const kept = events.filter((event) => event.time >= cutoff)
  if (kept.length !== events.length) {
    events.length = 0
    for (const event of kept) events.push(event)
  }
  const buckets = new Map<number, ActivityBucket>()
  const perCategory: Record<ActivityCategory, number> = {
    travel: 0,
    build: 0,
    govern: 0,
    craft: 0,
    combat: 0,
    social: 0,
    mission: 0,
    system: 0,
  }
  for (const event of kept) {
    const minute = Math.floor(event.time / MINUTE_MS) * MINUTE_MS
    let bucket = buckets.get(minute)
    if (!bucket) {
      bucket = {
        minute,
        counts: { travel: 0, build: 0, govern: 0, craft: 0, combat: 0, social: 0, mission: 0, system: 0 },
        total: 0,
      }
      buckets.set(minute, bucket)
    }
    bucket.counts[event.category] += 1
    bucket.total += 1
    perCategory[event.category] += 1
  }
  return {
    buckets: [...buckets.values()].sort((a, b) => a.minute - b.minute),
    perCategory,
    unknownCount,
    durationMs,
  }
}