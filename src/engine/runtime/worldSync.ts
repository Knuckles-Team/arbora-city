/**
 * @file worldSync.ts
 * @description The `world` snapshot message (CITY-RUNTIME-R001.1, CITY-RUNTIME-R002.5).
 * The simulation worker owns the city world; after every tick `createWorldSender`
 * collects what changed as a delta keyed by entity id, each changed record
 * replacing the old one whole. The main thread's `createWorldMirror` patches its
 * own `world` in place by id, so every reference a renderer holds stays valid,
 * re-emits the forwarded bus events in order, and interpolates the moving
 * records between the last two messages. The two halves share this one file so
 * the message and its reader cannot drift apart.
 */
// spec: CITY-RUNTIME-R001.1, CITY-RUNTIME-R002.5
import type { WeatherView } from '../render/weather'
import { applyEffectsState, effectsState, type EffectsState, type SourceEvent } from '../core/effects'
import { applyEconomyMirror, economyMirror, type EconomyMirror } from '../core/economy'
import { bus, type CityEvent } from '../core/events'
import { world } from '../core/sim'
import type { TrafficFleet, TrafficRoute } from '../core/render3d/traffic'
import type { WaterVessel } from '../core/waterways'
import { TICK_MS } from './constants'

type World = typeof world

/** The small values that change every tick. */
export interface WorldScalars {
  day: number
  clock: number
  absGameS: number
  activity: World['activity']
  characterTargetCount: number
  commercialFootTraffic: number
  initialized: boolean
  stats: World['stats']
  firstVisit: World['firstVisit']
}

/** Records and structures that change rarely; each is sent whole when its reference or length changed. */
export interface WorldStatics {
  connectors: World['connectors']
  overflow: World['overflow']
  homes: World['homes']
  regionalMassing: World['regionalMassing']
  regionalPlants: World['regionalPlants']
  roadGraph: World['roadGraph']
  districtStyles: World['districtStyles']
  layoutDoc: World['layoutDoc']
}

/** One traffic route's motion, the part that changes every tick: distance, waitingAt, waited, passed, speed. */
type RouteMotion = [number, number | null, number, number | null, number]
/** One water vessel's live part: leg, direction, x, z, heading, speed. */
type VesselLive = [number, 1 | -1, number, number, number, number]

export interface WorldDelta {
  type: 'world'
  /** City ticks since the run started. */
  tick: number
  /** Worker ticks since the run started. */
  wallTick: number
  /** What the run's elements are: `demo` for every element of a demo run, `live` for a served one (CITY-SOURCE-R006). */
  provenance: 'demo' | 'live'
  /** True when the message carries every record: the first one after a boot and after a scrub. */
  full: boolean
  scenarioState: string | null
  scalars: WorldScalars
  /** Changed records as JSON, keyed by id; `order` is present when the roster changed. */
  characters?: { order?: string[]; changed: Record<string, string> }
  buildings?: { changed: Record<string, string>; removed: string[] }
  plots?: { length: number; changed: Record<number, string> }
  tasks?: string
  actions?: string
  avatars?: string
  statics?: Partial<WorldStatics>
  /** Counts the road graph changes; a renderer rebuilds its roads when it moves. */
  roadGraphVersion: number
  traffic?: { routes: TrafficRoute[] | null; routeError?: string }
  trafficLive?: { elapsed: number; economyKey?: string; motions: RouteMotion[] }
  waterStatic?: { kind: WaterVessel['kind']; route: WaterVessel['route']; maxSpeed: number }[]
  waterLive?: VesselLive[]
  economy?: string
  effects?: string
  /** The weather machine's view, when it changed (CITY-RENDER-R002.3). */
  weather?: WeatherView
  busEvents: CityEvent[]
  /** The source events the worker applied this tick, for the debug view's event tail. */
  applied: SourceEvent[]
}

const sig = (value: unknown): string => JSON.stringify(value)

/** Collect the changed records of one keyed collection. */
function diffRecords<T>(
  current: Iterable<[string, T]>,
  cache: Map<string, string>,
): { changed: Record<string, string>; removed: string[]; ids: string[]; membership: boolean } {
  const changed: Record<string, string> = {}
  const seen = new Set<string>()
  const ids: string[] = []
  let membership = false
  for (const [id, record] of current) {
    seen.add(id)
    ids.push(id)
    const next = sig(record)
    const prev = cache.get(id)
    if (prev === undefined) membership = true
    if (prev !== next) {
      changed[id] = next
      cache.set(id, next)
    }
  }
  const removed: string[] = []
  for (const id of cache.keys()) {
    if (!seen.has(id)) {
      removed.push(id)
      membership = true
    }
  }
  for (const id of removed) cache.delete(id)
  return { changed, removed, ids, membership }
}

export interface WorldSender {
  /** The delta since the last call; `full` resends every record. */
  delta(args: { tick: number; wallTick: number; provenance: 'demo' | 'live'; scenarioState: string | null; full?: boolean; busEvents: CityEvent[]; applied: SourceEvent[]; weather: WeatherView }): WorldDelta
}

/** The worker's half: it reads the worker's `world` and remembers what it last sent. */
export function createWorldSender(): WorldSender {
  const characters = new Map<string, string>()
  const buildings = new Map<string, string>()
  const plots = new Map<string, string>()
  let order: string[] = []
  let plotCount = -1
  let tasks = ''
  let actions = ''
  let avatars = ''
  let economyChanged = true
  let networksSig = ''
  let lastMarkers: { plotIndex: number; zoneType: string; demand: number }[] = []
  let effects = ''
  let weatherSig = ''
  let roadGraphVersion = 0
  let lastRoadGraph: World['roadGraph'] | undefined
  let lastTraffic: World['traffic'] | undefined
  let lastRoutes: TrafficRoute[] | undefined
  let lastWater: World['waterFleet'] | undefined
  let lastWaterCount = -1
  const lastStatic: Partial<Record<keyof WorldStatics, { ref: unknown; length: number }>> = {}

  const staticChanged = <K extends keyof WorldStatics>(key: K, value: World[K], full: boolean): boolean => {
    const length = Array.isArray(value) ? value.length : -1
    const last = lastStatic[key]
    if (!full && last && last.ref === value && last.length === length) return false
    lastStatic[key] = { ref: value, length }
    return true
  }

  return {
    delta({ tick, wallTick, provenance, scenarioState, full = false, busEvents, applied, weather }) {
      if (full) {
        characters.clear()
        buildings.clear()
        plots.clear()
        order = []
        plotCount = -1
        tasks = actions = avatars = effects = networksSig = weatherSig = ''
        lastMarkers = []
        economyChanged = true
        lastTraffic = undefined
        lastWater = undefined
        lastWaterCount = -1
        lastRoadGraph = undefined
      }
      const out: WorldDelta = {
        type: 'world',
        tick,
        wallTick,
        provenance,
        full,
        scenarioState,
        scalars: {
          day: world.day,
          clock: world.clock,
          absGameS: world.absGameS,
          activity: world.activity,
          characterTargetCount: world.characterTargetCount,
          commercialFootTraffic: world.commercialFootTraffic,
          initialized: world.initialized,
          stats: { ...world.stats },
          firstVisit: world.firstVisit ? { ...world.firstVisit } : null,
        },
        roadGraphVersion,
        busEvents,
        applied,
      }

      const chars = diffRecords(
        world.characters.map((c) => [c.id, c] as [string, typeof c]),
        characters,
      )
      const sameOrder = chars.ids.length === order.length && chars.ids.every((id, i) => id === order[i])
      if (Object.keys(chars.changed).length > 0 || !sameOrder) {
        out.characters = { changed: chars.changed, ...(sameOrder ? {} : { order: chars.ids }) }
        order = chars.ids
      }
      const blds = diffRecords(Object.entries(world.buildings), buildings)
      if (Object.keys(blds.changed).length > 0 || blds.removed.length > 0) out.buildings = { changed: blds.changed, removed: blds.removed }
      const plotDiff = diffRecords(
        world.plots.map((p, i) => [String(i), p] as [string, typeof p]),
        plots,
      )
      if (Object.keys(plotDiff.changed).length > 0 || plotCount !== world.plots.length) {
        out.plots = { length: world.plots.length, changed: plotDiff.changed as unknown as Record<number, string> }
        plotCount = world.plots.length
      }
      const nextTasks = sig(world.tasks)
      if (nextTasks !== tasks) out.tasks = tasks = nextTasks
      const nextActions = sig(world.actions)
      if (nextActions !== actions) out.actions = actions = nextActions
      const nextAvatars = sig(world.avatars)
      if (nextAvatars !== avatars) out.avatars = avatars = nextAvatars

      const statics: Partial<WorldStatics> = {}
      const keys: (keyof WorldStatics)[] = ['connectors', 'overflow', 'homes', 'regionalMassing', 'regionalPlants', 'roadGraph', 'districtStyles', 'layoutDoc']
      for (const key of keys) {
        if (staticChanged(key, world[key], full)) (statics as Record<string, unknown>)[key] = world[key]
      }
      if (world.roadGraph !== lastRoadGraph) {
        lastRoadGraph = world.roadGraph
        roadGraphVersion++
        out.roadGraphVersion = roadGraphVersion
      }
      if (Object.keys(statics).length > 0) out.statics = statics

      const fleet: TrafficFleet | null = world.traffic
      if (fleet !== lastTraffic || (fleet && fleet.routes !== lastRoutes)) {
        lastTraffic = fleet
        lastRoutes = fleet?.routes
        out.traffic = { routes: fleet ? fleet.routes : null, ...(fleet?.routeError ? { routeError: fleet.routeError } : {}) }
      }
      if (fleet) {
        out.trafficLive = {
          elapsed: fleet.elapsed,
          ...(fleet.economyKey === undefined ? {} : { economyKey: fleet.economyKey }),
          motions: fleet.routes.map((r) => [r.motion.distance, r.motion.waitingAt, r.motion.waited, r.motion.passed, r.speed] as RouteMotion),
        }
      }
      if (world.waterFleet !== lastWater || world.waterFleet.length !== lastWaterCount) {
        lastWater = world.waterFleet
        lastWaterCount = world.waterFleet.length
        out.waterStatic = world.waterFleet.map((v) => ({ kind: v.kind, route: v.route, maxSpeed: v.maxSpeed }))
      }
      out.waterLive = world.waterFleet.map((v) => [v.leg, v.direction, v.x, v.z, v.heading, v.speed] as VesselLive)

      // The demand markers are thousands of records rebuilt each economy tick: compare them field by field and
      // serialise only on a change, so a tick that changes nothing costs a loop and not 300 kB of JSON.
      const mirrored = economyMirror()
      const nets = sig(mirrored.serviceNetworks)
      const markers = mirrored.demandMarkers
      let same = nets === networksSig && markers.length === lastMarkers.length
      for (let i = 0; same && i < markers.length; i++) {
        const a = markers[i]
        const b = lastMarkers[i]
        same = a.plotIndex === b.plotIndex && a.zoneType === b.zoneType && a.demand === b.demand
      }
      if (!same || economyChanged) {
        networksSig = nets
        lastMarkers = markers.map((m) => ({ plotIndex: m.plotIndex, zoneType: m.zoneType, demand: m.demand }))
        out.economy = sig(mirrored)
        economyChanged = false
      }
      const nextEffects = sig(effectsState())
      if (nextEffects !== effects) out.effects = effects = nextEffects
      const nextWeather = sig(weather)
      if (nextWeather !== weatherSig) {
        out.weather = weather
        weatherSig = nextWeather
      }
      return out
    },
  }
}

/** Replace the contents of `target` with those of `source`, keeping `target` itself. */
function replaceContents(target: Record<string, unknown>, source: Record<string, unknown>): void {
  for (const key of Object.keys(target)) if (!(key in source)) delete target[key]
  Object.assign(target, source)
}

function replaceArray<T>(target: T[], source: readonly T[]): void {
  target.length = 0
  for (const item of source) target.push(item)
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
/** The shortest-path blend of two angles. */
// spec: CITY-RUNTIME-R001.4 -- the interpolation primitives: the
// shortest-path angle blend and the placement distance above which a move
// is not blended.
const lerpAngle = (a: number, b: number, t: number): number => {
  let d = (b - a) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  else if (d < -Math.PI) d += Math.PI * 2
  return a + d * t
}
/** A move longer than this is a placement, not a walk; it is not blended. */
const TELEPORT_M = 12

interface Blend {
  px: number
  pz: number
  pf: number
  cx: number
  cz: number
  cf: number
}

/** What a message changed, for the runtime to refresh what depends on it. */
export interface WorldApplied {
  full: boolean
  roadGraph: boolean
  tick: number
  scenarioState: string | null
  /** The scene forms changed in this message. */
  effects: boolean
}

export interface WorldMirror {
  /** Patch the mirrored `world` with one message and re-emit its bus events. */
  apply(delta: WorldDelta, nowMs: number): WorldApplied
  /** Place every moving record between the last two messages for the frame at `nowMs`. */
  interpolate(nowMs: number): void
  readonly tick: number
  readonly scenarioState: string | null
  /** The weather the last message carried (CITY-RENDER-R002.3). */
  readonly weather: WeatherView
}

/** The main thread's half: it writes the main thread's `world` and never steps it. */
export function createWorldMirror(): WorldMirror {
  let arrivedMs = 0
  let tick = 0
  let scenarioState: string | null = null
  let weather: WeatherView = { state: 'Clear', from: 'Clear', alpha: 1 }
  let roadGraphVersion = -1
  const blends = new Map<string, Blend>()
  let routeBlend: { prev: number[]; cur: number[] } = { prev: [], cur: [] }
  let vesselBlend: { prev: number[][]; cur: number[][] } = { prev: [], cur: [] }
  const mutable = world as unknown as Record<string, unknown>

  const taskById = (): Map<string, unknown> => new Map(world.tasks.map((t) => [t.id, t]))

  return {
    apply(delta, nowMs) {
      arrivedMs = nowMs
      tick = delta.tick
      scenarioState = delta.scenarioState
      if (delta.full) {
        world.characters.length = 0
        for (const id of Object.keys(world.buildings)) delete world.buildings[id]
        world.plots.length = 0
        blends.clear()
      }
      const s = delta.scalars
      world.day = s.day
      world.clock = s.clock
      world.absGameS = s.absGameS
      world.activity = s.activity
      world.characterTargetCount = s.characterTargetCount
      world.commercialFootTraffic = s.commercialFootTraffic
      world.initialized = s.initialized
      Object.assign(world.stats, s.stats)
      world.firstVisit = s.firstVisit

      const st = delta.statics
      if (st) {
        for (const key of ['connectors', 'overflow', 'homes', 'regionalMassing', 'regionalPlants'] as const) {
          const value = st[key]
          if (value) replaceArray(world[key] as unknown[], value as unknown[])
        }
        if ('roadGraph' in st) world.roadGraph = st.roadGraph ?? null
        if (st.districtStyles) world.districtStyles = st.districtStyles
        if ('layoutDoc' in st) world.layoutDoc = st.layoutDoc ?? null
      }
      let roadChanged = false
      if (delta.roadGraphVersion !== roadGraphVersion) {
        roadGraphVersion = delta.roadGraphVersion
        roadChanged = true
      }

      if (delta.tasks !== undefined) replaceArray(world.tasks, JSON.parse(delta.tasks) as World['tasks'])
      if (delta.actions !== undefined) replaceArray(world.actions, JSON.parse(delta.actions) as World['actions'])
      if (delta.avatars !== undefined) replaceArray(world.avatars, JSON.parse(delta.avatars) as World['avatars'])

      if (delta.plots) {
        while (world.plots.length < delta.plots.length) world.plots.push({} as World['plots'][number])
        world.plots.length = delta.plots.length
        for (const [index, json] of Object.entries(delta.plots.changed)) replaceContents(world.plots[Number(index)] as never, JSON.parse(json))
      }
      if (delta.buildings) {
        for (const id of delta.buildings.removed) delete world.buildings[id]
        for (const [id, json] of Object.entries(delta.buildings.changed)) {
          const record = JSON.parse(json) as Record<string, unknown>
          const existing = world.buildings[id] as unknown as Record<string, unknown> | undefined
          if (existing) replaceContents(existing, record)
          else (world.buildings as Record<string, unknown>)[id] = record
        }
      }
      if (delta.characters) {
        const byId = new Map(world.characters.map((c) => [c.id, c]))
        const touched = new Set<string>()
        for (const [id, json] of Object.entries(delta.characters.changed)) {
          const record = JSON.parse(json) as Record<string, unknown>
          const existing = byId.get(id) as unknown as Record<string, unknown> | undefined
          const target = existing ?? record
          const before = blends.get(id)
          const old = before ? { x: before.cx, z: before.cz, f: before.cf } : null
          if (existing) replaceContents(existing, record)
          else byId.set(id, record as never)
          const pos = (target.pos ?? { x: 0, z: 0 }) as { x: number; z: number }
          const facing = Number(target.facing ?? 0)
          const jump = old ? Math.hypot(pos.x - old.x, pos.z - old.z) > TELEPORT_M : true
          blends.set(id, { px: jump || !old ? pos.x : old.x, pz: jump || !old ? pos.z : old.z, pf: jump || !old ? facing : old.f, cx: pos.x, cz: pos.z, cf: facing })
          touched.add(id)
        }
        if (delta.characters.order) {
          const next = delta.characters.order.map((id) => byId.get(id)).filter((c): c is NonNullable<typeof c> => c !== undefined)
          replaceArray(world.characters, next)
          for (const id of [...blends.keys()]) if (!delta.characters.order.includes(id)) blends.delete(id)
        }
        for (const [id, b] of blends) {
          if (touched.has(id)) continue
          b.px = b.cx
          b.pz = b.cz
          b.pf = b.cf
        }
      } else {
        for (const b of blends.values()) {
          b.px = b.cx
          b.pz = b.cz
          b.pf = b.cf
        }
      }
      // A character holds the task object the worker's list holds.
      const tasks = taskById()
      for (const c of world.characters) {
        const t = (c as unknown as { task: { id: string } | null }).task
        if (t) (c as unknown as { task: unknown }).task = tasks.get(t.id) ?? t
      }

      if (delta.traffic) {
        world.traffic = delta.traffic.routes
          ? ({ graph: world.roadGraph as NonNullable<World['roadGraph']>, routes: delta.traffic.routes, elapsed: 0, positions: [], ...(delta.traffic.routeError ? { routeError: delta.traffic.routeError } : {}) } as TrafficFleet)
          : null
        routeBlend = { prev: [], cur: [] }
      }
      if (delta.trafficLive && world.traffic) {
        const fleet = world.traffic
        fleet.elapsed = delta.trafficLive.elapsed
        fleet.economyKey = delta.trafficLive.economyKey
        routeBlend.prev = routeBlend.cur.length === fleet.routes.length ? routeBlend.cur : delta.trafficLive.motions.map((m) => m[0])
        routeBlend.cur = delta.trafficLive.motions.map((m) => m[0])
        delta.trafficLive.motions.forEach((m, i) => {
          const route = fleet.routes[i]
          if (!route) return
          route.motion.waitingAt = m[1]
          route.motion.waited = m[2]
          route.motion.passed = m[3]
          route.speed = m[4]
          route.motion.distance = m[0]
          fleet.positions[i] = m[0]
        })
      }

      if (delta.waterStatic) {
        world.waterFleet = delta.waterStatic.map((v) => ({ kind: v.kind, route: v.route, maxSpeed: v.maxSpeed, leg: 0, direction: 1, x: 0, z: 0, heading: 0, speed: 0 }) as WaterVessel)
        vesselBlend = { prev: [], cur: [] }
      }
      if (delta.waterLive) {
        vesselBlend.prev = vesselBlend.cur.length === delta.waterLive.length ? vesselBlend.cur : delta.waterLive.map((v) => [v[2], v[3], v[4]])
        vesselBlend.cur = delta.waterLive.map((v) => [v[2], v[3], v[4]])
        delta.waterLive.forEach((v, i) => {
          const vessel = world.waterFleet[i]
          if (!vessel) return
          vessel.leg = v[0]
          vessel.direction = v[1]
          vessel.x = v[2]
          vessel.z = v[3]
          vessel.heading = v[4]
          vessel.speed = v[5]
        })
      }

      if (delta.economy !== undefined) applyEconomyMirror(JSON.parse(delta.economy) as EconomyMirror)
      if (delta.weather !== undefined) weather = delta.weather
      if (delta.effects !== undefined) applyEffectsState(JSON.parse(delta.effects) as EffectsState)
      for (const event of delta.busEvents) bus.relay(event)
      void mutable
      return { full: delta.full, roadGraph: roadChanged, tick: delta.tick, scenarioState: delta.scenarioState, effects: delta.effects !== undefined }
    },
    // spec: CITY-RUNTIME-R001.4 -- the frame places every record between
    // the two newest snapshots; the render shows the world one tick behind.
    interpolate(nowMs) {
      const alpha = Math.min(1, Math.max(0, (nowMs - arrivedMs) / TICK_MS))
      if (world.characters.length > 0) {
        for (const c of world.characters) {
          const b = blends.get(c.id)
          if (!b) continue
          const pos = (c as unknown as { pos: { x: number; z: number } }).pos
          pos.x = lerp(b.px, b.cx, alpha)
          pos.z = lerp(b.pz, b.cz, alpha)
          ;(c as unknown as { facing: number }).facing = lerpAngle(b.pf, b.cf, alpha)
        }
      }
      const fleet = world.traffic
      if (fleet && routeBlend.cur.length === fleet.routes.length) {
        for (let i = 0; i < fleet.routes.length; i++) {
          const route = fleet.routes[i]
          const prev = routeBlend.prev[i]
          let cur = routeBlend.cur[i]
          // A loop's distance wraps to zero; the blend runs across the seam.
          if (cur < prev) cur += route.length
          fleet.routes[i].motion.distance = lerp(prev, cur, alpha) % route.length
        }
      }
      if (vesselBlend.cur.length === world.waterFleet.length) {
        world.waterFleet.forEach((v, i) => {
          const [px, pz, ph] = vesselBlend.prev[i]
          const [cx, cz, ch] = vesselBlend.cur[i]
          v.x = lerp(px, cx, alpha)
          v.z = lerp(pz, cz, alpha)
          v.heading = lerpAngle(ph, ch, alpha)
        })
      }
    },
    get tick() {
      return tick
    },
    get scenarioState() {
      return scenarioState
    },
    get weather() {
      return weather
    },
  }
}
