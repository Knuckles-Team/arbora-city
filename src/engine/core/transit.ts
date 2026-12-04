/**
 * @file transit.ts
 * @description People route over walking, buses, trains, ferries and planes (CITY-TRAFFIC-R007).
 * `planTrip(from, to, at)` asks the hierarchical graph of CITY-TRAFFIC-R008.2 for the fastest route
 * over one graph of walking paths at 1.4 m/s, bus lines, train lines, ferries and flights. A transfer
 * costs 120 s and a wait costs half the line headway; both live in the search of `hierRoute`. The
 * planner returns legs `{ mode, from, to, depart, arrive }`, or `NO_ROUTE`, or `NAV_UNAVAILABLE`.
 */
import { upstreamRefusals } from '../arch/wasm'
import { hypot3 } from '../nav/hypot'
import type { NavNoRoute, NavPath, NavUnavailable, NavVec3 } from '../nav/types'
import { hierRoute, type CostHook, type HierLeg, type HierMode, type HierNodeInput, type TransitLink, type TransitMode } from './hierRoute'
import { validateTrainRoute } from './routes'
import type { NetworkManifest } from './network'

/** Cruising speeds in metres per second, used to turn line geometry into ride times. */
export const LINE_SPEED: Readonly<Record<'bus' | 'train' | 'flight', number>> = Object.freeze({ bus: 8, train: 25, flight: 200 })

/** A vehicle line over layout nodes: bus run routes, rail, or airport gates. */
export interface TransitLine {
  readonly id: string
  readonly mode: 'bus' | 'train' | 'flight'
  /** Node ids in running order; the line runs both ways. */
  readonly stops: readonly number[]
  readonly headwayS: number
  readonly speed?: number
}

/** Every mode a trip may use. */
export const ALL_MODES: readonly HierMode[] = Object.freeze(['walk', 'ferry', 'bus', 'train', 'flight'] as const)

/** The links of lines, with ride times from the distance between consecutive stops. */
export function linksOfLines(lines: readonly TransitLine[], nodes: readonly HierNodeInput[]): TransitLink[] {
  const pos = new Map(nodes.map((n) => [n.id, n.pos] as const))
  const links: TransitLink[] = []
  for (const line of lines) {
    for (let i = 1; i < line.stops.length; i++) {
      const a = pos.get(line.stops[i - 1])
      const b = pos.get(line.stops[i])
      if (!a || !b) throw new Error(`line ${line.id} names an unknown stop`)
      const d = hypot3(a[0] - b[0], a[1] - b[1], a[2] - b[2])
      links.push({ from: line.stops[i - 1], to: line.stops[i], mode: line.mode, line: line.id, travelS: d / (line.speed ?? LINE_SPEED[line.mode]), headwayS: line.headwayS })
    }
  }
  return links
}

/**
 * Train lines over the rail of the physical network: one line per pair of consecutive rail stations
 * that `validateTrainRoute` accepts. `nodeOf` maps a station id to its layout node.
 */
export function trainLinesFromNetwork(network: NetworkManifest, nodeOf: (stationId: string) => number | undefined, headwayS: number): TransitLine[] {
  const stations = network.stations.filter((s) => s.kind === 'rail').sort((a, b) => a.id.localeCompare(b.id))
  const lines: TransitLine[] = []
  for (let i = 1; i < stations.length; i++) {
    const a = nodeOf(stations[i - 1].id)
    const b = nodeOf(stations[i].id)
    if (a === undefined || b === undefined) continue
    if (!validateTrainRoute(network, stations[i - 1].id, stations[i].id).ok) continue
    lines.push({ id: `rail:${stations[i - 1].id}-${stations[i].id}`, mode: 'train', stops: [a, b], headwayS })
  }
  return lines
}

/** One leg of a trip. */
export interface TripLeg {
  readonly mode: HierMode
  readonly from: NavVec3
  readonly to: NavVec3
  readonly depart: number
  readonly arrive: number
  readonly line?: string
  /** A ferry rides as scenery, labelled so. */
  readonly scenery?: boolean
  /** Walking legs: the refined points. */
  readonly points: NavPath
}

/** The fastest trip. `nodes` lists the layout nodes it passes, in order. */
export interface Trip {
  readonly legs: readonly TripLeg[]
  readonly nodes: readonly number[]
  readonly depart: number
  readonly arrive: number
  /** True for a citizen with no event to act on: it rides only as scenery and is labelled so. */
  readonly scenery: boolean
}

/** Options of one `planTrip`. */
export interface PlanTripOptions {
  readonly modes?: readonly HierMode[]
  readonly costHook?: CostHook
  /** False for a citizen with no event to act on. Defaults to true. */
  readonly hasEvent?: boolean
}

const concat = (a: NavPath, b: NavPath): NavPath => {
  const out = new Float32Array(a.length + b.length - 3)
  out.set(a)
  out.set(b.subarray(3), a.length)
  return out
}

/**
 * Plan the fastest trip from `from` to `to` starting at `at` seconds.
 * @spec CITY-TRAFFIC-R007
 */
// spec: CITY-TRAFFIC-R007
export function planTrip(from: NavVec3, to: NavVec3, at: number, options: PlanTripOptions = {}): Trip | NavNoRoute | NavUnavailable {
  if (upstreamRefusals().has('recast')) return { code: 'NAV_UNAVAILABLE' }
  const route = hierRoute.find(from, to, options.modes ?? ALL_MODES, options.costHook)
  if ('code' in route) return route
  const legs: TripLeg[] = []
  const nodes: number[] = []
  let t = at
  const note = (id: number): void => {
    if (id > 0 && nodes[nodes.length - 1] !== id) nodes.push(id)
  }
  const first = route.legs[0]
  if (first) note(first.fromNode)
  const push = (leg: HierLeg, last: TripLeg | undefined): void => {
    note(leg.toNode)
    const depart = t + leg.transferS + leg.waitS
    const arrive = depart + (leg.mode === 'walk' ? leg.seconds - leg.waitS : leg.travelS)
    t = arrive
    const walkDepart = leg.mode === 'walk' ? t - leg.seconds : depart
    if (last && last.mode === leg.mode && (leg.mode === 'walk' || last.line === leg.line)) {
      legs[legs.length - 1] = { ...last, to: leg.to, arrive, points: leg.mode === 'walk' ? concat(last.points, leg.points) : last.points }
      return
    }
    legs.push({ mode: leg.mode, from: leg.from, to: leg.to, depart: leg.mode === 'walk' ? walkDepart : depart, arrive, line: leg.line, scenery: leg.scenery, points: leg.points })
  }
  for (const leg of route.legs) push(leg, legs[legs.length - 1])
  return { legs, nodes, depart: at, arrive: t, scenery: options.hasEvent === false }
}

export type { TransitMode }
