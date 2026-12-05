// spec: CITY-CONTROL-R001.1
/**
 * @file controller.ts
 * @description CITY-CONTROL-R001.1: one controller over the source. The
 * control panels call `control.request(kind, target, args)`; the controller
 * opens the one `ControlActionMachine`, calls the source write with no
 * `execute` (CITY-SOURCE-R010.3), carries the preview into `AwaitingConfirm`
 * or the refusal into `Refused`, and `control.confirm(id)` calls
 * `source.confirm(planRef)` to run the confirmed write once. Nothing else
 * writes: the tool board, the approval placards and the proposal board all
 * enter here, and the dependency direction holds — panels depend on the
 * controller, the controller depends on `CitySource`. CITY-CONTROL-R001.3:
 * the guard refuses before the machine and before the source — demo refuses
 * `DEMO_NO_ACTIONS` and a source without the control capability refuses
 * `UNAVAILABLE`; `refusalText` shows a code's line or `Refused: <code>`.
 * Caller chain: a control panel -> `control.request(kind, target, args)` ->
 * guard -> `transition` -> `source.*`.
 */
import type { ApprovalDecision, CitySource, EditLayerPut, ProposalDecision, WriteOutcome } from '../../source/citySource'
import { SourceError } from '../../source/errors'
import type { CityHandle } from '../core/runtime'
import { ControlActionMachine, type ControlRequest, type ControlRequestKind, type ControlTarget } from './actionMachine'
// spec: CITY-CONTROL-R001.3
import refusals from './refusals.json' with { type: 'json' }

/** What the controller is built with beyond the source. */
export interface ControllerOptions {
  /** The host handle; the panels of CITY-CONTROL-R001.4, R002 and R003 reach the city through it. */
  handle?: CityHandle | null
  /** The host declares a signed-in user (CITY-SOURCE-R010.1). The runtime passes `source.capabilities.control` (CITY-SOURCE-R010.5); it defaults to the source's capability. */
  control?: boolean
}

/** The one controller the control panels build over a source. */
export interface CityController {
  /** The one action machine; the panels watch its states. */
  readonly machine: ControlActionMachine
  /** True when the host declares a signed-in user and the control capability is on. */
  readonly controlEnabled: boolean
  /**
   * Open one control write: the source preview arrives without `execute`.
   * Resolves with the held request once the machine holds the preview or the
   * refusal; a second request while one is open refuses `CONTROL_BUSY`.
   */
  request(kind: ControlRequestKind, target: ControlTarget, args?: Record<string, unknown>): Promise<ControlRequest>
  /** Confirm the held request by id: `source.confirm(planRef)` runs it once. */
  confirm(id: string): Promise<ControlRequest>
  /** Cancel the held request; no source call runs. */
  cancel(): void
  /** Return the machine to `Idle`. */
  reset(): void
}

/** The refusal code of one failure: a `SourceError` carries its code, anything else is unavailable. */
function refusalCode(err: unknown): string {
  return err instanceof SourceError ? err.code : 'UNAVAILABLE'
}

/**
 * The text one refusal code shows: its line from `refusals.json` (CITY-
 * CONTROL-R001.3). An unknown code shows `Refused: <code>` -- never
 * translated or invented.
 */
export function refusalText(code: string): string {
  return Object.hasOwn(refusals, code) ? refusals[code as keyof typeof refusals] : `Refused: ${code}`
}

/**
 * Build the one controller over a source (CITY-CONTROL-R001.1). Each kind
 * calls its source write: `tool` -> `callTool`, `approval` ->
 * `decideApproval`, `proposal` -> `decideProposal`, `dispatch` -> `planRun`
 * and `edits` -> `saveEdits`, each without `execute`.
 */
export function createController(source: CitySource, options: ControllerOptions = {}): CityController {
  const machine = new ControlActionMachine()
  const controlEnabled = options.control ?? source.capabilities.control
  let sequence = 0

  const nextId = (): string => `req-${++sequence}`

  // spec: CITY-CONTROL-R001.3 -- the city decides nothing: the guard runs
  // before the machine and before the source. Demo refuses `DEMO_NO_ACTIONS`
  // with no source call; with the host's control capability off the write is
  // unavailable. Only an authorized source opens the machine.
  const guardRefusal = (): string | null => {
    if (source.kind === 'demo') return 'DEMO_NO_ACTIONS'
    if (!controlEnabled) return 'UNAVAILABLE'
    return null
  }

  const callSource = async (kind: ControlRequestKind, target: ControlTarget, args: Record<string, unknown>): Promise<WriteOutcome> => {
    switch (kind) {
      case 'tool':
        return source.callTool(String(target['server']), String(target['tool']), args)
      case 'approval':
        return source.decideApproval(String(target['id']), {
          decision: args['decision'] as ApprovalDecision['decision'],
          planDigest: String(args['planDigest']),
          reason: String(args['reason']),
        })
      case 'proposal':
        return source.decideProposal(String(target['id']), {
          decision: args['decision'] as ProposalDecision['decision'],
          proposalDigest: String(args['proposalDigest']),
          reason: String(args['reason']),
        })
      case 'dispatch':
        return source.planRun(String(target['goal'] ?? ''))
      case 'edits':
        return source.saveEdits(args['doc'] as EditLayerPut)
    }
  }

  return {
    machine,
    controlEnabled,
    async request(kind, target, args = {}): Promise<ControlRequest> {
      // spec: CITY-CONTROL-R001.3 -- the guard refuses before the machine
      // opens: demo and capability-off sources never reach the source.
      const guard = guardRefusal()
      if (guard !== null) {
        return { id: nextId(), kind, target: { ...target }, refusal: guard }
      }
      const request: ControlRequest = { id: nextId(), kind, target }
      // Outside Idle the machine refuses CONTROL_BUSY before any source call.
      machine.request(request)
      try {
        const outcome = await callSource(kind, target, args)
        if (outcome.status === 'preview') {
          machine.transition({ type: 'PreviewReady', planRef: outcome.planRef, summary: outcome.summary, expiresAt: outcome.expiresAt })
        } else {
          // The control contract admits no write that ran without a preview:
          // a done outcome refuses the preview step with the source's own
          // code (CITY-SOURCE-R010.3: no control write completes in one call).
          machine.transition({ type: 'PreviewRefused', refusal: 'PLAN_MISSING' })
        }
      } catch (err) {
        machine.transition({ type: 'PreviewRefused', refusal: refusalCode(err) })
      }
      return machine.current as ControlRequest
    },
    async confirm(id): Promise<ControlRequest> {
      const held = machine.current
      if (held === null || held.id !== id) throw new Error(`no control request ${id} is awaiting confirm`)
      const planRef = held.planRef
      if (planRef === undefined) throw new Error(`control request ${id} holds no plan`)
      machine.transition({ type: 'Confirm' })
      try {
        await source.confirm(planRef)
        machine.transition({ type: 'ExecOk' })
      } catch (err) {
        machine.transition({ type: 'ExecRefused', refusal: refusalCode(err) })
      }
      return machine.current as ControlRequest
    },
    cancel(): void {
      machine.transition({ type: 'Cancel' })
    },
    reset(): void {
      machine.transition({ type: 'Reset' })
    },
  }
}
