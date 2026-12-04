/**
 * @file workerMachine.ts
 * @description The explicit lifecycle machine of the simulation worker
 * (CITY-RUNTIME-R001.1): `Running -> Disposed`. No worker carries an implicit
 * disposed flag — every change goes through the transition table or raises
 * IllegalWorkerTransition. Running is the initial state; a wake on a disposed
 * worker is a no-op at the call site (the machine's Disposed state is
 * terminal and every event in it raises).
 */
// spec: CITY-RUNTIME-R001.1

export const WORKER_STATES = ['Running', 'Disposed'] as const
export type WorkerState = (typeof WORKER_STATES)[number]

export const WORKER_EVENTS = ['Dispose'] as const
export type WorkerEvent = (typeof WORKER_EVENTS)[number]

/** A state and event pair the table does not hold. */
export class IllegalWorkerTransition extends Error {
  readonly state: WorkerState
  readonly event: WorkerEvent

  constructor(state: WorkerState, event: WorkerEvent) {
    super(`IllegalWorkerTransition: ${event} in ${state}`)
    this.name = 'IllegalWorkerTransition'
    this.state = state
    this.event = event
  }
}

const EDGES: Readonly<Partial<Record<WorkerState, Partial<Record<WorkerEvent, WorkerState>>>>> = {
  Running: { Dispose: 'Disposed' },
  Disposed: {},
}

/** The one function that applies the transition table. */
export function transitionWorker(state: WorkerState, event: WorkerEvent): WorkerState {
  const next = EDGES[state]?.[event]
  if (!next) throw new IllegalWorkerTransition(state, event)
  return next
}

export const WorkerMachine = {
  states: WORKER_STATES,
  events: WORKER_EVENTS,
  transition: transitionWorker,
} as const

export interface WorkerMachineHandle {
  /** The current state. */
  state(): WorkerState
  /** The Dispose event: Running -> Disposed. */
  dispose(): WorkerState
}

/** Create the explicit lifecycle machine of one worker. */
export function createWorkerMachine(): WorkerMachineHandle {
  let state: WorkerState = 'Running'
  return {
    state: () => state,
    dispose: () => {
      state = transitionWorker(state, 'Dispose')
      return state
    },
  }
}
