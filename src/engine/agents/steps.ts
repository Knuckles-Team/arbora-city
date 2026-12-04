/**
 * @file steps.ts
 * @description An inhabitant's trips reuse the one router (CITY-AGENTS-R009). A registered agent's
 * walking is a trip request on the pedestrian router: every move is one `planTrip(from, to, modes)`
 * call and this module adds no search of its own. Ties between equal routes go to the lower node id
 * (the router orders neighbours by id). A destination with no path leaves the citizen in place and
 * adds one feed line naming the missing link.
 */
import { tileOf, type NavVec3 } from '../nav/types'
import type { HierMode } from '../core/hierRoute'
import { planTrip, type Trip } from '../core/transit'

/** One citizen that is a registered agent's inhabitant. */
export interface Inhabitant {
  readonly id: number
  readonly name: string
  readonly position: NavVec3
}

/** Where an inhabitant is going: a door, a building or a gate. */
export interface Destination {
  readonly label: string
  readonly position: NavVec3
}

/** The line the city feed shows. */
export type FeedSink = (line: string) => void

/** The walking and transit modes an inhabitant uses. */
export const INHABITANT_MODES: readonly HierMode[] = Object.freeze(['walk', 'bus', 'train', 'ferry', 'flight'] as const)

const chunkName = (p: NavVec3): string => {
  const [tx, tz] = tileOf(p[0], p[2])
  return `chunk ${tx},${tz}`
}

/**
 * Plan one move. Returns the trip, or null with one feed line when there is no path.
 * @spec CITY-AGENTS-R009
 */
// spec: CITY-AGENTS-R009
export function planInhabitantTrip(who: Inhabitant, to: Destination, at: number, feed: FeedSink, modes: readonly HierMode[] = INHABITANT_MODES): Trip | null {
  const trip = planTrip(who.position, to.position, at, { modes })
  if ('code' in trip) {
    const from = chunkName(who.position)
    const goal = chunkName(to.position)
    const link =
      trip.code === 'NAV_UNAVAILABLE' ? 'navigation is unavailable' : from === goal ? `no walkable approach inside ${goal}` : `no path links ${from} to ${goal}`
    feed(`${who.name} cannot reach ${to.label}: ${link}`)
    return null
  }
  return trip
}
