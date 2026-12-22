/**
 * @file authorize.test.ts
 * @description CITY-CONTROL-R001.3: Arbora authorizes every action; the
 * city decides nothing. A recording transport sees each write twice, once
 * without `execute` and once with `execute: true` and the plan reference;
 * each listed refusal code has one text line; the demo refuses with zero
 * transport calls before the source; an unknown code shows `Refused:
 * <code>`.
 */
// spec: CITY-CONTROL-R001.3
import { describe, expect, it } from 'vitest'
import refusals from '../../../src/engine/control/refusals.json'
import { createController, refusalText } from '../../../src/engine/control/controller'
import type { ControlRequestKind, ControlTarget } from '../../../src/engine/control/actionMachine'
import { createArboraSource, createDemoSource, type ArboraTransport, type CitySource } from '../../../src/source'

/** The fourteen codes the control contract lists (CITY-CONTROL-R001.3). */
const CODES = [
  'SCOPE_REQUIRED',
  'HUMAN_UNDELEGATED',
  'CONFIRMATION_REQUIRED',
  'PLAN_EXPIRED',
  'PLAN_CONSUMED',
  'PLAN_MISMATCH',
  'SELF_APPROVAL',
  'ALREADY_DECIDED',
  'NOT_FOUND',
  'RATE_LIMITED',
  'UNAVAILABLE',
  'TRANSITION_REFUSED',
  'CONTROL_BUSY',
  'DEMO_NO_ACTIONS',
] as const

/** The operation one kind writes. */
const OPS: Readonly<Record<ControlRequestKind, string>> = {
  tool: 'fleet.call',
  approval: 'approvals.decide',
  proposal: 'evolution.proposals.decide',
  dispatch: 'agents.plan_run',
  edits: 'fleet.city.edit_layer.put',
}

/** One request per kind, each with the arguments its source write needs. */
const REQUESTS: ReadonlyArray<[ControlRequestKind, ControlTarget, Record<string, unknown>]> = [
  ['tool', { server: 'nextcloud-mcp', tool: 'list-issues' }, { limit: 5 }],
  ['approval', { id: 'ap-1' }, { decision: 'granted', planDigest: 'd-1', reason: 'looks right' }],
  ['proposal', { id: 'pr-1' }, { decision: 'approve', proposalDigest: 'd-2', reason: 'ready' }],
  ['edits', {}, { doc: { version: 1, moves: [], roads: [], styles: [] } }],
]

/** A recording transport: every write previews; every confirm completes. */
function recording(): { transport: ArboraTransport; calls: { op: string; params: Record<string, unknown> }[] } {
  const calls: { op: string; params: Record<string, unknown> }[] = []
  const transport: ArboraTransport = {
    invoke: async (op, params) => {
      // The read that every save is based on: no edit layer is stored.
      if (op === 'fleet.city.edit_layer.get') return null
      calls.push({ op, params: { ...params } })
      return params['execute'] === true
        ? { status: 'done', value: { ran: true } }
        : { status: 'preview', plan_ref: `plan-${calls.length}`, summary: 'the preview' }
    },
  }
  return { transport, calls }
}

describe('the authorization guard', () => {
  // spec: CITY-CONTROL-R001.3
  it('every_write_previews_and_confirms_through_the_source', async () => {
    // Every write reaches the transport twice: preview, then execute with
    // its plan. One request of each kind.
    const { transport, calls } = recording()
    const source = createArboraSource(transport, { signedInUser: true })
    const controller = createController(source)
    expect(controller.controlEnabled).toBe(true)
    // A run cannot be planned from the city yet: the request refuses in words and sends nothing.
    const run = await controller.request('dispatch', { goal: 'survey the shoreline' })
    expect(run.refusal).toBe('PLAN_RUN_UNAVAILABLE')
    expect(refusalText('PLAN_RUN_UNAVAILABLE')).toBe('Starting a run from the city is not available yet.')
    expect(calls).toEqual([])
    controller.reset()
    // A layout save needs the layout the page read.
    await source.layout()

    for (const [kind, target, args] of REQUESTS) {
      const before = calls.length
      const request = await controller.request(kind, target, args)
      expect(request.refusal).toBeUndefined()
      expect(request.planRef).toBeDefined()
      expect(controller.machine.state).toBe('AwaitingConfirm')

      // The preview: one call, without `execute`.
      const previews = calls.slice(before)
      expect(previews).toHaveLength(1)
      expect(previews[0].op).toBe(OPS[kind])
      expect(previews[0].params['execute']).toBeUndefined()

      // The confirm: the same operation again, with `execute: true` and the
      // plan reference; the machine reaches Done.
      const confirmed = await controller.confirm(request.id)
      expect(confirmed.refusal).toBeUndefined()
      expect(controller.machine.state).toBe('Done')
      const executes = calls.slice(before + 1)
      expect(executes).toHaveLength(1)
      expect(executes[0].op).toBe(OPS[kind])
      expect(executes[0].params['execute']).toBe(true)
      expect(executes[0].params['plan_ref']).toBe(request.planRef)
      controller.reset()
    }

    // Each listed code has one text line.
    for (const code of CODES) {
      const text = refusals[code]
      expect(typeof text).toBe('string')
      expect(text.length).toBeGreaterThan(0)
    }
    // An unknown code shows `Refused: <code>`.
    expect(refusalText('ZZ_UNKNOWN')).toBe('Refused: ZZ_UNKNOWN')
    // The demo refusal is what the panel says.
    expect(refusalText('DEMO_NO_ACTIONS')).toBe('Demo: actions are disabled')

    // The demo refuses before the source: zero source calls.
    const demo = createDemoSource(42)
    let sourceCalls = 0
    const counting: CitySource = {
      ...demo,
      callTool: (server, tool, args) => {
        sourceCalls += 1
        return demo.callTool(server, tool, args)
      },
      decideApproval: (id, decision) => {
        sourceCalls += 1
        return demo.decideApproval(id, decision)
      },
      decideProposal: (id, decision) => {
        sourceCalls += 1
        return demo.decideProposal(id, decision)
      },
      saveEdits: (doc) => {
        sourceCalls += 1
        return demo.saveEdits(doc)
      },
      planRun: (goal) => {
        sourceCalls += 1
        return demo.planRun(goal)
      },
      confirm: (planRef) => {
        sourceCalls += 1
        return demo.confirm(planRef)
      },
    }
    const demoController = createController(counting)
    for (const [kind, target, args] of REQUESTS) {
      const request = await demoController.request(kind, target, args)
      expect(request.refusal).toBe('DEMO_NO_ACTIONS')
      expect(demoController.machine.state).toBe('Idle')
    }
    expect(sourceCalls).toBe(0)

    // The control capability is the gate: with no signed-in user the write
    // is unavailable before the source and the machine never opens.
    const off = recording()
    const offController = createController(createArboraSource(off.transport, { signedInUser: false }))
    const offRequest = await offController.request('tool', { server: 'nextcloud-mcp', tool: 'list-issues' })
    expect(offRequest.refusal).toBe('UNAVAILABLE')
    expect(off.calls).toHaveLength(0)
    expect(offController.machine.state).toBe('Idle')
  })
})
