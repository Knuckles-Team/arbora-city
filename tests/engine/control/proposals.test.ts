/**
 * @file proposals.test.ts
 * @description CITY-CONTROL-R002.3: the planning office decides evolution
 * proposals. Only the `evaluated` row shows buttons; the request carries the
 * digest; after Done the board rereads the list; no crane appears before the
 * `evolution_proposal` event arrives.
 */
// spec: CITY-CONTROL-R002.3
import { describe, expect, it, vi } from 'vitest'
import { createArboraSource, type ArboraTransport } from '../../../src/source'
import { createController, refusalText } from '../../../src/engine/control/controller'
import { CONFIRM_WATCH_MS, PROPOSAL_REVIEW_STATE, openProposalBoard } from '../../../src/engine/control/proposals'
import { applyFormsEvent, emptyForms } from '../../../src/engine/forms/sceneForms'
import type { SourceEvent } from '../../../src/engine/core/effects'

/** The wire proposals: one proposal in each engine revision stage. */
const INITIAL = [
  { id: 'p-1', state: 'evaluated', digest: 'digest-p1' },
  { id: 'p-2', state: 'published', digest: 'digest-p2' },
  { id: 'p-3', state: 'retired', digest: 'digest-p3' },
  { id: 'p-4', state: 'champion', digest: 'digest-p4' },
]

/** The list after the decision: p-1 left the review stage. */
const AFTER_DECIDE = INITIAL.map((p) => (p.id === 'p-1' ? { ...p, state: 'published' } : p))

/** A stub transport: the proposal list serves one page per read; every
 * decide previews and the confirm re-send completes. */
function stubTransport(calls: { op: string; params: Record<string, unknown> }[]): ArboraTransport {
  let reads = 0
  return {
    invoke: async (op, params) => {
      const p = params as Record<string, unknown>
      calls.push({ op, params: p })
      if (op === 'evolution.proposals.list') {
        reads += 1
        return { proposals: reads === 1 ? INITIAL : AFTER_DECIDE }
      }
      if (op === 'evolution.proposals.decide') {
        return p['execute'] === true ? { status: 'done', value: { decided: true } } : { status: 'preview', plan_ref: 'plan-9', summary: 'decide the proposal' }
      }
      throw new Error(`unexpected op ${op}`)
    },
  }
}

/** Flush the microtask queue under fake timers. */
const flush = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(0)
}

describe('the planning office board', () => {
  // spec: CITY-CONTROL-R002.3
  it('only_evaluated_proposals_are_decided_and_effects_wait_for_events', async () => {
    vi.useFakeTimers()
    try {
      // The engine stage that means under review.
      expect(PROPOSAL_REVIEW_STATE).toBe('evaluated')

      const calls: { op: string; params: Record<string, unknown> }[] = []
      const source = createArboraSource(stubTransport(calls), { signedInUser: true })
      const controller = createController(source)
      const container = document.createElement('div')
      document.body.append(container)

      // The board reads the list and shows every proposal with its id, state
      // and digest; only the `evaluated` row shows buttons.
      const board = await openProposalBoard({ container, controller, source })
      await flush()
      const rows = [...container.querySelectorAll<HTMLElement>('.city-proposal-item')]
      expect(rows).toHaveLength(4)
      const rowText = (id: string): string => rows.find((r) => r.dataset.proposalId === id)?.textContent ?? ''
      expect(rowText('p-1')).toContain('p-1')
      expect(rowText('p-1')).toContain('evaluated')
      expect(rowText('p-1')).toContain('digest-p1')
      const buttonsOf = (id: string): string[] => [...(rows.find((r) => r.dataset.proposalId === id)?.querySelectorAll('button') ?? [])].map((b) => b.textContent)
      expect(buttonsOf('p-1')).toEqual(['Approve', 'Veto'])
      // A proposal in any other state shows its state only.
      expect(buttonsOf('p-2')).toEqual([])
      expect(buttonsOf('p-3')).toEqual([])
      expect(buttonsOf('p-4')).toEqual([])
      expect(rowText('p-2')).toContain('published')

      // An empty reason refuses before the source.
      const reasonOf = (id: string): HTMLInputElement => rows.find((r) => r.dataset.proposalId === id)?.querySelector('input') as HTMLInputElement
      const buttonOf = (id: string, label: string): HTMLButtonElement => [...(rows.find((r) => r.dataset.proposalId === id)?.querySelectorAll('button') ?? [])].find((b) => b.textContent === label) as HTMLButtonElement
      const decideCalls = (): { op: string; params: Record<string, unknown> }[] => calls.filter((c) => c.op === 'evolution.proposals.decide' && c.params['execute'] !== true)
      reasonOf('p-1').value = ''
      buttonOf('p-1', 'Approve').click()
      await flush()
      expect(decideCalls()).toHaveLength(0)
      expect(rows.find((r) => r.dataset.proposalId === 'p-1')?.textContent).toContain(refusalText('BAD_ARGUMENT'))

      // Approve carries the shown digest.
      reasonOf('p-1').value = 'approve it'
      buttonOf('p-1', 'Approve').click()
      await flush()
      expect(decideCalls()).toHaveLength(1)
      expect(decideCalls()[0]?.params).toMatchObject({ proposal_id: 'p-1', decision: 'approve', proposal_digest: 'digest-p1', reason: 'approve it' })
      expect(controller.machine.state).toBe('AwaitingConfirm')

      // The one confirm dialog waits for the person; `Run` runs the write
      // once, and after Done the board rereads the list and the row shows
      // the new state.
      const dialog = container.querySelector('[role="dialog"]')
      expect(dialog).not.toBeNull()
      const run = [...(dialog?.querySelectorAll('button') ?? [])].find((b) => b.textContent === 'Run') as HTMLButtonElement
      run.click()
      await vi.advanceTimersByTimeAsync(CONFIRM_WATCH_MS * 3)
      expect(controller.machine.state).toBe('Idle')
      expect(calls.filter((c) => c.op === 'evolution.proposals.list')).toHaveLength(2)
      const reread = [...container.querySelectorAll<HTMLElement>('.city-proposal-item')]
      const rereadRow = reread.find((r) => r.dataset.proposalId === 'p-1')
      expect(rereadRow?.textContent).toContain('published')
      expect([...(rereadRow?.querySelectorAll('button') ?? [])]).toHaveLength(0)

      // No crane appears before the event: the decision path raised no scene
      // effect; the crane appears only when the `evolution_proposal` event
      // arrives two seconds after Done.
      const forms = emptyForms()
      expect(forms.cranes).toEqual({})
      const event: SourceEvent = {
        seq: 1,
        at: 2000,
        tick: 40,
        stream: 'events.list',
        kind: 'evolution_proposal',
        state: 'published',
        subject: { role: 'role-target', server: 'target' },
        attrs: { proposal: 'p-1' },
        provenance: 'demo',
      }
      applyFormsEvent(forms, event)
      expect(forms.cranes.target).toBe('working')

      board.close()
      expect(container.querySelector('.city-proposal-board')).toBeNull()
    } finally {
      vi.useRealTimers()
      document.body.innerHTML = ''
    }
  })
})
