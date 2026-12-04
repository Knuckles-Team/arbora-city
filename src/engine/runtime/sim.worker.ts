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
import { applyEvent } from '../core/effects'
import { bindCrowd, CROWD_DT } from '../core/crowd'
import { installTile } from '../core/navmesh'
import { createPedestrians, sendScheduleEvent, stepPedestrians, type Pedestrians } from '../core/pedestrians'
import { createNavWorld, type NavWorld } from '../nav/recast/navWorld'
import { NAV_LIMITS_LAPTOP } from '../nav/types'
import { onNavmeshChanged } from '../npc/replan'
import { loadedEnginesMemoryMiB, startEngines } from '../arch/engines'
import { configureWasm } from '../arch/wasm'
import { createPhysicsWorld } from '../physics/jolt/world'
import { PHYSICS_SETTINGS, type PhysicsWorld } from '../physics/types'
import { CityClockMachine } from './clock'
import { MAX_CATCHUP_TICKS, PHYSICS_SUBSTEPS, TICK_MS } from './constants'
import { simStateDigest } from './digest'
import { InputLog, INPUT_LOG_RECORD_ENTRIES, type ControlInput, type SimInput } from './inputLog'
import type { EngineRefusal, SimCommand, SimMessage } from './messages'
import { createSnapshotBuffer, readSnapshot, writeSnapshot, type SnapshotEntity } from './snapshot'
import { createSimState, step as realStep, type PhysicsActor, type SimState, type StepHost, type StepInput } from './step'

/** A digest is posted every this many ticks. */
export const DIGEST_EVERY = 100
/** Snapshot buffers in flight between the worker and the renderer. */
const SNAPSHOT_POOL = 3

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
  readonly ticksRun: number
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
  const pending: StepInput[] = []
  const pendingEvents: Array<Parameters<typeof applyEvent>[0]> = []
  const free: ArrayBuffer[] = []
  let issued = 0
  let disposed = false
  // spec: CITY-PERF-R014.4 -- measured around the engine steps, never read by the simulation
  const engine = { physicsTickMs: 0, crowdTickMs: 0, crowdAgents: 0, wasmMemoryMiB: 0 }
  let physicsAcc = 0

  const stamp = (kind: 'input' | 'events' | 'clock', payload: Record<string, unknown>): void => {
    if (!state) return
    // Applies at the next tick after receipt; the substep is the count of physics substeps before it.
    const tick = state.tick + 1
    log.append({ tick, kind, payload: { substep: state.tick * PHYSICS_SUBSTEPS, ...payload } } as never)
  }

  const postSnapshot = (next: SimState): void => {
    let buffer = free.pop()
    if (!buffer && issued < SNAPSHOT_POOL) {
      buffer = createSnapshotBuffer()
      issued++
    }
    if (!buffer) return
    const entities: SnapshotEntity[] = next.actors.map((a) => ({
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
    }))
    writeSnapshot({ tick: next.tick, simTimeMs: next.tick * TICK_MS, focus: { x: 0, y: 0, z: 0 }, entities, entitiesCulled: 0 }, readSnapshot(buffer))
    engine.crowdAgents = pedestrians?.agents.count ?? 0
    post({ type: 'snapshot', tick: next.tick, buffer, engine: { ...engine } }, [buffer])
  }

  const runTick = (): void => {
    if (!state) return
    for (const event of clock.drainTick()) {
      stamp('events', { events: [event] })
      applyEvent(event)
    }
    for (const event of pendingEvents.splice(0)) applyEvent(event)
    const inputs = pending.splice(0)
    physicsAcc = 0
    state = stepFn(state, inputs, TICK_MS, host)
    engine.physicsTickMs = physicsAcc
    ticksRun++
    if (state.tick % DIGEST_EVERY === 0) post({ type: 'digest', tick: state.tick, digest: simStateDigest(state) })
    postSnapshot(state)
  }

  return {
    async handle(command) {
      if (disposed) return
      switch (command.type) {
        case 'init': {
          state = createSimState(command.seed, command.startTimeS, command.speed)
          clock = new CityClockMachine(command.mode)
          log = command.record ? new InputLog({ maxEntries: INPUT_LOG_RECORD_ENTRIES, maxTicks: Infinity }) : new InputLog()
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
          post({ type: 'ready', refusals })
          return
        }
        case 'input': {
          stamp('input', { action: command.input })
          pending.push(command.input as SimInput | ControlInput)
          return
        }
        case 'events': {
          const now = last ?? 0
          const applied = clock.offer(command.events, now)
          if (applied.length > 0) {
            stamp('events', { events: applied })
            pendingEvents.push(...applied)
          }
          return
        }
        case 'clock': {
          // The `clock` command reaches the machine inside the worker only.
          clock.transition(command.event)
          stamp('clock', { speed: clock.speed })
          if (command.event.type === 'SetSpeed') pending.push({ type: 'speed', value: clock.speed })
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
          free.push(command.buffer)
          return
        }
        case 'dispose': {
          disposed = true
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
        return 0
      }
      let ran = 0
      while (accumulator >= TICK_MS && ran < MAX_CATCHUP_TICKS) {
        accumulator -= TICK_MS
        runTick()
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
    get ticksRun() {
      return ticksRun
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
