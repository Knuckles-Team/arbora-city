/**
 * @file pedestrians.ts
 * @description Wiring: schedules plan trips and crowds walk them (CITY-TRAFFIC-R008.5). These are the
 * plain functions the tick calls: `sendScheduleEvent` for the event half (schedule event -> `planTrip`)
 * and `stepPedestrians` for the walking half (`stepCrowd` moves the walking legs, rides and the end of
 * a trip advance with the clock). The simulation step in `src/engine/runtime/step.ts` calls them.
 * Interior legs hand off to the room graph at the door portal, outside this module.
 */
import type { NavUnavailable, NavNoRoute, NavVec3 } from '../nav/types'
import { hypot3 } from '../nav/hypot'
import { CitizenScheduleMachine, type ScheduleEvent } from './citizenSchedule'
import { CROWD_DT, addCrowdAgent, createCrowdAgents, crowdRowOf, removeCrowdAgent, setCrowdTarget, stepCrowd, type CrowdAgents, type CrowdStep } from './crowd'
import { planTrip, type Trip } from './transit'

/** A citizen the schedule machine drives. */
export interface Citizen {
  readonly id: number
  readonly machine: CitizenScheduleMachine
  /** Where the citizen is when not in the crowd. */
  position: NavVec3
  readonly home: NavVec3
  /** Set by `Depart`. */
  work: NavVec3 | null
  trip: Trip | null
  legIndex: number
}

/** The pedestrians of one session. */
export interface Pedestrians {
  readonly citizens: Map<number, Citizen>
  readonly agents: CrowdAgents
  /** Trips planned so far. */
  tripsPlanned: number
  /** Refusals of the last events, for the feed (`NO_ROUTE`, `NAV_UNAVAILABLE`). */
  readonly refusals: Array<{ citizen: number; code: 'NO_ROUTE' | 'NAV_UNAVAILABLE' }>
}

/** Pedestrians with room for `capacity` simultaneous walkers. */
export const createPedestrians = (capacity: number): Pedestrians => ({
  citizens: new Map(),
  agents: createCrowdAgents(capacity),
  tripsPlanned: 0,
  refusals: [],
})

/** Add a citizen at home. */
export function addCitizen(sim: Pedestrians, id: number, home: NavVec3, options: { bound?: boolean } = {}): Citizen {
  const citizen: Citizen = { id, machine: new CitizenScheduleMachine(options), position: home, home, work: null, trip: null, legIndex: 0 }
  sim.citizens.set(id, citizen)
  return citizen
}

const startLeg = (sim: Pedestrians, citizen: Citizen): void => {
  const trip = citizen.trip
  const leg = trip?.legs[citizen.legIndex]
  if (!trip || !leg || leg.mode !== 'walk') return
  if (crowdRowOf(sim.agents, citizen.id) < 0) addCrowdAgent(sim.agents, citizen.id, ...citizen.position)
  const row = crowdRowOf(sim.agents, citizen.id)
  setCrowdTarget(sim.agents, row, leg.to[0], leg.to[1], leg.to[2], leg.points)
}

/**
 * Send one schedule event to a citizen. `Depart` plans a trip to `target` (the first building of a
 * run), `Finish`, `GoOut` and `ComeHome` plan a trip home or out, and `Arrive` is sent by
 * `stepPedestrians` when a trip ends. Returns the trip, or the refusal; a refusal leaves the citizen
 * where it is.
 * @spec CITY-TRAFFIC-R008.5
 */
// spec: CITY-TRAFFIC-R008.5
export function sendScheduleEvent(sim: Pedestrians, citizenId: number, event: ScheduleEvent, at: number, target?: NavVec3): Trip | NavNoRoute | NavUnavailable | null {
  const citizen = sim.citizens.get(citizenId)
  if (!citizen) throw new Error(`unknown citizen ${citizenId}`)
  const destination = event === 'Depart' ? (target ?? citizen.work) : event === 'Finish' || event === 'ComeHome' ? citizen.home : event === 'GoOut' ? (target ?? citizen.position) : null
  if (!citizen.machine.accepts(event)) citizen.machine.send(event) // raises IllegalScheduleTransition
  if (!destination) {
    citizen.machine.send(event)
    return null
  }
  const trip = planTrip(citizen.position, destination, at, { hasEvent: citizen.machine.bound })
  sim.tripsPlanned++
  if ('code' in trip) {
    // A refused trip leaves the citizen where it is, in the state it was in.
    sim.refusals.push({ citizen: citizenId, code: trip.code })
    return trip
  }
  if (event === 'Depart' && target) citizen.work = target
  citizen.machine.send(event)
  citizen.trip = trip
  citizen.legIndex = 0
  startLeg(sim, citizen)
  return trip
}

/**
 * Move every walking citizen one tick: `stepCrowd` moves the walking legs; ride legs and the end of a
 * trip follow the clock `at` (seconds).
 * @spec CITY-TRAFFIC-R008.5
 */
// spec: CITY-TRAFFIC-R008.5
export function stepPedestrians(sim: Pedestrians, at: number, dt: number = CROWD_DT): CrowdStep | NavUnavailable {
  const moved = stepCrowd(sim.agents, dt)
  for (const citizen of [...sim.citizens.values()].sort((a, b) => a.id - b.id)) {
    const trip = citizen.trip
    if (!trip) continue
    const row = crowdRowOf(sim.agents, citizen.id)
    if (row >= 0) citizen.position = [sim.agents.px[row], sim.agents.py[row], sim.agents.pz[row]]
    let leg = trip.legs[citizen.legIndex]
    while (leg) {
      const done =
        leg.mode === 'walk'
          ? hypot3(citizen.position[0] - leg.to[0], citizen.position[1] - leg.to[1], citizen.position[2] - leg.to[2]) < 1
          : at >= leg.arrive
      if (!done) break
      const finished = crowdRowOf(sim.agents, citizen.id)
      if (finished >= 0) removeCrowdAgent(sim.agents, finished)
      citizen.position = leg.to
      citizen.legIndex++
      leg = trip.legs[citizen.legIndex]
      if (leg) startLeg(sim, citizen)
    }
    if (!leg) {
      citizen.trip = null
      citizen.machine.send('Arrive')
    }
  }
  return moved
}
