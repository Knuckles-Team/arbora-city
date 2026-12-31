/**
 * @file sim.worker.ts
 * @description The simulation worker (CITY-RUNTIME-R001.1, CITY-RUNTIME-R002.5,
 * CITY-ARCH-R020.6). It runs a fixed-step accumulator on `performance.now()`:
 * each wake adds the elapsed time, runs `step` while the accumulator holds 50 ms
 * and runs at most `MAX_CATCHUP_TICKS` steps per wake. A wake that needs more
 * drops the remainder and counts the dropped ticks in `overrunTicks`.
 *
 * The worker loads both upstream engines in parallel and posts `ready` only
 * after that; a refused engine is named in `ready.refusals` and nothing
 * substitutes for it. Every command it applies is appended to the `InputLog`
 * at the tick it applies, and a digest is posted every 100 ticks.
 */
import { applyEvent, type SourceEvent } from '../core/effects'
import { bindCrowd, CROWD_DT } from '../core/crowd'
import { bus, setTimeSource, type CityEvent } from '../core/events'
import { replayRun } from '../core/replay'
import { weatherView } from '../render/weather'
import { world } from '../core/sim'
import { createScenarioPlayer, type ScenarioPlayer } from '../../source/demo/scenarioPlayer'
import { installTile } from '../core/navmesh'
import { createPedestrians, sendScheduleEvent, stepPedestrians, type Pedestrians } from '../core/pedestrians'
import { createNavWorld, type NavWorld } from '../nav/recast/navWorld'
import { NAV_LIMITS_LAPTOP } from '../nav/types'
import { onNavmeshChanged } from '../npc/replan'
import { loadedEnginesMemoryMiB, startEngines } from '../arch/engines'
import { configureWasm } from '../arch/wasm'
import { createPhysicsWorld } from '../physics/jolt/world'
import { PHYSICS_SETTINGS, type PhysicsWorld } from '../physics/types'
import { CityClockMachine, DEMO_SPEEDS } from './clock'
import { applyCityInput, bootCity, createCityRun, DIGEST_EVERY_TICKS, weatherInput, type CityRun } from './cityRun'
import { MAX_CATCHUP_TICKS, PHYSICS_SUBSTEPS, TICK_MS } from './constants'
import { simStateDigest, stateDigest } from './digest'
import { InputLog, INPUT_LOG_RECORD_ENTRIES, type ControlInput, type SimInput } from './inputLog'
import type { EngineRefusal, SimCommand, SimMessage } from './messages'
import { createReplay } from './replay'
import { createWorldSender, type WorldSender } from './worldSync'
import { createSnapshotBuffer, readSnapshot, writeSnapshot } from './snapshot'
import { createSharedSnapshotTransport, selectTransport, SNAPSHOT_POOL, type SharedSnapshotTransport } from './transport'
import { createSimState, step as realStep, type PhysicsActor, type SimState, type StepHost, type StepInput } from './step'
import { deserializeSimState, serializeSimState } from './simStateJson'

/** A digest is posted every this many city ticks. */
export const DIGEST_EVERY = DIGEST_EVERY_TICKS

const KIND_CODE = { walker: 0, wheeled: 1, boat: 2, plane: 3, heli: 4, body: 5 } as const

export type Post = (message: SimMessage, transfer?: Transferable[]) => void

/** What the host (production or a test) supplies. */
export interface SimDeps {
  /** The pure step; the worker never replaces it in production. */
  step?: typeof realStep
  /** The other systems of the tick: actors, worlds, traffic. Built after both engines are loaded. */
  makeHost?: (engines: { physics: PhysicsWorld | undefined; nav: NavWorld | undefined; pedestrians: Pedestrians | undefined }) => StepHost
  /** Start the engines; defaults to `loadUpstream` of both. */
  loadEngines?: () => Promise<EngineRefusal[]>
}

/** The state the worker keeps and the two entry points that drive it. */
export interface SimWorkerHost {
  handle(command: SimCommand): Promise<void>
  /** One wake at `nowMs`; returns the ticks run. */
  wake(nowMs: number): number
  readonly log: InputLog
  readonly state: SimState | undefined
  readonly overrunTicks: number
  /** Posts the worker skipped because every buffer of the transfer pool was held (CITY-RUNTIME-R001.3). */
  readonly snapshotsDropped: number
  readonly ticksRun: number
  /** City ticks completed: 50 ms of simulation time each at speed 1. */
  readonly cityTick: number
}

/** Load both engines in parallel and report every refusal (CITY-ARCH-R020.6). */
export const loadEngines: () => Promise<EngineRefusal[]> = startEngines

// spec: CITY-RUNTIME-R001.1, CITY-RUNTIME-R002.5, CITY-ARCH-R020.6
/** The worker's logic with no dependence on `self`, so tests drive the same code the worker runs. */
export const createSimHost = (post: Post, deps: SimDeps = {}): SimWorkerHost => {
  const stepFn = deps.step ?? realStep
  let state: SimState | undefined
  let host: StepHost | undefined
  let physicsWorld: PhysicsWorld | undefined
  let navWorld: NavWorld | undefined
  let pedestrians: Pedestrians | undefined
  let clock = new CityClockMachine('demo')
  let log = new InputLog()
  let accumulator = 0
  let last: number | undefined
  let overrunTicks = 0
  let ticksRun = 0
  // The city world (CITY-RUNTIME-R001.1): the run over its fixed substeps, the scenario player, the speed.
  let run: CityRun | undefined
  let player: ScenarioPlayer | undefined
  let citySpeed = 1
  let sender: WorldSender | undefined
  let unsubscribeBus: (() => void) | undefined
  let resync = true
  let busEvents: CityEvent[] = []
  let appliedEvents: SourceEvent[] = []
  let fleetOf: Extract<SimCommand, { type: 'init' }>['fleet']
  let layoutOf: Extract<SimCommand, { type: 'init' }>['layout']
  // The world seed of this run; a scrub replays over it, never over a default.
  let seedOf: number | undefined
  // Commands apply in the order they arrived, at the start of the next tick (CITY-RUNTIME-R002.2).
  const queue: Array<{ kind: 'input'; action: SimInput | ControlInput } | { kind: 'events'; events: SourceEvent[] }> = []
  const pending: StepInput[] = []
  const free: ArrayBuffer[] = []
  let issued = 0
  let disposed = false
  // spec: CITY-RUNTIME-R001.3
  /** The shared-memory transport when the page is isolated; undefined in transfer mode. */
  let transport: SharedSnapshotTransport | undefined
  /** Posts the worker skipped because every buffer of the pool was held (CITY-RUNTIME-R001.3). */
  let snapshotsDropped = 0
  // spec: CITY-PERF-R014.4 -- measured around the engine steps, never read by the simulation
  const engine = { physicsTickMs: 0, crowdTickMs: 0, crowdAgents: 0, wasmMemoryMiB: 0 }
  let physicsAcc = 0

  const stamp = (kind: 'input' | 'events' | 'clock', payload: Record<string, unknown>): void => {
    if (!state) return
    // Applies at the next city tick after receipt; the substep is the count of city substeps before it.
    const tick = (run?.tick ?? state.tick) + 1
    log.append({ tick, kind, payload: { substep: run?.substeps ?? state.tick * PHYSICS_SUBSTEPS, ...payload } } as never)
  }

  const effectiveSpeed = (): number => (clock.state === 'Paused' ? 0 : citySpeed)

  const postWorld = (): void => {
    if (!state || !sender) return
    const full = resync
    resync = false
    post(
      sender.delta({
        tick: run?.tick ?? 0,
        wallTick: state.tick,
        provenance: clock.mode === 'demo' ? 'demo' : 'live',
        scenarioState: player?.state() ?? null,
        full,
        busEvents: busEvents.splice(0),
        applied: appliedEvents.splice(0),
        weather: weatherView(state.weather, world.absGameS),
      }),
    )
  }

  /** Apply the commands that arrived since the last tick, in arrival order; returns how many applied. */
  const flushQueue = (): number => {
    let applied = 0
    // Commands arrive after init; before it there is no seeded world to apply them to.
    if (seedOf === undefined) return 0
    for (const item of queue.splice(0)) {
      if (item.kind === 'input') applyCityInput(item.action, seedOf)
      else
        for (const event of item.events) {
          applyEvent(event)
          appliedEvents.push(event)
        }
      applied++
    }
    return applied
  }

  const onCityTick = (tick: number): void => {
    // spec: CITY-SOURCE-R011.2 -- the steps due at this tick enter as one logged batch.
    const fired = player?.advance(tick) ?? []
    if (fired.length > 0) {
      stamp('events', { events: fired })
      for (const event of fired) {
        applyEvent(event)
        appliedEvents.push(event)
      }
    }
    if (state && tick % DIGEST_EVERY === 0) post({ type: 'digest', tick, digest: stateDigest(state) })
  }

  const postSnapshot = (next: SimState): void => {
    const source = {
      tick: next.tick,
      simTimeMs: next.tick * TICK_MS,
      focus: { x: 0, y: 0, z: 0 },
      entities: next.actors.map((a) => ({
        id: a.id,
        x: a.position[0],
        y: a.position[1],
        z: a.position[2],
        qx: a.rotation[0],
        qy: a.rotation[1],
        qz: a.rotation[2],
        qw: a.rotation[3],
        kind: KIND_CODE[a.kind],
        state: 0,
        flags: 0,
      })),
      entitiesCulled: 0,
    }
    if (transport) {
      // spec: CITY-RUNTIME-R001.3 -- shared mode: write a slot that is
      // neither latestSlot nor readingSlot, then publish it with Atomics.
      const slot = transport.pickSlot()
      writeSnapshot(source, transport.slotView(slot))
      engine.crowdAgents = pedestrians?.agents.count ?? 0
      transport.publish(slot)
      post({ type: 'snapshot', tick: next.tick, buffer: transport.buffer, slot, engine: { ...engine } })
      return
    }
    let buffer = free.pop()
    if (!buffer && issued < SNAPSHOT_POOL) {
      buffer = createSnapshotBuffer()
      issued++
    }
    if (!buffer) {
      // spec: CITY-RUNTIME-R001.3 -- with no free buffer the worker skips
      // that post and adds 1 to snapshotsDropped.
      snapshotsDropped++
      return
    }
    writeSnapshot(source, readSnapshot(buffer))
    engine.crowdAgents = pedestrians?.agents.count ?? 0
    post({ type: 'snapshot', tick: next.tick, buffer, engine: { ...engine } }, [buffer])
  }

  const runTick = (speed: number): void => {
    if (!state || !run) return
    flushQueue()
    for (const event of clock.drainTick()) {
      stamp('events', { events: [event] })
      applyEvent(event)
      appliedEvents.push(event)
    }
    run.feed(speed)
    const inputs = [...pending.splice(0), weatherInput()]
    physicsAcc = 0
    state = stepFn(state, inputs, TICK_MS, host)
    engine.physicsTickMs = physicsAcc
    ticksRun++
    postWorld()
    postSnapshot(state)
  }

  return {
    async handle(command) {
      if (disposed) return
      switch (command.type) {
        case 'init': {
          // spec: CITY-RUNTIME-R003.2 — a restored save boots from the stored state; absent boots a fresh one.
          seedOf = command.seed
          state = command.state !== undefined ? deserializeSimState(command.state) : createSimState(command.seed, command.startTimeS, command.speed)
          clock = new CityClockMachine(command.mode)
          citySpeed = command.speed > 0 ? command.speed : 1
          if (command.speed === 0) clock.transition({ type: 'Pause' })
          // spec: CITY-RUNTIME-R001.3 -- the snapshot transport of this run; the host can force `transfer`.
          transport = command.snapshotTransport === 'transfer' ? undefined : selectTransport() === 'shared' ? createSharedSnapshotTransport() : undefined
          const logOptions = command.header ? { header: command.header } : {}
          log = command.record ? new InputLog({ maxEntries: INPUT_LOG_RECORD_ENTRIES, maxTicks: Infinity, ...logOptions }) : new InputLog(logOptions)
          const physicsSettings = command.phone ? PHYSICS_SETTINGS.phone : PHYSICS_SETTINGS.default
          configureWasm({
            ...(command.kitBaseUrl ? { kitBaseUrl: command.kitBaseUrl } : {}),
            ...(command.kitBaseUrl && command.wasmMemoryMiB ? { wasmMemoryMiB: command.wasmMemoryMiB } : {}),
            jobThreads: physicsSettings.workerThreads,
          })
          const refusals = await (deps.loadEngines ?? loadEngines)()
          let physics: PhysicsWorld | undefined
          if (!refusals.some((r) => r.id === 'jolt')) physics = createPhysicsWorld(1, physicsSettings)
          physicsWorld = physics
          // The nav world is built after both engines are loaded; without `recast` citizens hold their last place.
          if (!refusals.some((r) => r.id === 'recast')) {
            // the crowd cap is the session's, read from the init the runtime wrote in the input log header
            navWorld = createNavWorld(command.crowdAgents === undefined ? {} : { limits: { crowdAgents: command.crowdAgents, navTileBuildMs: command.navTileBuildMs ?? NAV_LIMITS_LAPTOP.navTileBuildMs } })
            bindCrowd(navWorld)
            pedestrians = createPedestrians(navWorld.limits.crowdAgents)
          }
          const crowd = pedestrians
          const base: StepHost = { actors: [] as PhysicsActor[], worlds: physics ? [physics] : [] }
          if (crowd) {
            base.citizens = (next) => {
              const started = performance.now()
              void stepPedestrians(crowd, (next.tick * TICK_MS) / 1000, CROWD_DT)
              engine.crowdTickMs = performance.now() - started
            }
          }
          host = deps.makeHost?.({ physics, nav: navWorld, pedestrians }) ?? base
          // the substeps of one tick add up into the tick's physics time
          host.around = (_kind, run) => {
            const started = performance.now()
            run()
            physicsAcc += performance.now() - started
          }
          engine.wasmMemoryMiB = loadedEnginesMemoryMiB()
          // The city world boots the way a replay boots: seed, fleet, start time, layout (CITY-RUNTIME-R002.2).
          unsubscribeBus?.()
          busEvents = []
          appliedEvents = []
          unsubscribeBus = bus.subscribe((event) => busEvents.push({ ...event }))
          setTimeSource(() => world.clock)
          fleetOf = command.fleet
          layoutOf = command.layout
          bootCity(command.seed, command.layout ?? null, { timeOfDayS: command.startTimeS, ...(command.fleet ? { fleet: command.fleet } : {}) })
          run = createCityRun(onCityTick)
          player = command.scenario ? createScenarioPlayer(command.scenario, command.classes ?? []) : undefined
          player?.start()
          sender = createWorldSender()
          resync = true
          post({ type: 'ready', refusals })
          postWorld()
          return
        }
        case 'input': {
          stamp('input', { action: command.input })
          queue.push({ kind: 'input', action: command.input as SimInput | ControlInput })
          if (command.input.type === 'control') pending.push(command.input)
          return
        }
        case 'events': {
          const now = last ?? 0
          const applied = clock.offer(command.events, now)
          if (applied.length > 0) {
            stamp('events', { events: applied })
            queue.push({ kind: 'events', events: applied })
          }
          return
        }
        case 'clock': {
          // The `clock` command reaches the machine inside the worker only.
          clock.transition(command.event)
          if (command.event.type === 'SetSpeed') citySpeed = clock.speed
          stamp('clock', { speed: effectiveSpeed() })
          if (command.event.type === 'SetSpeed') pending.push({ type: 'speed', value: clock.speed })
          return
        }
        case 'speed': {
          // The speed buttons: 0 pauses, any other value runs the city at that speed (CITY-RUNTIME-R002.3).
          const value = command.value
          if (value <= 0) {
            if (clock.state === 'Running') clock.transition({ type: 'Pause' })
            if (player?.state() === 'Playing') player.pause()
          } else {
            if (clock.state === 'Paused') clock.transition({ type: 'Resume' })
            if (clock.mode === 'demo' && (DEMO_SPEEDS as readonly number[]).includes(value)) clock.transition({ type: 'SetSpeed', speed: value })
            citySpeed = value
            pending.push({ type: 'speed', value })
            if (player?.state() === 'Paused') player.resume()
          }
          stamp('clock', { speed: value > 0 ? value : 0 })
          return
        }
        case 'step': {
          runTick(Math.max(citySpeed, 1))
          return
        }
        // spec: CITY-RUNTIME-R003.2 -- the save request answers the serialized state with its digest.
        case 'saveRequest': {
          if (!state) return
          post({ type: 'state', json: serializeSimState(state), tick: state.tick, digest: simStateDigest(state) })
          return
        }
        case 'scrub': {
          // The replayed window replaces the world; the run restarts over it and the mirror resyncs (R029).
          // A scrub before init has no world seed to replay over, and refuses.
          if (seedOf === undefined) return
          replayRun(command.actions, { seed: seedOf, durationGameS: command.durationGameS, dtGame: 5, ...(fleetOf ? { fleet: fleetOf } : {}), ...(world.layoutDoc ?? layoutOf ? { layout: (world.layoutDoc ?? layoutOf) as NonNullable<typeof layoutOf> } : {}) })
          run = createCityRun(onCityTick)
          resync = true
          postWorld()
          return
        }
        case 'exportLog': {
          post({ type: 'log', entries: log.entries(), header: log.header, dropped: log.droppedCount() })
          return
        }
        case 'replay': {
          const replayed = createReplay(command.seed, command.layout, command.log, command.boot)
          for (const tick of command.ticks) {
            const got = replayed.advance(tick).find((d) => d.tick === tick)
            post({ type: 'replayDigest', tick, digest: got?.digest ?? null })
          }
          post({ type: 'replayDone' })
          return
        }
        case 'tile': {
          // A built tile replaces the chunk's tile; a changed tile re-plans the walks that cross it (CITY-NPC-R015).
          if (navWorld) installTile(navWorld, command.result, (chunkId) => void onNavmeshChanged(chunkId))
          return
        }
        case 'schedule': {
          if (pedestrians) sendScheduleEvent(pedestrians, command.citizenId, command.event, command.at, command.target)
          return
        }
        case 'returnBuffer': {
          // In the shared transport no buffer is transferred, so there is nothing to hand back.
          if (!transport) free.push(command.buffer)
          return
        }
        case 'dispose': {
          disposed = true
          unsubscribeBus?.()
          unsubscribeBus = undefined
          run = undefined
          player = undefined
          state = undefined
          physicsWorld?.dispose()
          physicsWorld = undefined
          bindCrowd(null)
          navWorld?.dispose()
          navWorld = undefined
          pedestrians = undefined
          return
        }
      }
    },
    wake(nowMs) {
      if (!state || disposed) return 0
      if (last === undefined) last = nowMs
      accumulator += nowMs - last
      last = nowMs
      if (clock.state === 'Paused') {
        accumulator = 0
        // A command sent while paused still applies and shows (CITY-RUNTIME-R002.2).
        if (queue.length > 0 && flushQueue() > 0) postWorld()
        return 0
      }
      let ran = 0
      while (accumulator >= TICK_MS && ran < MAX_CATCHUP_TICKS) {
        accumulator -= TICK_MS
        runTick(effectiveSpeed())
        ran++
      }
      if (accumulator >= TICK_MS) {
        // A wake that needs more drops the remainder and counts the dropped ticks.
        overrunTicks += Math.floor(accumulator / TICK_MS)
        accumulator = 0
      }
      return ran
    },
    get log() {
      return log
    },
    get state() {
      return state
    },
    get overrunTicks() {
      return overrunTicks
    },
    get snapshotsDropped() {
      return snapshotsDropped
    },
    get ticksRun() {
      return ticksRun
    },
    get cityTick() {
      return run?.tick ?? 0
    },
  }
}

/** The wake period of the worker loop, in milliseconds. */
const WAKE_MS = 10

const scope = globalThis as unknown as {
  WorkerGlobalScope?: unknown
  postMessage?: (message: unknown, transfer?: Transferable[]) => void
  onmessage?: ((event: { data: SimCommand }) => void) | null
}
// Only a real worker scope starts the loop; importing this module anywhere else (tests, the main graph) does nothing.
if (typeof scope.WorkerGlobalScope !== 'undefined' && scope.postMessage) {
  const host = createSimHost((message, transfer) => scope.postMessage?.(message, transfer ?? []))
  let timer: ReturnType<typeof setInterval> | undefined
  scope.onmessage = (event) => {
    void host.handle(event.data).then(() => {
      if (event.data.type === 'init' && timer === undefined) timer = setInterval(() => host.wake(performance.now()), WAKE_MS)
      if (event.data.type === 'dispose' && timer !== undefined) clearInterval(timer)
    })
  }
}
