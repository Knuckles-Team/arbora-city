/**
 * @file sim.worker.ts
 * @description The simulation worker (CITY-RUNTIME-R001.1). A fixed-step
 * accumulator driven on `performance.now()`: each wake adds the elapsed time,
 * runs `step(state, inputs, TICK_MS)` while the accumulator holds 50 ms, and
 * runs at most MAX_CATCHUP_TICKS steps per wake. A wake that needs more
 * drops the remainder and adds the number of dropped ticks to
 * `overrunTicks` (a 400 ms stall needs 8 ticks, runs 5, and counts 3).
 *
 * The real wiring guards everything on `self` being a worker global; the
 * pure wake/state functions are exported so the unit suite can drive the
 * accumulator with fake time.
 */
// spec: CITY-RUNTIME-R001.1
import { TICK_MS, MAX_CATCHUP_TICKS } from './constants'
import type { SimCommand } from './messages'
import { step, type StepInput } from './step'
import { bootWorld } from './replay'
import { initSystems, SYSTEMS } from './systems'
import { simRandomState } from '../core/sim'
import { createWorkerMachine, type WorkerMachineHandle } from './workerMachine'

/** The worker's whole state — nothing else follows it. */
export interface SimWorkerState {
  /** Ticks completed since init. */
  tick: number
  /** Simulation time in ms (ticks * TICK_MS). */
  timeMs: number
  /** Elapsed ms since the last wake that have not run yet. */
  accumulatorMs: number
  /** The last wake instant in ms — null before init. */
  lastNow: number | null
  /** Steps run since init. */
  steps: number
  /** Dropped ticks: the remainder of a wake past the cap, counted in ticks. */
  overrunTicks: number
  /** Pending inputs for the next step. */
  queue: StepInput[]
  /** The speed the run is at (1 = 1×). */
  speed: number
  /** The raw generator state carried through the run (CITY-RUNTIME-R002.1). */
  rng: number
  /** The explicit lifecycle machine of the worker (Running -> Disposed). */
  machine: WorkerMachineHandle
}

/** A fresh accumulator. The world boots through `bootWorld` (CITY-RUNTIME-R002.2). */
export function createSimWorkerState(seed: number, nowMs: number, speed = 1): SimWorkerState {
  bootWorld(seed, null, { timeOfDayS: 9 * 3600 })
  // The registry is initialized once at worker start (CITY-ARCH-R014); the
  // step of R001.1 steps every system once per tick.
  initSystems(SYSTEMS, { tick: 0, timeMs: 0, rng: simRandomState() })
  return {
    tick: 0,
    timeMs: 0,
    accumulatorMs: 0,
    lastNow: nowMs,
    steps: 0,
    overrunTicks: 0,
    queue: [],
    speed,
    rng: simRandomState(),
    machine: createWorkerMachine(),
  }
}

/** What one wake ran: the steps and the dropped ticks. */
export interface WakeResult {
  stepsRun: number
  overrunDropped: number
}

/**
 * One accumulator wake. Each wake adds the elapsed time since the last wake;
 * at most MAX_CATCHUP_TICKS steps run; the remainder is dropped and added to
 * overrunTicks. The queued inputs are drained once into the first step of the
 * wake — the same queue is never applied twice.
 */
export function wakeSimWorker(
  state: SimWorkerState,
  nowMs: number,
  opts: { stepFn?: typeof step } = {},
): WakeResult {
  if (state.machine.state() === 'Disposed') return { stepsRun: 0, overrunDropped: 0 }
  const elapsed = state.lastNow === null ? 0 : Math.max(0, nowMs - state.lastNow)
  state.lastNow = nowMs
  state.accumulatorMs += elapsed

  const queued = state.queue.splice(0)
  const stepFn = opts.stepFn ?? step
  let stepsRun = 0
  // The whole queue is handed to the first step of the wake; later steps in
  // the same wake run empty, so every input applies exactly once.
  const inputs = queued.length > 0 ? queued : []

  while (state.accumulatorMs >= TICK_MS && stepsRun < MAX_CATCHUP_TICKS) {
    const next = stepFn(
      { tick: state.tick, timeMs: state.timeMs, speed: state.speed, rng: state.rng },
      stepsRun === 0 ? inputs : [],
      TICK_MS,
      state.speed,
    )
    state.tick = next.tick
    state.timeMs = next.timeMs
    state.rng = next.rng
    stepsRun++
    state.steps++
    state.accumulatorMs -= TICK_MS
  }

  let overrunDropped = 0
  if (state.accumulatorMs >= TICK_MS) {
    overrunDropped = Math.floor(state.accumulatorMs / TICK_MS)
    state.overrunTicks += overrunDropped
    state.accumulatorMs = 0
  }
  return { stepsRun, overrunDropped }
}

/** Handle one message from the main thread. Returns `true` when the worker is disposed. */
export function handleSimMessage(state: SimWorkerState, message: SimCommand): { disposed: boolean } {
  if (state.machine.state() === 'Disposed') return { disposed: true }
  switch (message.type) {
    case 'init':
      // The real wiring answers init by creating a fresh state; the unit
      // suite calls createSimWorkerState itself.
      throw new Error('init should be handled by the caller (createSimWorkerState)')
    case 'input':
      state.queue.push({ kind: 'input', payload: message.payload })
      return { disposed: false }
    case 'events':
      state.queue.push({ kind: 'events', payload: { substep: 0, events: message.batch.events } })
      return { disposed: false }
    case 'clock':
      if (message.action === 'pause') state.speed = 0
      else if (message.action === 'resume') state.speed = 1
      else if (typeof message.speed === 'number' && message.speed >= 0) state.speed = message.speed
      return { disposed: false }
    case 'returnBuffer':
      // The transfer pool does not exist in this row (CITY-RUNTIME-R001.3
      // lands it); the buffer is handed back and honestly ignored.
      return { disposed: false }
    case 'dispose':
      // Running -> Disposed; an illegal second dispose is an error, not a no-op.
      state.machine.dispose()
      return { disposed: true }
  }
}

/**
 * The real worker wiring: only when this module runs inside a DedicatedWorkerGlobalScope.
 * A browser window has `window` on `self`, so the window-kind never enters the branch —
 * the module is safe to import in the main thread.
 */
if (typeof self !== 'undefined' && typeof (self as { window?: unknown }).window === 'undefined') {
  let state: SimWorkerState | null = null

  const tick = (): void => {
    if (!state || state.machine.state() === 'Disposed' || state.speed === 0) return
    wakeSimWorker(state, performance.now())
  }

  self.onmessage = (event: MessageEvent<SimCommand>) => {
    const message = event?.data as SimCommand | undefined
    if (!message || typeof message !== 'object' || !message.type) return
    if (message.type === 'init') {
      state = createSimWorkerState(message.seed, performance.now(), message.speed ?? 1)
      return
    }
    if (!state) return
    handleSimMessage(state, message)
  }

  setInterval(tick, TICK_MS)
}
