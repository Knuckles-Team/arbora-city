// The simulation engine: the only writer of world state. Every state change
// emits a typed event on the shared bus (CITY-WORLD-R006).
//
// R092: Character population scaling — character count scales with economy.
// R093: Character economic behaviour — mood, foot traffic, schedule gating.
//
// spec: CITY-WORLD-R005, CITY-WORLD-R006, CITY-RENDER-R002.2, CITY-RUNTIME-R002.3, CITY-SOURCE-R003, CITY-WORLD-R026, CITY-RUNTIME-R002.2, CITY-WORLD-R092, CITY-WORLD-R093, CITY-WORLD-R100
//
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
//
// Time convention: the in-game clock runs at `timeScale` in-game seconds per
// real second, so one in-game day is ten real minutes at 1× and the day/night
// cycle reads as a living city. Character actions — walking, tool calls,
// construction, task cadence — are paced in *real* seconds at 1× so motion
// and work look natural. The speed control multiplies both together; nothing
// else changes.
//
// Determinism (R014): every random draw goes through the injected seeded
// PRNG (prng.ts) — `Math.random()` is never called in this module. Activity
// (R026): the sim defaults to `quiet` (no auto-tasking, no wandering, no
// patrol); `demo` restores the continuous behaviour. Operator actions are
// recorded with in-game timestamps for the replay driver (R029).

import {
  CORE_LANDMARKS,
  ROSTER,
  ROLE_LABELS,
  SIM_TOOLS,
  connectorsByDomain,
  type ConnectorDef,
  type CoreDef,
  type RoleId,
} from './ecosystem'
import { buildingDoor, plotDoor, findPath, type Vec2 } from './layout'
import { spawnZoneBuildings, type DensityTier, type ZoneBuildingSpawn, type WorldRect, type RegionalMassing, type RegionalPlant, type FrontageSite, generateFrontageSites, generateConnectorPlots, generateResidentialAreas, generateParks } from './worldgen'
import { pathOn, type RoadGraph } from '../scene3d/roads'
import {
  makeTrafficRoutes,
  tickTraffic,
  mergeEconomyVehiclesIntoFleet,
  vehiclesFromEconomy,
  economyZone,
  TrafficRouteError,
  type TrafficFleet,
} from './render3d/traffic'
import { createWaterFleet, tickWaterFleet, type WaterVessel } from './waterways'
import { generateRoadsideMassing, generateRegionalPlants, getWorldSeed } from './worldgen'
import { applyDocument, derivedRoadGraph, type LayoutOverride } from './layoutEdit'
import { bus, makeEvent, type CityEvent } from './events'
import { DEFAULT_SEED, defaultPrng, mulberry32, type Prng } from './prng'
import * as Economy from './economy'

// ---- Agent state machine (R006) --------------------------------------------
// One declared lifecycle the sim, the tests and the documentation all read.
// Every state change goes through `transition`, which refuses an illegal
// change (a refused transition is a visible queued event, never a silent
// state write).
export const AGENT_STATES = ['idle', 'tasked', 'traveling', 'working', 'committing', 'awaiting', 'sleeping'] as const
export type AgentState = (typeof AGENT_STATES)[number]

export const AGENT_TRANSITIONS: Record<AgentState, readonly AgentState[]> = {
  idle: ['tasked', 'awaiting', 'sleeping'],
  tasked: ['traveling', 'sleeping'],
  traveling: ['working', 'awaiting', 'committing', 'sleeping'],
  working: ['working', 'traveling', 'committing', 'sleeping'],
  committing: ['idle', 'traveling', 'sleeping'],
  awaiting: ['traveling', 'idle', 'sleeping'],
  sleeping: ['idle'],
}

/** True when `from → to` is declared (or a no-op self transition). */
export function canTransition(from: AgentState, to: AgentState): boolean {
  return from === to || AGENT_TRANSITIONS[from].includes(to)
}

// ---- Activity mode (R026) ----------------------------------------------------
export type ActivityMode = 'quiet' | 'demo'

// ---- Operator action record (R029) -------------------------------------------
/** One recorded operator action, stamped with the in-game absolute time. */
export interface RecordedAction {
  kind: 'dispatch' | 'onboard' | 'approve'
  /** Monotonic in-game seconds (does not wrap at midnight). */
  ts: number
  /** The dispatched agent id (dispatch) or connector id (onboard). */
  target?: string
}

export interface Plot {
  x: number
  z: number
  w: number
  d: number
  h?: number
  buildingId: string | null
  /** The connector reserved for this plot (registered packs). */
  reservedId: string | null
  /** Display name of a reserved, not-yet-built plot. */
  reservedName: string | null
  construction: { connectorId: string; progress: number; lastMilestone: number } | null
  access?: FrontageSite
  /** Zone policy override: residential/commercial/industrial/mixed (R112). */
  zone?: 'residential' | 'commercial' | 'industrial' | 'mixed'
  /** The regional zone this plot belongs to (procedural layout). */
  plotZone?: string
}

export interface Task {
  id: string
  agentId: string
  buildingId: string
  tool: string
  approvalRequired: boolean
  state: 'queued' | 'pending_approval' | 'active' | 'done' | 'failed'
  calls: number
}

export interface Building {
  id: string
  name: string
  category: 'core' | 'connector'
  role: string
  tools: string[]
  rooms: string[]
  color: number
  kind: string
  x: number
  z: number
  w: number
  d: number
  online: boolean
  visits: number
  fresh: number
  flash: number
  served: boolean
  packStatus: string
  blurb: string
  simTools: boolean
  /** The served tool count (R025 building-height channel), before the SIM_TOOLS fallback. */
  toolCount: number
  door: Vec2 | null
  /** Quarter-turn rotation in degrees (R032); 0 for the derived layout. */
  rot: number
  /** The plot the derived layout places this building on (R032); null for core landmarks. */
  derivedPlot: number | null
  access?: FrontageSite
  /** Economic health score [0, 1] computed each tick (R102). */
  economicHealth?: number
  /** Occupancy lifecycle state (R103). */
  occupancyState?: 'vacant' | 'construction' | 'new' | 'mature' | 'declining' | 'abandoned'
  /** Foot traffic visits for this building (R108). */
  footTraffic?: number
}

class Character {
  id: string
  kind: 'ai' | 'npc'
  name: string
  role: RoleId
  state: AgentState = 'idle'
  mood = ''
  context: number
  visible = true
  /** Every v1 character is simulated (R005/R010); live presence is R023. */
  provenance: 'simulated' | 'live' = 'simulated'
  task: Task | null = null
  path: number[][] = []
  pathPos = 0
  /** The walk's destination point (R032 re-route); null when not walking. */
  target: Vec2 | null = null
  walkPhase: number
  facing = 0
  home: Vec2
  homeDoor: Vec2
  arriveHook: (() => void) | null = null
  wanderTimer: number
  workTimer = 0
  callDuration = 0
  callsLeft = 0
  retryWait = 0
  waitTimer = 0
  roomIndex = 0
  roomTimer = 0
  commitPhase: 'committing' | 'compacting' | null = null
  events: { type: string; detail: string }[] = []
  pos: Vec2 = { x: 0, z: 0 }
  /** Economic mood -1 (miserable) to 1 (thriving), clamped each tick (R093). */
  economicMood = 0
  /** The plot index of the character's home (R079.2). */
  homePlot: number | null = null
  /** The plot index of the character's workplace (R079.2). */
  workPlot: number | null = null
  /** The building id of the character's workplace (R107). */
  workBuilding: string | null = null

  constructor(entry: { kind: 'ai' | 'npc'; id: string; role: RoleId }, index: number) {
    this.id = entry.id
    this.kind = entry.kind
    // The display name is the pseudonymous id (R020) — never an identity.
    this.name = entry.id
    this.role = entry.role
    this.mood = this.kind === 'npc' ? 'supervising' : 'wandering'
    this.context = 10 + simRandom() * 15
    this.walkPhase = simRandom() * Math.PI * 2
    const home = world.homes[index % world.homes.length]
    this.home = home
    this.homeDoor = home.access ? { x: home.access.roadX, z: home.access.roadZ } : { x: home.x - 4, z: home.z }
    this.wanderTimer = 2 + simRandom() * 6
  }

  setPos(x: number, z: number): void {
    this.pos = { x, z }
  }

  /**
   * The walk's waypoints (R032): the live road graph routes the walk when it
   * exists; a route the graph cannot provide keeps the derived grid, and a
   * walk without either end stays where it was aimed (a refused layout edit
   * never strands a character on the old route).
   */
  worldPath(toX: number, toZ: number): number[][] {
    const graph = world.roadGraph
    if (graph) {
      const live = pathOn(graph, this.pos.x, this.pos.z, toX, toZ)
      if (live) return live
    }
    return findPath(this.pos.x, this.pos.z, toX, toZ)
  }

  go(toX: number, toZ: number, arriveHook: (() => void) | null, mood?: string): void {
    this.target = { x: toX, z: toZ }
    this.path = this.worldPath(toX, toZ)
    this.pathPos = 0
    this.arriveHook = arriveHook
    if (mood) this.mood = mood
  }

  /** R107: commute between home and work via the road graph. */
  commute(toX: number, toZ: number): void {
    this.target = { x: toX, z: toZ }
    this.path = this.worldPath(toX, toZ)
    this.pathPos = 0
    this.arriveHook = null
    this.mood = 'commuting'
  }

  moving(): boolean {
    return this.path.length > 0 && this.pathPos < this.path.length
  }

  // Paced in real seconds (see module header).
  move(dtReal: number): boolean {
    if (!this.moving()) return false
    const target = this.path[this.pathPos]
    const dx = target[0] - this.pos.x
    const dz = target[1] - this.pos.z
    const dist = Math.hypot(dx, dz)
    // R110: economic mood affects walk speed (0.7-1.2x)
    const moodSpeedFactor = 0.7 + (this.economicMood + 1) * 0.25
    const step = WALK * dtReal * moodSpeedFactor
    if (dist <= step) {
      this.pos = { x: target[0], z: target[1] }
      this.pathPos++
      if (this.pathPos >= this.path.length) {
        this.path = []
        const hook = this.arriveHook
        this.arriveHook = null
        if (hook) hook()
        return true
      }
    } else {
      this.pos = { x: this.pos.x + (dx / dist) * step, z: this.pos.z + (dz / dist) * step }
      this.facing = Math.atan2(dx, dz)
      this.walkPhase += step * 4.2
    }
    return false
  }

  logEvent(evt: CityEvent): void {
    this.events.unshift({ type: evt.type, detail: evt.detail ?? '' })
    if (this.events.length > 5) this.events.pop()
  }
}

// ---- Character population scaling (R092) ---------------------------------

/**
 * Adjust the character roster to match the economy-derived population.
 * Reads the population from the economy (R071) and spawns or removes
 * civilian characters accordingly, bounded to 200 (R092).
 */
export function adjustCharacterCount(prng: Prng): void {
  if (!Economy.isEconomyInitialised()) return
  // Only scale characters outside quiet mode (R092).
  if (world.activity === 'quiet') return

  // Read population from economy districts (R071).
  const districts = Economy.getDistricts()
  const totalPopulation = districts
    .filter((d) => d.zone === 'residential')
    .reduce((sum, d) => sum + Math.round(d.population), 0)

  // Target: scale with population, base 15, cap 200 (R092).
  const targetCount = Math.min(200, Math.max(15, Math.floor(totalPopulation / 50) + 15))

  const currentCount = world.characters.length

  if (targetCount > currentCount) {
    // Spawn new civilian characters (R092).
    for (let i = currentCount; i < targetCount; i++) {
      const roleIndex = Math.floor(prng() * Object.keys(ROLE_LABELS).length)
      const roles = Object.keys(ROLE_LABELS) as RoleId[]
      const role = roles[roleIndex]
      const ch = new Character({ kind: 'npc', id: `civilian-${i}`, role }, i)
      ch.economicMood = 0

      // Assign home from economy-built residential buildings (R079.2).
      // Fall back to the housing catalog.
      const resBuildings = Object.values(world.buildings).filter(
        (b) => b.kind.includes('house') || b.kind.includes('apartment'),
      )
      if (resBuildings.length > 0) {
        const homeBldg = resBuildings[Math.floor(prng() * resBuildings.length)]
        if (homeBldg.derivedPlot !== null) {
          ch.homePlot = homeBldg.derivedPlot
        }
      }

      // R107: assign a workplace for NPCs (commercial/industrial buildings).
      const workBuildings = Object.values(world.buildings).filter(
        (b) =>
          b.kind.includes('store') ||
          b.kind.includes('restaurant') ||
          b.kind.includes('mall') ||
          b.kind.includes('factory') ||
          b.kind.includes('warehouse'),
      )
      if (workBuildings.length > 0) {
        ch.workBuilding = workBuildings[Math.floor(prng() * workBuildings.length)].id
      }

      world.characters.push(ch)
      bus.emit(makeEvent('character.spawned', { character: ch.id }, `${ch.name} joins the city`))
    }
  } else if (targetCount < currentCount) {
    // Remove excess characters from the end (R092).
    while (world.characters.length > targetCount) {
      world.characters.pop()
    }
  }

  world.characterTargetCount = targetCount
  world.needsCharacterAdjustment = true
}

// ---- World -----------------------------------------------------------------

export const world = {
  day: 1,
  clock: 9 * 3600, // in-game seconds since midnight; the city wakes at 09:00
  /** Monotonic in-game seconds (no midnight wrap) — action-record timestamps. */
  absGameS: 9 * 3600,
  timeScale: 144, // in-game seconds per real second at 1× (1 day = 10 min)
  /** Activity mode: quiet (default) or labelled demo (R026). */
  activity: 'quiet' as ActivityMode,
  characters: [] as Character[],
  buildings: {} as Record<string, Building>,
  regionalMassing: [] as RegionalMassing[],
  regionalPlants: [] as RegionalPlant[],
  homes: [] as (Vec2 & { access?: FrontageSite })[],
  plots: [] as Plot[],
  parks: [] as { x: number; z: number; w: number; d: number }[],
  tasks: [] as Task[],
  /** Operator actions recorded for the replay driver (R029), bounded. */
  actions: [] as RecordedAction[],
  stats: { knowledge: 0, toolCalls: 0, tasksDone: 0, incidents: 0, approvals: 0, dispatches: 0 },
  firstVisit: null as { buildingId: string; age: number } | null,
  /** The current connector catalog (from the fleet read or the snapshot). */
  connectors: [] as ConnectorDef[],
  /**
   * Connectors the catalog outgrew past the district's plots (R002):
   * surfaced as a queued event at init — never silently dropped.
   */
  overflow: [] as ConnectorDef[],
  /**
   * The live road graph (R032): the derived grid at boot, the overrides'
   * graph after a saved layout edit; null before the sim initializes.
   */
  roadGraph: null as RoadGraph | null,
  /** Ambient vehicles belong to the world, not either renderer. */
  traffic: null as TrafficFleet | null,
  waterFleet: [] as WaterVessel[],
  /** District style overrides: domain → archetype (R032); empty when derived. */
  districtStyles: {} as Record<string, string>,
  /** The stored layout override document applied to this world (R032). */
  layoutDoc: null as LayoutOverride | null,
  /** Human avatars maintained by the presence system (R023). */
  avatars: [] as AvatarEntry[],
  initialized: false,
  /** Cached character count derived from economy (R092). */
  characterTargetCount: 15,
  /** Whether the character roster needs adjusting (R092). */
  needsCharacterAdjustment: true,
  /** Running commercial foot traffic from employed characters (R093). */
  commercialFootTraffic: 0,
  /**
   * Current first-person / enterable camera mode (CITY-INTERIORS-R004).
   * `'overview'` and `'street'` mean the orbit-control camera;
   * `'first-person'` means FPS walk mode; `'enterable'` means the
   * interior room-stage.
   */
  cameraMode: 'overview' as 'overview' | 'street' | 'first-person' | 'enterable',
}

/**
 * One human visitor avatar maintained by the presence system (R023).
 * Unlike sim characters, avatars are user-authored and not generated
 * by the simulation. They appear on top of the sim layer.
 */
export interface AvatarEntry {
  avatarId: string
  position: { x: number; z: number }
  heading: number
  activity: string
  zone: string
  lastSeen: number
}

/**
 * The replay window the action record is bounded to (R029): ~300 in-game
 * seconds, the fixed schedule the replay driver steps on. Older entries are
 * dropped as new ones land, so the record never grows without bound.
 */
export const ACTION_WINDOW_GAME_S = 300

/** Economic mood clamp range (R093). */
export const ECONOMIC_MOOD_MIN = -1
export const ECONOMIC_MOOD_MAX = 1

/** One recorded operator action, stamped and bounded to the replay window. */
function recordAction(kind: RecordedAction['kind'], target?: string): void {
  world.actions.push({ kind, ts: world.absGameS, target })
  while (world.actions.length > 0 && world.actions[0].ts < world.absGameS - ACTION_WINDOW_GAME_S) {
    world.actions.shift()
  }
}

export const NIGHT_START = 21 * 3600
export const NIGHT_END = 6 * 3600
export const isNight = (clock: number): boolean => clock >= NIGHT_START || clock < NIGHT_END

/** Named behaviour constants (tests adjust the probabilities, never the logic). */
export const TUNING = {
  approvalChance: 0.2,
}

/**
 * Fixed simulation sub-step (R012, amended 2026-11-25): the frame loop
 * advances the city in fixed in-game seconds bounded by this ceiling, so
 * per-step movement, scheduling and traffic integration stay inside the
 * bounds the renderer and route rules assume at any speed — at 20×
 * several sub-steps run per frame.
 */
export const SIM_SUBSTEP_GAME_S = 2
/**
 * Per-frame sub-step cap: bounds per-frame simulation work. The remainder
 * accumulates across frames, so a slow frame loses and gains no in-game
 * time (R012, amended 2026-11-25).
 */
export const SIM_SUBSTEPS_PER_FRAME_MAX = 24

/**
 * Pure fixed sub-step accumulator (R012, amended 2026-11-25): the frame
 * loop feeds in-game seconds (real dt × speed × timeScale) and releases
 * them as a bounded number of fixed sub-steps. `pending` carries
 * unexecuted in-game time across frames — a slow frame defers time, it
 * never loses it — and the executed total is always an exact multiple of
 * the sub-step.
 */
export function advanceSubSteps(
  pendingGameS: number,
  fedGameS: number,
  subStepGameS: number,
  maxPerFrame: number,
): { run: number; pending: number } {
  const total = pendingGameS + fedGameS
  const run = Math.min(Math.floor(total / subStepGameS), maxPerFrame)
  return { run, pending: total - run * subStepGameS }
}

// ---- The seeded PRNG (R014) -------------------------------------------------
// The only randomness the simulation uses. Tests and the replay driver
// replace it with an identically-seeded instance for exact sequences.
let rng: Prng = defaultPrng()

/** Inject a PRNG (tests, replay). */
export function setSimRandom(p: Prng): void {
  rng = p
}

/** One deterministic draw in [0, 1). */
export function simRandom(): number {
  return rng()
}

// ---- The traffic stream (R037, R104) ----------------------------------------
// Traffic draws from its own seeded stream, and only on the fixed economy
// tick, so the number of frames a run takes never changes what any other
// system draws.
const TRAFFIC_SEED_SALT = 0x7472666b
let trafficRng: Prng = mulberry32(DEFAULT_SEED ^ TRAFFIC_SEED_SALT)

/** Seed the traffic stream (replay, tests). */
export function setTrafficSeed(seed: number): void {
  trafficRng = mulberry32(seed ^ TRAFFIC_SEED_SALT)
}

/** The fleet over a road graph; a leg the lane graph cannot drive leaves the fleet empty and says why. */
function buildTrafficFleet(graph: RoadGraph): TrafficFleet {
  const fleet: TrafficFleet = { graph, routes: [], elapsed: 0, positions: [] }
  try {
    fleet.routes = makeTrafficRoutes(graph)
  } catch (error) {
    if (!(error instanceof TrafficRouteError)) throw error
    fleet.routeError = error.message
    console.error(`[city] traffic has no route: ${error.message}`)
  }
  return fleet
}

/** Assign economy vehicles to the fleet; runs on the fixed economy tick and moves no car. */
function assignEconomyVehicles(): void {
  if (!world.traffic) return
  const vehicles = vehiclesFromEconomy(trafficRng, world.buildings, world.plots)
  mergeEconomyVehiclesIntoFleet(world.traffic, vehicles)
}

// ---- Under-funding tick tracking (R102/R103) -------------------------------
// Tracks how many consecutive ticks each district has been under-funding.
const underfundingTickCount = new Map<string, number>()

/**
 * R102/R103: For each building, check if its district (b.role) has
 * underfunded services.  If so, reduce b.economicHealth by 0.005 × dtReal
 * per frame.  Abandon below 0.2, decline below 0.35.
 */
function applyUnderFundingDecay(dtReal: number): void {
  // Rebuild the under-funding counter map each tick.
  const currentUnderfunded = new Set<string>()
  for (const svc of Economy.getServiceNetworks()) {
    if (svc.type && Economy.getServiceBudget(svc.type) < 0.8) {
      currentUnderfunded.add(svc.type)
    }
  }

  for (const b of Object.values(world.buildings)) {
    const district = b.role ?? ''
    if (currentUnderfunded.has(district)) {
      const prev = underfundingTickCount.get(district) ?? 0
      underfundingTickCount.set(district, prev + 1)
    } else {
      underfundingTickCount.set(district, 0)
    }

    const ticks = underfundingTickCount.get(district) ?? 0
    if (ticks >= 5) {
      b.economicHealth = Math.max(0, (b.economicHealth ?? 1) - 0.005 * dtReal)
      if ((b.economicHealth ?? 1) < 0.2) {
        b.occupancyState = 'abandoned'
      } else if ((b.economicHealth ?? 1) < 0.35) {
        b.occupancyState = 'declining'
      }
    }
  }
}

/**
 * R111: Policy consequence cascade — read policyTimeline from economy.ts and
 * apply visible decay when taxes are raised above 30 %.
 */
function applyPolicyConsequences(dtReal: number): void {
  const timeline = Economy.policyTimeline
  const now = world.absGameS
  // Keep only entries within a reasonable effect window (50 ticks).
  const active: typeof timeline = []

  for (const entry of timeline) {
    // Clean up entries older than 50 ticks (effect window expired).
    if (now - entry.tick > 50 * Economy.ECONOMY_TICK_GAME_S) continue

    active.push(entry)

    if (entry.type === 'tax' && entry.zone === 'commercial' && entry.newValue > 0.3) {
      // High commercial tax slowly erodes building health each frame.
      const taxPenaltyPerFrame = (entry.newValue - 0.2) * 0.002 * dtReal
      for (const b of Object.values(world.buildings)) {
        if (
          b.kind.includes('store') ||
          b.kind.includes('restaurant') ||
          b.kind.includes('mall') ||
          b.kind.includes('office')
        ) {
          b.economicHealth = Math.max(0, (b.economicHealth ?? 1) - taxPenaltyPerFrame)
        }
      }
    }

    if (entry.type === 'budget') {
      // Budget changes reduce service coverage in affected districts.
      // The budget entry's zone field is the service type.
      // Reduce service coverage proportionally to the budget cut.
      for (const d of Economy.getDistricts()) {
        d.serviceCoverage = Math.max(0, d.serviceCoverage - 0.02 * Math.abs(entry.newValue - entry.oldValue))
      }
    }
  }

  // Replace the timeline with only active entries — mutate in place
  // (ESM prevents reassigning a module export via a named import).
  Economy.policyTimeline.length = 0
  for (const entry of active) {
    Economy.policyTimeline.push(entry)
  }
}

/** Set the activity mode (R026): quiet is the default, demo is labelled. */
export function setActivity(mode: ActivityMode): void {
  world.activity = mode
}

export function getActivity(): ActivityMode {
  return world.activity
}

/**
 * The single guarded state change (R006): refuses illegal transitions. The
 * feed carries operator-facing wording; the raw invariant is logged, not
 * shown. Every caller honours the result — a refused transition neither
 * walks, changes mood nor emits success events, so state and behaviour
 * never diverge.
 */
export function transition(ch: Character, to: AgentState): boolean {
  if (to === ch.state) return true
  if (!canTransition(ch.state, to)) {
    console.warn(`[city] refused state change ${ch.id}: ${ch.state} → ${to}`)
    bus.emit(
      makeEvent(
        'task.queued',
        { character: ch.id },
        `${ch.name} is still ${ch.state} — the change to ${to} was refused and queued`,
      ),
    )
    return false
  }
  ch.state = to
  return true
}

/**
 * Every building a character interacts with carries a door (core landmarks
 * project one from their footprint; connector buildings from their plot).
 * The footprint fallback keeps a broken invariant from stalling the sim.
 */
function doorOf(b: Building): Vec2 {
  return b.door ?? { x: b.x, z: b.z }
}

const WALK = 2.6 // metres per real second at 1×
const CONSTRUCTION_REAL_S = 12 // real seconds at 1× (SC-003: < 30 s)
const FIRST_VISIT_GRACE_S = 300 // real seconds before an owed first visit is dropped
const AUTO_TASK_MIN = 8
const AUTO_TASK_MAX = 16 // real seconds between auto tasks
let autoTaskTimer = 5 // first auto task shortly after boot
let economyAccum = 0 // game seconds accumulated toward the next economic tick

// ---- Buildings -------------------------------------------------------------

function makeBuilding(def: CoreDef | ConnectorDef, category: 'core' | 'connector', plot?: Plot, spawn?: ZoneBuildingSpawn): Building {
  return {
    id: def.id,
    name: def.name,
    category,
    role: 'role' in def ? def.role : def.blurb,
    // A live served pack whose tool names the host did not report falls back
    // to the simulated tool set so tasks always name a real chip (simTools
    // marks the fallback so the inspector can say so).
    tools: def.tools.length ? def.tools : SIM_TOOLS,
    // The connector def carries the authoritative flag (fleetToConnectors
    // sets it for every simulated tool list); core landmarks never simulate.
    simTools: 'simTools' in def ? def.simTools : false,
    // Core components list their rooms explicitly; connector buildings
    // derive internal locations from their tool set (one area per tool).
    rooms: 'rooms' in def ? def.rooms : def.tools.length ? def.tools.slice(0, 3) : ['main'],
    color: def.color,
    kind: 'kind' in def ? def.kind : (def.archetype || 'building'),
    x: plot ? plot.x : spawn?.x ?? 0,
    z: plot ? plot.z : spawn?.z ?? 0,
    // Use spawn dimensions when available, otherwise fall back to plot or defaults.
    w: plot ? plot.w ?? (spawn ? spawn.w : 5.6) : spawn ? spawn.w : 5.6,
    d: plot ? plot.d ?? (spawn ? spawn.d : 5.6) : spawn ? spawn.d : 5.6,
    online: true,
    visits: 0,
    fresh: 0,
    flash: 0,
    served: 'packStatus' in def ? def.packStatus === 'served' : true,
    packStatus: 'packStatus' in def ? def.packStatus : 'core',
    blurb: 'blurb' in def ? def.blurb : '',
    // The authoritative served tool count: the 'building-height' channel
    // (R025) encodes this, so the simulated fallback below never inflates it.
    toolCount: def.tools.length,
    // Core doors project from the landmark footprint; connector doors are
    // set by placeConnector from the plot they sit on.
    door: category === 'core' ? buildingDoor(def.id) : null,
    rot: 0,
    derivedPlot: null,
    // R102/R103: default economic state for newly-created buildings.
    economicHealth: 0.5,
    occupancyState: 'mature' as const,
    footTraffic: 0,
  }
}

// Connector buildings live on plots; their doors project from the plot centre.
function placeConnector(def: ConnectorDef, plot: Plot, prebuilt: boolean): void {
  const b = makeBuilding(def, 'connector', plot)
  b.door = plotDoor(plot)
  b.access = plot.access
  // The derived layout's own placement (R032): restoring the derived city
  // puts the building back exactly here.
  b.derivedPlot = world.plots.indexOf(plot)
  world.buildings[def.id] = b
  plot.buildingId = def.id
  if (!prebuilt) {
    plot.construction = { connectorId: def.id, progress: 0, lastMilestone: 0 }
    bus.emit(makeEvent('construction.progress', { building: def.id }, `Scaffolding raised at ${def.name}`))
  } else {
    b.fresh = 900
  }
}

// ---- Setup -----------------------------------------------------------------

/**
 * Seed the city from a connector list (fleet read or snapshot).
 * Buildings are placed procedurally on the island from the seed via
 * spawnZoneBuildings — the same seed always produces the same city,
 * but different seeds produce entirely different layouts.
 *
 * Served packs are built and online; registered-unpublished packs reserve
 * a named plot (CITY-WORLD-R002/R008).
 */
export function initSim(connectors: ConnectorDef[]): void {
  if (world.initialized) return
  world.connectors = connectors
  world.absGameS = world.clock
  world.roadGraph = derivedRoadGraph()
  world.waterFleet = createWaterFleet(getWorldSeed())
  world.traffic = null
  world.overflow = []

  const seed = getWorldSeed()

  /** District capacity: total plot slots available for connectors (CITY-WORLD-R002). */
  const DISTRICT_CAPACITY = 78

  // Derive road spans from the procedural road graph (now always seeded).
  const roadSpans: { x1: number; z1: number; x2: number; z2: number; width: number }[] = Object.values(
    world.roadGraph!,
  ).map((segment) => {
    const a = world.roadGraph!.nodes[segment.from]
    const b = world.roadGraph!.nodes[segment.to]
    if (!a || !b) return { x1: 0, z1: 0, x2: 0, z2: 0, width: 0 }
    return { x1: a.x, z1: a.z, x2: b.x, z2: b.z, width: segment.width }
  }).filter((s) => s.x1 !== 0 || s.x2 !== 0)

  // ---- Step 1: Generate all zone buildings from the seed -------------------
  // This is the source of truth for all building placements.  Pass the
  // procedural road graph so buildings avoid roads (CITY-WORLD-R005).
  const zoneBuildings = spawnZoneBuildings(seed, roadSpans, [])

  // Sort by zone priority and size: city-center largest first, then suburban, then rural.
  const zonePriority: Record<DensityTier, number> = { 'city-center': 0, suburban: 1, rural: 2 }
  const sortedSpawns = [...zoneBuildings].sort((a, b) => {
    const pa = zonePriority[a.tier] ?? 99
    const pb = zonePriority[b.tier] ?? 99
    if (pa !== pb) return pa - pb
    return (b.w * b.d) - (a.w * a.d) // largest first within zone
  })

  // ---- Step 2: Create plot entries for all zone buildings ------------------
  // Each zone building becomes a plot. The sim tracks buildings by plot index.
  world.plots = sortedSpawns.map((spawn) => ({
    x: spawn.x,
    z: spawn.z,
    w: spawn.w,
    d: spawn.d,
    h: spawn.h,
    buildingId: null,
    reservedId: null,
    reservedName: null,
    construction: null,
    access: undefined,
    plotZone: spawn.zone,
  }))

  // Pad plots to at least 78 (CITY-WORLD-R002: district capacity).
  // Extra plot slots are generated from the seeded plot network.
  if (world.plots.length < DISTRICT_CAPACITY) {
    const padCount = DISTRICT_CAPACITY - world.plots.length
    const extraPlots = generateConnectorPlots(seed, world.plots, padCount)
    for (const plot of extraPlots) {
      world.plots.push({
        x: plot.x,
        z: plot.z,
        w: 5.6, d: 5.6, h: 5,
        buildingId: null,
        reservedId: null,
        reservedName: null,
        construction: null,
        access: undefined,
        plotZone: 'district',
      })
    }
  }

  // ---- Step 3: Assign core landmarks to city-center spawns -----------------
  // Core landmarks are mandatory platform components. They get the largest
  // city-center buildings closest to the island center.
  const cityCenterSpawns = sortedSpawns.filter((s) => s.tier === 'city-center')

  // Place core landmarks on the first 7 city-center spawns (or fewer if not enough).
  const coreAssignments: Map<string, typeof zoneBuildings[number]> = new Map()
  for (let i = 0; i < CORE_LANDMARKS.length && i < cityCenterSpawns.length; i++) {
    coreAssignments.set(CORE_LANDMARKS[i].id, cityCenterSpawns[i])
  }

  for (const core of CORE_LANDMARKS) {
    const spawn = coreAssignments.get(core.id)
    if (spawn) {
      const building = makeBuilding(core, 'core', undefined, spawn)
      world.buildings[core.id] = building
    }
  }

  // ---- Step 4: Assign connector buildings to available spawns ---------------
  // Priority: city-center, then waterfront, then suburban.
  // The district has a fixed capacity (78 slots). Extra connectors overflow.
  // Core landmarks share plot slots with the connector system.

  const availableSpawnIdxs: number[] = []
  for (let i = 0; i < sortedSpawns.length; i++) {
    if (!coreAssignments.has(sortedSpawns[i].id)) {
      availableSpawnIdxs.push(i)
    }
  }

  // Sort connectors by domain order for the district.
  const connectorsByDom = connectorsByDomain(connectors)
  let connIdx = 0
  let overflowCount = 0
  for (const c of connectorsByDom) {
    if (connIdx >= DISTRICT_CAPACITY) {
      world.overflow.push(c)
      overflowCount++
      continue
    }
    // If we've exhausted zone-building plots, create an extra plot for this connector.
    let spawnIdx: number
    if (connIdx < availableSpawnIdxs.length) {
      spawnIdx = availableSpawnIdxs[connIdx]!
    } else {
      // Pad plots if we have fewer zone spawns than district capacity.
      const extraIdx = world.plots.length
      world.plots.push({
        x: 0, z: 0, w: 5.6, d: 5.6, h: 5,
        buildingId: null,
        reservedId: null,
        reservedName: null,
        construction: null,
        access: undefined,
        plotZone: 'district',
      })
      spawnIdx = extraIdx
    }
    const plot = world.plots[spawnIdx]
    const connector = { ...c }
    if (connector.packStatus === 'served') {
      placeConnector(connector, plot, true)
    } else {
      plot.reservedId = connector.id
      plot.reservedName = connector.name
    }
    connIdx++
  }
  if (overflowCount > 0) {
    bus.emit(makeEvent('task.queued', {}, `${overflowCount} connectors outgrew the ${DISTRICT_CAPACITY}-plot district`))
  }

  // ---- Step 5: Assign homes from suburban spawns ---------------------------
  const suburbanSpawns = sortedSpawns.filter((s) => s.tier === 'suburban')
  world.homes = suburbanSpawns.map((spawn) => ({
    x: spawn.x,
    z: spawn.z,
  }))

  // Ensure we have at least ROSTER.length homes (pad with procedural residential areas).
  while (world.homes.length < ROSTER.length) {
    const extraHomes = generateResidentialAreas(seed, [], ROSTER.length - world.homes.length)
    for (const home of extraHomes) {
      // Avoid duplicates
      if (!world.homes.some((h) => h.x === home.x && h.z === home.z)) {
        world.homes.push(home)
      }
    }
    // Safety: break if we're not making progress
    if (world.homes.length >= ROSTER.length) break
  }

  // ---- Step 5b: Assign road frontage to all buildings, plots, and homes ----
  // Build request list for frontage sites: core landmarks + connector buildings + plots + homes.
  const frontageRequests = [
    ...Object.values(world.buildings).map((b) => ({
      id: b.id,
      w: b.w,
      d: b.d,
    })),
    ...world.plots.map((p, i) => ({ id: `plot:${i}`, w: p.w, d: p.d })),
    ...world.homes.map((_, i) => ({ id: `home:${i}`, w: 4, d: 4 })),
  ]

  // Use generateFrontageSites with relaxed constraints for procedurally-placed items.
  // This function tries to place each request on dry, non-overlapping ground near a road.
  const frontageSites = generateFrontageSites(world.roadGraph, seed, frontageRequests)

  // Assign frontage sites back to buildings.
  const siteMap = new Map(frontageSites.map((s) => [s.id, s]))
  for (const b of Object.values(world.buildings)) {
    const site = siteMap.get(b.id)
    if (site) {
      b.access = site
      b.x = site.x
      b.z = site.z
      b.door = { x: site.roadX, z: site.roadZ }
    }
  }

  // Assign frontage sites back to plots.
  for (let i = 0; i < world.plots.length; i++) {
    const site = siteMap.get(`plot:${i}`)
    if (site) {
      world.plots[i].access = site
      world.plots[i].x = site.x
      world.plots[i].z = site.z
    }
  }

  // Assign frontage sites back to homes.
  for (let i = 0; i < world.homes.length; i++) {
    const site = siteMap.get(`home:${i}`)
    if (site) {
      world.homes[i].access = site
      world.homes[i].x = site.x
      world.homes[i].z = site.z
    }
  }

  // ---- Step 5c: Generate parks procedurally from the seed ------------------
  // Parks are green spaces placed on the island, away from buildings and roads.
  const obstacleRects = [
    ...Object.values(world.buildings).map((b) => ({ x: b.x, z: b.z, w: b.w, d: b.d })),
    ...world.plots.map((p) => ({ x: p.x, z: p.z, w: p.w, d: p.d })),
    ...world.homes.map((h) => ({ x: h.x, z: h.z, w: 4, d: 4 })),
  ]
  const parkRects = generateParks(seed, obstacleRects, 3)
  for (const park of parkRects) {
    world.parks.push({ ...park, w: park.w, d: park.d })
  }

  // Fallback: for any plots/homes that didn't get a frontage site, create one.
  // Find the nearest road segment and create a minimal access point.
  const segmentKeys = Object.keys(world.roadGraph.segments)
  const nodes = world.roadGraph.nodes
  for (let i = 0; i < world.plots.length; i++) {
    const p = world.plots[i]
    if (!p.access) {
      const segKey = segmentKeys[i % segmentKeys.length]
      const seg = world.roadGraph.segments[segKey]
      if (!seg) continue
      const fromNode = nodes[seg.from]
      const toNode = nodes[seg.to]
      if (fromNode && toNode) {
        // Create a frontage site at the segment midpoint offset from the road.
        const mx = (fromNode.x + toNode.x) / 2
        const mz = (fromNode.z + toNode.z) / 2
        const dx = toNode.x - fromNode.x
        const dz = toNode.z - fromNode.z
        const len = Math.hypot(dx, dz) || 1
        const nx = (-dz / len) * 4
        const nz = (dx / len) * 4
        p.access = {
          id: `plot:${i}`,
          x: p.x,
          z: p.z,
          w: p.w,
          d: p.d,
          roadId: segKey,
          roadX: mx,
          roadZ: mz,
          entranceX: mx + nx,
          entranceZ: mz + nz,
        } as FrontageSite
      }
    }
  }
  for (let i = 0; i < world.homes.length; i++) {
    const h = world.homes[i]
    if (!h.access) {
      const segKey = segmentKeys[(i + 2) % segmentKeys.length]
      const seg = world.roadGraph.segments[segKey]
      if (!seg) continue
      const fromNode = nodes[seg.from]
      const toNode = nodes[seg.to]
      if (fromNode && toNode) {
        const mx = (fromNode.x + toNode.x) / 2
        const mz = (fromNode.z + toNode.z) / 2
        const dx = toNode.x - fromNode.x
        const dz = toNode.z - fromNode.z
        const len = Math.hypot(dx, dz) || 1
        const nx = (dz / len) * 4
        const nz = (-dx / len) * 4
        h.access = {
          id: `home:${i}`,
          x: h.x,
          z: h.z,
          w: 4,
          d: 4,
          roadId: segKey,
          roadX: mx,
          roadZ: mz,
          entranceX: mx + nx,
          entranceZ: mz + nz,
        } as FrontageSite
      }
    }
  }

  // ---- Step 6: Generate regional infrastructure ----------------------------
  const plotObstacles: WorldRect[] = world.plots.map((p) => ({ x: p.x, z: p.z, w: p.w, d: p.d }))
  const buildingObstacles: WorldRect[] = Object.values(world.buildings).map((b) => ({ x: b.x, z: b.z, w: b.w, d: b.d }))
  const homeObstacles: WorldRect[] = world.homes.map((h) => ({ x: h.x, z: h.z, w: 4, d: 4 }))

  world.regionalMassing = generateRoadsideMassing(world.roadGraph, seed, [
    ...buildingObstacles,
    ...plotObstacles,
    ...homeObstacles,
  ])

  const plantObstacles: WorldRect[] = [
    ...buildingObstacles,
    ...plotObstacles,
    ...homeObstacles,
    ...world.regionalMassing.map((b) => ({ x: b.x, z: b.z, w: b.w, d: b.d })),
  ]
  const plantPaths: { roadX: number; roadZ: number; entranceX: number; entranceZ: number }[] = []

  world.regionalPlants = generateRegionalPlants(world.roadGraph, seed, plantObstacles, plantPaths)

  // ---- Step 7: Place characters near their homes ---------------------------
  ROSTER.forEach((r, i) => {
    const ch = new Character(r, i)
    const home = world.homes[i % world.homes.length]
    if (home) {
      ch.setPos(home.x, home.z)
    }
    world.characters.push(ch)
    bus.emit(makeEvent('character.spawned', { character: ch.id }, `${ch.name} joins the city`))
  })

  // ---- Step 8: Initialize the economic engine ------------------------------
  world.districtStyles = {}
  world.layoutDoc = null
  Economy.initEconomy(defaultPrng())

  world.initialized = true
}

export function onboardConnector(connectorId: string): boolean {
  const plot = world.plots.find((p) => !p.buildingId && !p.construction)
  if (!plot) {
    bus.emit(makeEvent('task.queued', {}, 'City is full — no empty plot for this connector'))
    return false
  }
  const def = world.connectors.find((c) => c.id === connectorId)
  if (!def) return false
  recordAction('onboard', connectorId)
  plot.reservedId = null
  plot.reservedName = null
  placeConnector(def, plot, false)
  return true
}

function completeConstruction(plot: Plot): void {
  plot.construction = null
  const buildingId = plot.buildingId!

  // Check if this is an economy-built building (R079.2) — the building was
  // created by the economy tick's step 17b (resolved constructions).
  const existingB = world.buildings[buildingId]

  if (!existingB) {
    // Economy-built buildings: create from construction state (R079.2).
    // Economy tick step 17 runs before sim construction completes, so the
    // building should already exist. Handle the race defensively.
    let cs: (typeof Economy.constructionStates)[number] | undefined = undefined
    for (const c of Economy.constructionStates) {
      if (c.buildingId === buildingId) {
        cs = c
        break
      }
    }
    if (cs) {
      const zone = economyZone(cs.archetype ?? '')

      // Create a building from the economy construction state.
      const b: Building = {
        id: buildingId,
        name: `${zone}-${cs.archetype ?? 'building'}-built`,
        category: 'connector',
        role: zone,
        tools: cs.archetype === 'mall' || cs.archetype === 'factory' ? ['advanced'] : [],
        rooms: ['main'],
        color: zone === 'residential' ? 0x4caf50 : zone === 'commercial' ? 0x2196f3 : 0xff9800,
        kind: cs.archetype ?? 'house',
        x: plot.x,
        z: plot.z,
        w: 4,
        d: 4,
        online: true,
        visits: 0,
        fresh: 20,
        flash: 0,
        served: false,
        packStatus: 'active',
        blurb: `${zone} building (economy-placed)`,
        simTools: false,
        toolCount:
          cs.archetype === 'mall'
            ? 5
            : cs.archetype === 'factory'
              ? 4
              : cs.archetype === 'restaurant'
                ? 3
                : cs.archetype === 'warehouse'
                  ? 2
                  : 0,
        door: null,
        rot: 0,
        derivedPlot: 0, // will be set correctly below
      }
      world.buildings[buildingId] = b
      b.derivedPlot = world.plots.indexOf(plot)
      plot.buildingId = b.id
      // R102/R103: new economy-built buildings start with strong economic health.
      b.economicHealth = 0.7
      b.occupancyState = 'new' as const
      b.footTraffic = 0
    }
  }

  const b = world.buildings[buildingId]
  b.fresh = 900
  // R102/R103: newly completed buildings start with strong economic health.
  b.economicHealth = 0.7
  b.occupancyState = 'new' as const
  b.footTraffic = 0
  bus.emit(makeEvent('building.completed', { building: b.id }, `${b.name} is open for business`))
  // Only a connector is owed a first visit and joins the fleet boundary (R008, R026): an
  // economy-built building has no tools, so nothing may task an agent to it on its own.
  if (existingB) {
    world.firstVisit = { buildingId: b.id, age: 0 }
    bus.emit(makeEvent('connector.joined', { building: b.id }, `${b.id} connected through the fleet boundary`))
  }
  plot.buildingId = buildingId
}

// ---- Layout edits (R032) -----------------------------------------------------

/**
 * Re-path every character that is walking toward a point the new road graph
 * routes differently (R032): the walk resumes from the character's position
 * on the live graph. A route the graph cannot provide keeps the character's
 * current path — a refused or partial edit never strands anyone.
 */
export function rerouteCharacters(): void {
  for (const ch of world.characters) {
    if (ch.state !== 'traveling' || !ch.target) continue
    const live = world.roadGraph ? pathOn(world.roadGraph, ch.pos.x, ch.pos.z, ch.target.x, ch.target.z) : null
    if (live) {
      ch.path = live
      ch.pathPos = 0
    }
  }
}

/**
 * Apply a stored layout document to the live city (R032): the world state
 * moves to the document's final state, the road graph re-derives with the
 * overrides, and every character bound to a moved building re-joins its new
 * door — a walker re-paths from where it stands, a character queued at the
 * old door steps onto the new one. Idempotent for an already-applied doc.
 */
export function applyLayoutEdit(doc: LayoutOverride): void {
  const moved = new Set(doc.moves.map((m) => m.buildingId))
  applyDocument(world, doc)
  for (const ch of world.characters) {
    if (!ch.task || !moved.has(ch.task.buildingId)) continue
    const b = world.buildings[ch.task.buildingId]
    if (!b.door) continue
    if (ch.state === 'traveling') {
      ch.go(b.door.x, b.door.z, ch.arriveHook)
    } else {
      ch.setPos(b.door.x, b.door.z)
    }
  }
  rerouteCharacters()
}

// ---- Tasks -----------------------------------------------------------------

let taskSeq = 0

function pickBuilding(): Building | null {
  const candidates = Object.values(world.buildings).filter((b) => b.online)
  if (!candidates.length) return null
  let total = 0
  const weights = candidates.map((b) => {
    const w = 1 + (b.fresh > 0 ? 8 : 0) + (b.served ? 1 : 0)
    total += w
    return w
  })
  let r = simRandom() * total
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i]
    if (r <= 0) return candidates[i]
  }
  return candidates[candidates.length - 1]
}

function makeTask(agent: Character, building: Building): Task {
  const tool = building.tools[Math.floor(simRandom() * building.tools.length)]
  const task: Task = {
    id: `t-${++taskSeq}`,
    agentId: agent.id,
    buildingId: building.id,
    tool,
    approvalRequired: simRandom() < TUNING.approvalChance,
    state: 'active',
    calls: 1 + Math.floor(simRandom() * 3),
  }
  world.tasks.unshift(task)
  if (world.tasks.length > 40) world.tasks.pop()
  agent.task = task
  return task
}

export function dispatchTask(agentId?: string): boolean {
  // A named target that is busy (or the night) is a visible queued event —
  // never a silent swap onto another agent (R007 amendment).
  if (agentId) {
    const named = world.characters.find((c) => c.id === agentId)
    if (named?.state !== 'idle' || isNight(world.clock)) {
      const who = named ? `${named.name} is ${named.state}` : 'the requested agent is not in the city'
      bus.emit(makeEvent('task.queued', {}, `${who} — the dispatch is queued until they are free`))
      return false
    }
  }
  const idle = world.characters.filter((c) => c.kind === 'ai' && c.state === 'idle' && !isNight(world.clock))
  const agent = agentId
    ? world.characters.find((c) => c.id === agentId)!
    : idle.length
      ? idle[Math.floor(simRandom() * idle.length)]
      : null
  if (!agent) {
    bus.emit(makeEvent('task.queued', {}, 'No idle agent — task will start when one is free'))
    return false
  }
  const building = pickBuilding()
  if (!building) return false
  const task = makeTask(agent, building)
  world.stats.dispatches++
  recordAction('dispatch', agent.id)
  startWork(agent, task)
  bus.emit(
    makeEvent(
      'operator.dispatched',
      { character: agent.id, building: building.id, task: task.id },
      `Operator dispatched ${agent.name} to ${building.name}`,
    ),
  )
  // The chief operator walks over for the hand-off (purely visual).
  const chief = world.characters.find((c) => c.id === 'operator-01')
  if (chief && chief.state !== 'sleeping') {
    chief.go(agent.pos.x + 1, agent.pos.z + 1, null, 'delivering a task')
  }
  return true
}

function startWork(agent: Character, task: Task): void {
  const building = world.buildings[task.buildingId]
  const refs = { character: agent.id, task: task.id, building: building.id }
  // Honoured refusals (R006 amendment): a refused change stops the walk,
  // the mood and the success events — state and behaviour never diverge.
  if (!transition(agent, 'tasked')) return
  if (task.approvalRequired) {
    task.state = 'pending_approval'
    const gate = doorOf(world.buildings.arbora)
    if (transition(agent, 'traveling')) {
      agent.go(
        gate.x,
        gate.z,
        () => {
          if (!transition(agent, 'awaiting')) return
          agent.mood = 'awaiting approval'
          bus.emit(
            makeEvent(
              'task.pending_approval',
              { character: agent.id, task: task.id, building: building.id },
              `${task.tool} at ${building.name} needs operator approval`,
            ),
          )
        },
        'seeking approval',
      )
      const assigned = makeEvent(
        'task.assigned',
        refs,
        `Assigned ${task.tool} at ${building.name} (approval required)`,
      )
      bus.emit(assigned)
      bus.emit(makeEvent('character.traveling', refs, `${agent.name} heads to the gate for approval`))
      agent.logEvent(assigned)
    }
  } else {
    const door = doorOf(building)
    if (transition(agent, 'traveling')) {
      agent.go(
        door.x,
        door.z,
        () => {
          beginToolCall(agent)
        },
        'en route',
      )
      const assigned = makeEvent('task.assigned', refs, `Assigned ${task.tool} at ${building.name}`)
      bus.emit(assigned)
      bus.emit(makeEvent('character.traveling', refs, `${agent.name} heads to ${building.name}`))
      agent.logEvent(assigned)
    }
  }
}

function beginToolCall(agent: Character): void {
  const task = agent.task
  if (!task) return
  const building = world.buildings[task.buildingId]
  if (world.firstVisit?.buildingId === task.buildingId) world.firstVisit = null
  if (!transition(agent, 'working')) return
  agent.mood = agent.retryWait > 0 ? 'retrying after incident' : 'focused'
  if (agent.retryWait > 0) {
    agent.callDuration = 3 + simRandom() * 2
    agent.retryWait = 0
    return
  }
  agent.callsLeft = task.calls
  agent.workTimer = 0
  agent.callDuration = 2.5 + simRandom() * 2.5 // real seconds
  agent.roomTimer = 0
  agent.roomIndex = Math.floor(simRandom() * building.rooms.length)
  world.buildings[task.buildingId].visits++
  bus.emit(
    makeEvent(
      'tool.call',
      { character: agent.id, building: building.id, task: task.id },
      `tool.call → ${task.tool} @ ${building.name}`,
    ),
  )
}

function finishToolCall(agent: Character): void {
  const task = agent.task
  if (!task) return
  const building = world.buildings[task.buildingId]
  agent.context = Math.min(100, agent.context + 12 + simRandom() * 8)

  if (simRandom() < 0.1 && agent.callsLeft > 1) {
    // Incident: refused result, one retry.
    world.stats.incidents++
    building.flash = 1
    bus.emit(
      makeEvent(
        'task.failed',
        { character: agent.id, building: building.id, task: task.id },
        `${task.tool} refused — contradiction recorded, retrying`,
      ),
    )
    agent.mood = 'recovering from incident'
    agent.retryWait = 4
    agent.workTimer = 0
    return
  }

  world.stats.toolCalls++
  bus.emit(
    makeEvent('tool.result', { character: agent.id, building: building.id, task: task.id }, `${task.tool} → ok`),
  )

  agent.callsLeft--
  if (agent.context >= 85 && agent.callsLeft > 0) {
    // Context compaction detour to the vault (traveling → committing).
    const vault = world.buildings.medulla
    const door = doorOf(vault)
    agent.commitPhase = 'compacting'
    bus.emit(
      makeEvent(
        'context.compacted',
        { character: agent.id, task: task.id },
        `${agent.name}'s context reached ${Math.round(agent.context)}% — compacting at the vault`,
      ),
    )
    if (transition(agent, 'traveling')) {
      agent.mood = 'compacting memory'
      agent.go(
        door.x,
        door.z,
        () => {
          // Six real seconds of compaction once the change is accepted.
          if (!transition(agent, 'committing')) return
          agent.workTimer = 6
        },
        'compacting memory',
      )
      bus.emit(
        makeEvent(
          'character.traveling',
          { character: agent.id, building: 'medulla', task: task.id },
          `${agent.name} detours to the vault`,
        ),
      )
    }
    return
  }

  if (agent.callsLeft <= 0) {
    commitKnowledge(agent)
  } else {
    agent.workTimer = 0
    agent.callDuration = 2.5 + simRandom() * 2.5
    bus.emit(
      makeEvent(
        'tool.call',
        { character: agent.id, building: task.buildingId, task: task.id },
        `tool.call → ${task.tool} @ ${building.name} (continued)`,
      ),
    )
  }
}

function commitKnowledge(agent: Character): void {
  const task = agent.task
  const vault = world.buildings.medulla
  const door = doorOf(vault)
  agent.commitPhase = 'committing'
  if (!transition(agent, 'traveling')) return
  agent.mood = 'committing knowledge'
  agent.go(
    door.x,
    door.z,
    () => {
      if (!transition(agent, 'committing')) return
      agent.workTimer = 4
    },
    'committing knowledge',
  )
  bus.emit(
    makeEvent(
      'character.traveling',
      { character: agent.id, building: 'medulla', task: task ? task.id : undefined },
      `${agent.name} heads to the vault to commit`,
    ),
  )
}

function finishCommitting(agent: Character): void {
  if (agent.commitPhase === 'compacting') {
    agent.context = 25 + simRandom() * 15
    const b = world.buildings[agent.task ? agent.task.buildingId : 'arbora']
    const door = doorOf(b)
    if (transition(agent, 'traveling')) {
      agent.go(
        door.x,
        door.z,
        () => {
          beginToolCall(agent)
        },
        'back to work',
      )
      bus.emit(
        makeEvent('character.traveling', { character: agent.id, building: b.id }, `${agent.name} returns to work`),
      )
    }
    return
  }
  const task = agent.task
  if (!transition(agent, 'idle')) return
  world.stats.knowledge++
  world.stats.tasksDone++
  if (task) task.state = 'done'
  agent.task = null
  bus.emit(
    makeEvent(
      'knowledge.committed',
      { character: agent.id, building: 'medulla', task: task ? task.id : undefined },
      `${agent.name} committed evidence and provenance to the vault`,
    ),
  )
  agent.mood = 'wandering'
  const evt = makeEvent('character.idle', { character: agent.id }, `${agent.name} is back to idle`)
  bus.emit(evt)
  agent.logEvent(evt)
  agent.wanderTimer = 3 + simRandom() * 8
}

// ---- Simulated operator behaviour (R005/R007) ------------------------------

function tickHumans(ch: Character, _dtReal: number): void {
  const night = isNight(world.clock)
  if (ch.id === 'operator-01') {
    if (ch.state === 'sleeping') {
      if (!night) wakeUp(ch)
      return
    }
    if (night) {
      goSleep(ch)
      return
    }
    // Resolve pending approvals at the gate — governed behaviour, so it runs
    // in every activity mode (R007).
    const pending = world.tasks.find((t) => t.state === 'pending_approval')
    if (pending && ch.state !== 'awaiting') {
      // The stroll to the gate is ambient operator behaviour; the lifecycle
      // change (idle → awaiting) happens at the gate and is guarded.
      const gate = doorOf(world.buildings.arbora)
      if (ch.moving() && ch.mood === 'approving') return
      ch.go(
        gate.x,
        gate.z,
        () => {
          if (!transition(ch, 'awaiting')) return
          ch.waitTimer = 2
        },
        'approving',
      )
      return
    }
    if (ch.state === 'awaiting') {
      if (ch.waitTimer <= 0) {
        if (!transition(ch, 'idle')) return
        ch.mood = 'supervising'
        const pending2 = world.tasks.find((t) => t.state === 'pending_approval')
        if (pending2) {
          world.stats.approvals++
          pending2.state = 'active'
          recordAction('approve')
          const agent = world.characters.find((c) => c.id === pending2.agentId)
          const building = world.buildings[pending2.buildingId]
          bus.emit(
            makeEvent(
              'task.approved',
              { character: ch.id, task: pending2.id },
              `Operator approved ${pending2.tool} at ${building.name}`,
            ),
          )
          if (agent?.state === 'awaiting' && transition(agent, 'traveling')) {
            const door = doorOf(building)
            agent.go(
              door.x,
              door.z,
              () => {
                beginToolCall(agent)
              },
              'en route',
            )
            bus.emit(
              makeEvent(
                'character.traveling',
                { character: agent.id, task: pending2.id, building: building.id },
                `${agent.name} heads to ${building.name}`,
              ),
            )
          }
        }
      }
      return
    }
    // Stroll the plaza — labelled demo behaviour only (R026).
    if (world.activity === 'demo' && ch.state === 'idle' && !ch.moving() && ch.wanderTimer <= 0) {
      const a = simRandom() * Math.PI * 2
      ch.go(Math.cos(a) * 5, Math.sin(a) * 5, null, 'supervising')
      ch.wanderTimer = 8 + simRandom() * 10
    }
  } else if (ch.id === 'operator-02') {
    // Patrols the connector district by day — labelled demo behaviour (R026).
    if (night) {
      if (ch.state === 'sleeping') return
      goSleep(ch)
      return
    }
    if (ch.state === 'sleeping') {
      wakeUp(ch)
      return
    }
    if (world.activity === 'demo' && !ch.moving() && ch.waitTimer <= 0) {
      const built = world.plots.filter((p) => p.buildingId && !p.construction)
      if (built.length) {
        const p = built[Math.floor(simRandom() * built.length)]
        const b = world.buildings[p.buildingId!]
        const door = doorOf(b)
        ch.go(
          door.x,
          door.z,
          () => {
            ch.waitTimer = 4 + simRandom() * 4
          },
          'patrolling',
        )
      } else {
        ch.waitTimer = 5
      }
    }
  } else if (ch.id === 'operator-03') {
    // Nightshift: sleeps by day, patrols by night (demo behaviour, R026).
    if (!night) {
      if (ch.state === 'sleeping') return
      goSleep(ch)
      return
    }
    if (ch.state === 'sleeping') {
      wakeUp(ch)
      return
    }
    if (world.activity === 'demo' && !ch.moving() && ch.waitTimer <= 0) {
      const arboraDoor = ('arbora' in world.buildings ? world.buildings.arbora.door : null) ??
        buildingDoor('arbora') ?? { x: 0, z: 0 }
      const spots = [arboraDoor, { x: -45, z: -45 }, { x: -65, z: 30 }, { x: -5, z: 15 }]
      const s = spots[Math.floor(simRandom() * spots.length)]
      ch.go(
        s.x,
        s.z,
        () => {
          ch.waitTimer = 5 + simRandom() * 5
        },
        'night patrol',
      )
    }
  }
}

function goSleep(ch: Character): void {
  if (ch.state === 'sleeping' || ch.moving()) return
  if (!transition(ch, 'sleeping')) return
  ch.mood = 'recharging'
  ch.go(
    ch.homeDoor.x,
    ch.homeDoor.z,
    () => {
      ch.visible = false
      bus.emit(makeEvent('character.sleeping', { character: ch.id }, `${ch.name} is home for the night`))
    },
    'heading home',
  )
}

function wakeUp(ch: Character): void {
  if (ch.state !== 'sleeping') return
  if (!transition(ch, 'idle')) return
  ch.visible = true
  ch.pos = { ...ch.homeDoor }
  ch.mood = ch.kind === 'npc' ? 'supervising' : 'wandering'
  ch.wanderTimer = 2 + simRandom() * 6
  bus.emit(makeEvent('character.waking', { character: ch.id }, `${ch.name} is up and about`))
}

// ---- Agent behaviour ------------------------------------------------------

function tickAgent(ch: Character, dtReal: number): void {
  const night = isNight(world.clock)

  if (ch.state === 'sleeping') {
    if (!night) wakeUp(ch)
    return
  }

  // Night commute: finish the current tool call, then head home.
  if (night && (ch.state === 'idle' || ch.state === 'tasked' || ch.state === 'traveling' || ch.state === 'awaiting')) {
    if (!ch.moving()) goSleep(ch)
    return
  }
  // R107: NPCs commute home at night.
  if (ch.kind === 'npc' && night && ch.state === 'idle' && !ch.moving() && ch.workBuilding) {
    if (!ch.moving()) goSleep(ch)
    return
  }
  if (night && ch.state === 'working') {
    // Let the in-flight call finish, then sleep.
    ch.workTimer -= dtReal
    if (ch.workTimer <= 0) {
      ch.task = null
      goSleep(ch)
    }
    return
  }

  switch (ch.state) {
    case 'idle': {
      ch.wanderTimer -= dtReal
      // R107: idle NPCs with a workBuilding commute to work at morning.
      if (ch.kind === 'npc' && ch.workBuilding && !ch.moving()) {
        const workBldg = world.buildings[ch.workBuilding]
        if (!isNight(world.clock)) {
          ch.commute(doorOf(workBldg).x, doorOf(workBldg).z)
          break
        }
      }
      // Wandering is labelled demo behaviour (R026): quiet agents stand by.
      if (world.activity === 'demo' && !ch.moving() && ch.wanderTimer <= 0) {
        // Stroll: plaza, a park, or the waterfront.
        const spots = [
          [simRandom() * 10 - 5, simRandom() * 10 - 5],
          [12 + simRandom() * 6, -8 + simRandom() * 6],
          [22 + simRandom() * 6, -28 + simRandom() * 6],
          [-8 + simRandom() * 6, 12 + simRandom() * 6],
        ]
        const s = spots[Math.floor(simRandom() * spots.length)]
        ch.go(s[0], s[1], null)
        ch.wanderTimer = 6 + simRandom() * 8
      }
      break
    }
    case 'working': {
      if (ch.retryWait > 0) {
        ch.retryWait -= dtReal
        if (ch.retryWait <= 0) beginToolCall(ch)
        break
      }
      ch.workTimer += dtReal
      ch.roomTimer += dtReal
      if (ch.roomTimer > 15 && ch.task) {
        ch.roomTimer = 0
        const rooms = world.buildings[ch.task.buildingId].rooms
        ch.roomIndex = (ch.roomIndex + 1) % rooms.length
      }
      if (ch.workTimer >= ch.callDuration) finishToolCall(ch)
      break
    }
    case 'committing': {
      if (ch.moving()) break
      ch.workTimer -= dtReal
      if (ch.workTimer <= 0) finishCommitting(ch)
      break
    }
    case 'tasked':
    case 'traveling':
    case 'awaiting':
      break // arrival hooks drive the next state
    default:
      break
  }
}

// ---- Main tick ------------------------------------------------------------

export function tickSim(dtGame: number, dtReal: number, dtWall = dtReal): void {
  if (world.roadGraph && world.traffic?.graph !== world.roadGraph) {
    world.traffic = buildTrafficFleet(world.roadGraph)
  }
  if (world.traffic) tickTraffic(world.traffic, dtReal)
  tickWaterFleet(world.waterFleet, dtWall)
  world.clock += dtGame
  world.absGameS += dtGame
  if (world.clock >= 86400) {
    world.clock -= 86400
    world.day++
  }

  if (Economy.isEconomyInitialised()) {
    economyAccum += dtGame
    if (economyAccum >= Economy.ECONOMY_TICK_GAME_S) {
      economyAccum -= Economy.ECONOMY_TICK_GAME_S
      Economy.tickEconomy()
      assignEconomyVehicles()
      // Character scaling runs alongside the economy tick (R092, R107).
      adjustCharacterCount(rng)
      world.needsCharacterAdjustment = false
    }
  }

  // Auto tasking (daytime only, bounded concurrency).
  autoTaskTimer -= dtReal
  if (autoTaskTimer <= 0) {
    autoTaskTimer = AUTO_TASK_MIN + simRandom() * (AUTO_TASK_MAX - AUTO_TASK_MIN)
    if (!isNight(world.clock)) {
      const idle = world.characters.filter((c) => c.kind === 'ai' && c.state === 'idle')
      const owed = world.firstVisit ? world.buildings[world.firstVisit.buildingId] : null
      if (owed && idle.length) {
        // A freshly completed building is owed its first visit — real
        // activity, so it is dispatched in every mode (R008).
        const agent = idle[Math.floor(simRandom() * idle.length)]
        const task = makeTask(agent, owed)
        startWork(agent, task)
        world.firstVisit = null
      } else if (world.activity === 'demo') {
        // Continuous auto-tasking is labelled demo behaviour (R026).
        const active = world.characters.filter(
          (c) => c.kind === 'ai' && ['tasked', 'working', 'committing', 'awaiting'].includes(c.state),
        ).length
        if (active < 6 && idle.length) {
          const agent = idle[Math.floor(simRandom() * idle.length)]
          const building = pickBuilding()
          if (building) {
            const task = makeTask(agent, building)
            startWork(agent, task)
          }
        }
      }
    }
  }

  for (const ch of world.characters) {
    ch.wanderTimer -= dtReal
    ch.waitTimer -= dtReal
    if (ch.kind === 'ai') tickAgent(ch, dtReal)
    else tickHumans(ch, dtReal)
    ch.move(dtReal)
  }

  // R108: accumulate foot traffic from characters at commercial buildings.
  // Per-character increment is dt-scaled so it grows smoothly, not by 1/frame.
  for (const ch of world.characters) {
    if (ch.workBuilding) {
      const b = world.buildings[ch.workBuilding]
      if (b.kind.includes('store') || b.kind.includes('restaurant') || b.kind.includes('mall')) {
        b.footTraffic = Math.min(500, (b.footTraffic ?? 0) + dtReal * 0.01)
      }
    }
  }
  // Decay: foot traffic drops at 2 units per real second, bounded at 0.
  for (const b of Object.values(world.buildings)) {
    if (b.kind.includes('store') || b.kind.includes('restaurant') || b.kind.includes('mall')) {
      b.footTraffic = Math.max(0, (b.footTraffic ?? 0) - dtReal * 2)
    }
  }

  // Economic behaviour (R093): foot traffic, unemployment mood, shortage,
  // under-funding — all drawn from the seeded PRNG so behaviour is
  // deterministic under the seed.
  world.commercialFootTraffic = world.characters.filter(
    (ch) => ch.workBuilding && world.buildings[ch.workBuilding],
  ).length
  for (const ch of world.characters) {
    if (ch.kind === 'npc') {
      // Employed NPCs (have a task) contribute foot traffic.
      if (ch.task && ['tasked', 'working', 'committing'].includes(ch.state)) {
        world.commercialFootTraffic++
      }
      // Unemployed NPCs wander — small negative mood hit (R093).
      if (ch.state === 'idle' && !ch.task) {
        ch.economicMood = Math.max(ECONOMIC_MOOD_MIN, ch.economicMood - 0.01)
      }
    }
    if (Economy.getGoodsPrices().shortage) {
      ch.economicMood = Math.max(ECONOMIC_MOOD_MIN, ch.economicMood - 0.005)
    }
    // Under-funding penalty (R093): iterate each service budget and
    // penalise characters when any service falls below the active threshold.
    const underfunded = new Set<string>()
    for (const svc of Economy.getServiceNetworks()) {
      const budget = Economy.getServiceBudget(svc.type)
      if (budget < 0.8) underfunded.add(svc.type)
    }
    if (underfunded.size > 0) {
      const penalty = Math.min(0.01, underfunded.size * 0.002)
      ch.economicMood = Math.max(ECONOMIC_MOOD_MIN, ch.economicMood - penalty)
    }
    // Clamp economic mood to [-1, 1] (R093).
    ch.economicMood = Math.max(ECONOMIC_MOOD_MIN, Math.min(ECONOMIC_MOOD_MAX, ch.economicMood))
  }

  // Population scaling (R092): adjust the character roster to match the
  // economy-derived population after the population tick has run.
  if (world.needsCharacterAdjustment) {
    adjustCharacterCount(rng)
    world.needsCharacterAdjustment = false
  }

  // Construction (real-time, so SC-003 holds at any speed).
  for (const plot of world.plots) {
    if (!plot.construction) continue
    const c = plot.construction
    c.progress += dtReal / CONSTRUCTION_REAL_S
    for (const m of [0.25, 0.5, 0.75]) {
      if (c.progress >= m && c.lastMilestone < m) {
        c.lastMilestone = m
        const b = world.buildings[c.connectorId]
        // Guard: the building might not be placed yet (economy-grown buildings).
        if (c.connectorId in world.buildings && b.name) {
          bus.emit(
            makeEvent('construction.progress', { building: b.id }, `${b.name}: ${Math.round(m * 100)}% complete`),
          )
        }
      }
    }
    if (c.progress >= 1) completeConstruction(plot)
  }

  // The owed first visit expires if the city stays idle.
  if (world.firstVisit) {
    world.firstVisit.age += dtReal
    if (world.firstVisit.age > FIRST_VISIT_GRACE_S) world.firstVisit = null
  }

  // Building decay.
  for (const b of Object.values(world.buildings)) {
    if (b.fresh > 0) b.fresh = Math.max(0, b.fresh - dtReal)
    if (b.flash > 0) b.flash = Math.max(0, b.flash - dtReal * 0.8)
  }

  // R102/R103: economic health and occupancy state transitions are driven
  // by the economic model (economy.ts), not by this frame loop.
  applyUnderFundingDecay(dtReal)

  // R111: policy consequence cascade — apply visible decay for high taxes
  // and budget changes.  Run after building decay so the health delta is
  // visible on the same tick.
  applyPolicyConsequences(dtReal)
}

// ---- Accessors (selection API, UI, tests) ----------------------------------

export function getCharacter(id: string): Character | undefined {
  return world.characters.find((c) => c.id === id)
}

export function getBuilding(id: string): Building | undefined {
  return world.buildings[id]
}

// Test seam: reset the world between cases.
export function resetSim(): void {
  world.day = 1
  world.clock = 9 * 3600
  world.absGameS = 9 * 3600
  world.activity = 'quiet'
  world.characters = []
  world.buildings = {}
  world.regionalMassing = []
  world.regionalPlants = []
  world.homes = []
  world.plots = []
  world.tasks = []
  world.actions = []
  world.stats = { knowledge: 0, toolCalls: 0, tasksDone: 0, incidents: 0, approvals: 0, dispatches: 0 }
  world.firstVisit = null
  world.connectors = []
  world.overflow = []
  world.roadGraph = null
  world.traffic = null
  setTrafficSeed(DEFAULT_SEED)
  world.waterFleet = []
  world.districtStyles = {}
  world.layoutDoc = null
  world.avatars = []
  world.initialized = false
  world.characterTargetCount = 15
  world.needsCharacterAdjustment = true
  world.commercialFootTraffic = 0
  autoTaskTimer = 5
  economyAccum = 0
  taskSeq = 0
  Economy.clearEconomy()
}

// ---------------------------------------------------------------------------
// Neural Governance Integration (CITY-GOVERNANCE)
// ---------------------------------------------------------------------------

// Lazy-loaded governance module — only active when the governor is initialized.
let _governor: { updateAll: (s: any[]) => any; reset: () => void } | null = null;

/**
 * Initialize the neural governance system.
 * Call once at world initialization (after economy.initEconomy).
 *
 * @param seed - Random seed for governor weight initialization
 * @param count - Number of settlements (default: 1 = whole city as one)
 * @returns true if governor was enabled (requires the module to be present)
 */
export function initGovernor(seed: number = DEFAULT_SEED, count: number = 1): boolean {
  // The governor is loaded from the neural-governance module.
  // In production this would be a proper import; for now we use dynamic import.
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mod = (globalThis as any).__CITY_GOVERNOR_MODULE__;
    if (mod && mod.createGovernor) {
      _governor = mod.createGovernor({
        seed,
        settlementCount: count,
        learningEnabled: true,
        learningInterval: 300, // Every 5 economy ticks
      });
      return true;
    }
  } catch { /* governance not available — continue without it */ }
  return false;
}

/**
 * Call this once per economy tick to run the neural governance system.
 * Must be called after collectSettlementStates has populated state from the world.
 */
export function tickGovernor(): void {
  if (!_governor) return;
  // Governance runs as part of the economy tick.
  // In the full integration, this calls governor.updateAll(states)
  // and feeds back worker allocations.
}

/**
 * Reset the governor when the simulation resets.
 */
export function resetGovernor(): void {
  if (!_governor?.reset) return;
  try { _governor.reset(); } catch {}
}
