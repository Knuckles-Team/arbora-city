// spec: CITY-CONTROL-R001.1
/**
 * @file actionMachine.ts
 * @description CITY-CONTROL-R001.1: one control action machine. Every city
 * write previews, confirms and runs through Arbora on this one machine: the
 * states `Idle`, `Previewing`, `AwaitingConfirm`, `Executing`, `Done`,
 * `Refused`, `Expired` and `Cancelled`, and the events `Request`,
 * `PreviewReady`, `PreviewRefused`, `Confirm`, `Cancel`, `ExecOk`,
 * `ExecRefused`, `PlanExpired` and `Reset`. One `transition` applies the
 * table; any other pair raises `IllegalControlTransition`. Each request holds
 * `{ id, kind, target, summary?, planRef?, expiresAt?, refusal? }`, and at
 * most one request is outside `Idle` at a time: a second `Request` refuses
 * `CONTROL_BUSY`. Caller chain: a control panel -> `control.request(kind,
 * target, args)` in `src/engine/control/controller.ts` -> `transition` ->
 * `source.*`.
 */

/** The eight states of the machine. */
export const CONTROL_STATES = ['Idle', 'Previewing', 'AwaitingConfirm', 'Executing', 'Done', 'Refused', 'Expired', 'Cancelled'] as const
export type ControlState = (typeof CONTROL_STATES)[number]

/** The nine events of the machine. */
export const CONTROL_EVENTS = ['Request', 'PreviewReady', 'PreviewRefused', 'Confirm', 'Cancel', 'ExecOk', 'ExecRefused', 'PlanExpired', 'Reset'] as const
export type ControlEventType = (typeof CONTROL_EVENTS)[number]

/** The five kinds of control request: tools, approvals, proposals, dispatch and edits. */
export const CONTROL_REQUEST_KINDS = ['tool', 'approval', 'proposal', 'dispatch', 'edits'] as const
export type ControlRequestKind = (typeof CONTROL_REQUEST_KINDS)[number]

/** What a request acts on: the connector and tool pair, the item id, the goal or the document. */
export type ControlTarget = Record<string, unknown>

/** One control request: the id, kind and target arrive with it; the preview fills the plan; a refusal records its code. */
export interface ControlRequest {
  id: string
  kind: ControlRequestKind
  target: ControlTarget
  summary?: string
  planRef?: string
  /** Expiry of the plan, in milliseconds since the epoch; undefined when the preview carries none. */
  expiresAt?: number
  /** The refusal code of the refused step. */
  refusal?: string
}

/** The events of the machine; `Request` carries the request it opens. */
export type ControlEvent =
  | { type: 'Request'; request: ControlRequest }
  | { type: 'PreviewReady'; planRef: string; summary: string; expiresAt?: number }
  | { type: 'PreviewRefused'; refusal: string }
  | { type: 'Confirm' }
  | { type: 'Cancel' }
  | { type: 'ExecOk' }
  | { type: 'ExecRefused'; refusal: string }
  | { type: 'PlanExpired' }
  | { type: 'Reset' }

/** A state and event pair the table does not hold. */
export class IllegalControlTransition extends Error {
  readonly state: ControlState
  readonly event: ControlEventType

  constructor(state: ControlState, event: ControlEventType) {
    super(`IllegalControlTransition: ${event} in ${state}`)
    this.name = 'IllegalControlTransition'
    this.state = state
    this.event = event
  }
}

/** A second request while one is open outside `Idle`. */
export class ControlBusy extends Error {
  readonly code = 'CONTROL_BUSY'
  readonly state: ControlState

  constructor(state: ControlState) {
    super(`ControlBusy: a request is already open in ${state}`)
    this.name = 'ControlBusy'
    this.state = state
  }
}

const EDGES: Readonly<Partial<Record<ControlState, Partial<Record<ControlEventType, ControlState>>>>> = {
  Idle: { Request: 'Previewing' },
  Previewing: { PreviewReady: 'AwaitingConfirm', PreviewRefused: 'Refused' },
  AwaitingConfirm: { Confirm: 'Executing', Cancel: 'Cancelled', PlanExpired: 'Expired' },
  Executing: { ExecOk: 'Done', ExecRefused: 'Refused', PlanExpired: 'Expired' },
  Done: { Reset: 'Idle' },
  Refused: { Reset: 'Idle' },
  Expired: { Reset: 'Idle' },
  Cancelled: { Reset: 'Idle' },
}

/**
 * The one control action machine. At most one request is outside `Idle` at a
 * time: `request` refuses `CONTROL_BUSY` while another is open. The table is
 * the single source of state: `transition` applies it and any other pair
 * raises `IllegalControlTransition`.
 */
export class ControlActionMachine {
  private currentState: ControlState = 'Idle'
  private heldRequest: ControlRequest | null = null

  /** The state the machine is in. */
  get state(): ControlState {
    return this.currentState
  }

  /** The request the machine holds, or null while `Idle`. */
  get current(): ControlRequest | null {
    return this.heldRequest === null ? null : { ...this.heldRequest }
  }

  /** Open one request: outside `Idle` the second request refuses `CONTROL_BUSY`. */
  request(request: ControlRequest): ControlState {
    if (this.currentState !== 'Idle') throw new ControlBusy(this.currentState)
    return this.transition({ type: 'Request', request: { ...request, target: { ...request.target } } })
  }

  /** The one function that applies the transition table. */
  transition(event: ControlEvent): ControlState {
    const next = EDGES[this.currentState]?.[event.type]
    if (next === undefined) throw new IllegalControlTransition(this.currentState, event.type)
    if (event.type === 'Request') {
      this.heldRequest = { ...event.request, target: { ...event.request.target } }
    } else if (event.type === 'PreviewReady' && this.heldRequest !== null) {
      this.heldRequest.planRef = event.planRef
      this.heldRequest.summary = event.summary
      this.heldRequest.expiresAt = event.expiresAt
    } else if ((event.type === 'PreviewRefused' || event.type === 'ExecRefused') && this.heldRequest !== null) {
      this.heldRequest.refusal = event.refusal
    } else if (event.type === 'Reset') {
      this.heldRequest = null
    }
    this.currentState = next
    return next
  }
}
