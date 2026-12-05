// spec: CITY-CONTROL-R003.1
/**
 * @file mission.ts
 * @description A mission follows a run or a work item as an explicit machine.
 * `MissionMachine` has the states `Idle`, `Tracking`, `RidingAlong`,
 * `Finished` and `Lost`, and the events `Follow`, `Board`, `Alight`,
 * `RunFinished`, `RunLost` and `Stop`. `Follow { runId }` builds the route:
 * one stop per node of the execution graph, in order, at the building of the
 * step's connector, or at the planning office for a step with no connector.
 * `Follow { workItemId }` follows the item's `run_ref` when present; otherwise
 * the route is one stop at the item's construction plot. A stop is reached
 * only when its `runs.events` step event arrives. 120 s with no event of the
 * run sends `RunLost`. The mission HUD lists the stops with `done`, `current`
 * and `next` as a glyph and a word. Caller chain: the inspector `Follow`
 * button or `dispatch` -> `src/engine/core/actions.ts` ->
 * `MissionMachine.transition` -> `source.run` (the wiring rows connect the
 * source; this machine holds the states, the route and the stops).
 */

export type MissionState = 'Idle' | 'Tracking' | 'RidingAlong' | 'Finished' | 'Lost'
export type MissionEvent =
  | { type: 'Follow'; runId?: string; workItemId?: string }
  | { type: 'Board' }
  | { type: 'Alight' }
  | { type: 'RunFinished' }
  | { type: 'RunLost' }
  | { type: 'Stop' }

/** Raised for a state and event pair outside the listed edges. */
export class IllegalMissionTransition extends Error {
  readonly state: MissionState
  readonly event: MissionEvent['type']
  constructor(state: MissionState, event: MissionEvent['type']) {
    super(`IllegalMissionTransition: ${event} in ${state}`)
    this.name = 'IllegalMissionTransition'
    this.state = state
    this.event = event
  }
}

/** Raised when `Follow` names neither a run nor a work item. */
export class MissionFollowError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MissionFollowError'
  }
}

/** One stop of the mission route. */
export interface MissionStop {
  /** The graph node or the work item this stop follows. */
  ref: string
  /** The building the stop sits at. */
  building: string
  /** Whether the stop's `runs.events` step event arrived. */
  done: boolean
}

/** The route inputs the runtime feeds the machine from the source. */
export interface MissionRouteInputs {
  /** The execution graph of one run: its steps in order, each with the connector it names, or none. */
  runGraph(runId: string): readonly { node: string; connector: string | null }[]
  /** One work item: the run it follows, or its construction plot. */
  workItem(workItemId: string): { runRef: string | null; plot: string | null }
  /** The building a connector sits in, or null when it names none. */
  buildingOf(connector: string): string | null
}

/** A step with no connector sits at the planning office. */
export const PLANNING_OFFICE = 'planning-office'
/** 120 s with no event of the run sends RunLost. */
export const SILENCE_LIMIT_S = 120

/** The HUD glyphs of the stop words. */
export const GLYPH_DONE = '✓'
export const GLYPH_CURRENT = '▶'
export const GLYPH_NEXT = '○'

/** One line of the mission HUD. */
export interface MissionStopView {
  glyph: string
  word: 'done' | 'current' | 'next'
  stop: MissionStop
}

/** The one transition table. */
const EDGES: Readonly<Record<string, MissionState>> = Object.freeze({
  'Idle:Follow': 'Tracking',
  'Tracking:Board': 'RidingAlong',
  'RidingAlong:Alight': 'Tracking',
  'Tracking:RunFinished': 'Finished',
  'RidingAlong:RunFinished': 'Finished',
  'Tracking:RunLost': 'Lost',
  'RidingAlong:RunLost': 'Lost',
  'Tracking:Stop': 'Idle',
  'RidingAlong:Stop': 'Idle',
  'Finished:Stop': 'Idle',
  'Lost:Stop': 'Idle',
})

/** The mission machine. */
export class MissionMachine {
  private state: MissionState = 'Idle'
  private readonly inputs: MissionRouteInputs
  private stops: MissionStop[] = []
  /** The simulation seconds of the run's last event; null before the first. */
  private lastEventAtS: number | null = null

  constructor(inputs: MissionRouteInputs) {
    this.inputs = inputs
  }

  /** The current mission state. */
  get missionState(): MissionState {
    return this.state
  }

  /** The route's stops, in order. */
  get missionStops(): readonly MissionStop[] {
    return this.stops
  }

  /**
   * Walk one event through the table. Every other pair raises
   * `IllegalMissionTransition` and leaves the state unchanged. `Follow` builds
   * the route; `Stop` clears it.
   */
  transition(event: MissionEvent): MissionState {
    const next = EDGES[`${this.state}:${event.type}`]
    if (next === undefined) throw new IllegalMissionTransition(this.state, event.type)
    if (event.type === 'Follow') {
      this.stops = this.buildRoute(event)
      this.lastEventAtS = null
    }
    if (event.type === 'Stop') {
      this.stops = []
      this.lastEventAtS = null
    }
    this.state = next
    return next
  }

  /**
   * One `runs.events` step event of the run arrived. The stop is reached only
   * now: it turns `done` and the silence clock resets.
   */
  stepEvent(node: string, simTimeS: number): void {
    const stop = this.stops.find((s) => s.ref === node && !s.done)
    if (stop) stop.done = true
    this.lastEventAtS = simTimeS
  }

  /**
   * 120 s with no event of the run sends `RunLost`. Returns the new state, or
   * null while the mission tracks and the silence is under the limit.
   */
  checkSilence(simTimeS: number): MissionState | null {
    if (this.state !== 'Tracking' && this.state !== 'RidingAlong') return null
    const since = this.lastEventAtS === null ? simTimeS : simTimeS - this.lastEventAtS
    if (since < SILENCE_LIMIT_S) return null
    return this.transition({ type: 'RunLost' })
  }

  /** The mission HUD: the stops with `done`, `current` and `next`. */
  hudList(): MissionStopView[] {
    const current = this.stops.findIndex((s) => !s.done)
    return this.stops.map((stop, index) => {
      const word: MissionStopView['word'] = stop.done ? 'done' : index === current ? 'current' : 'next'
      const glyph = word === 'done' ? GLYPH_DONE : word === 'current' ? GLYPH_CURRENT : GLYPH_NEXT
      return { glyph, word, stop }
    })
  }

  /** Build the route of a `Follow` event. */
  private buildRoute(event: Extract<MissionEvent, { type: 'Follow' }>): MissionStop[] {
    if (event.runId !== undefined) {
      return this.inputs
        .runGraph(event.runId)
        .map((step) => ({
          ref: step.node,
          building: step.connector === null ? PLANNING_OFFICE : (this.inputs.buildingOf(step.connector) ?? PLANNING_OFFICE),
          done: false,
        }))
    }
    if (event.workItemId !== undefined) {
      const item = this.inputs.workItem(event.workItemId)
      if (item.runRef !== null) {
        // The mission follows the item's run.
        return this.inputs
          .runGraph(item.runRef)
          .map((step) => ({
            ref: step.node,
            building: step.connector === null ? PLANNING_OFFICE : (this.inputs.buildingOf(step.connector) ?? PLANNING_OFFICE),
            done: false,
          }))
      }
      // Otherwise the route is one stop at the item's construction plot.
      return [{ ref: event.workItemId, building: item.plot ?? PLANNING_OFFICE, done: false }]
    }
    throw new MissionFollowError('Follow names neither a runId nor a workItemId')
  }
}
