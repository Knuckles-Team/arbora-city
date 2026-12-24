/**
 * @file approvals.test.ts
 * @description CITY-CONTROL-R002.2: approvals wait at a building's door and
 * are decided in place. A `fleet.call` item stands at its server's building
 * and another at the city hall; the loop reads pending approvals every 15 s;
 * the door placard shows the count, a clock glyph and the word Approvals;
 * the decide request carries the shown digest; an own item has no Approve
 * button; an empty reason refuses before the source.
 */
// spec: CITY-CONTROL-R002.2
import { describe, expect, it, vi } from 'vitest'
import { createArboraSource, createDemoSource, type ArboraTransport } from '../../../src/source'
import { createController } from '../../../src/engine/control/controller'
import { refusalText } from '../../../src/engine/control/controller'
import {
  APPROVALS_GLYPH,
  APPROVALS_POLL_MS,
  REASON_MAX_CHARS,
  approvalItemsOf,
  approvalStand,
  approvalsTransition,
  openApprovalsPanel,
  startApprovalsLoop,
  type ApprovalsRead,
  type ApprovalsReadEvent,
  type StandBuilding,
} from '../../../src/engine/control/approvals'

/** The base time of the fixture, so the expiry is a fixed number. */
const BASE = 1_700_000_000_000

/** The wire items of the `approvals.list` fixture (T-009): one `fleet.call`
 * item, one other item and one item proposed by the caller. */
function approvalsFixture(): { id: string; op: string; planDigest: string; proposer: string; gateClass: string; state: string; expiresAt: number | null; preview: string; params?: { server?: string } }[] {
  return [
    { id: 'ap-1', op: 'fleet.call', planDigest: 'digest-1', proposer: 'agent-a', gateClass: 'tool-call', state: 'pending', expiresAt: BASE + 60_000, preview: 'call nextcloud list-issues', params: { server: 'nextcloud-mcp' } },
    { id: 'ap-2', op: 'fleet.city.edit_layer.put', planDigest: 'digest-2', proposer: 'agent-b', gateClass: 'layout-edit', state: 'pending', expiresAt: null, preview: 'widen the road' },
    { id: 'ap-3', op: 'fleet.call', planDigest: 'digest-3', proposer: 'caller-1', gateClass: 'tool-call', state: 'pending', expiresAt: null, preview: 'call tuig sync', params: { server: 'tuig-mcp' } },
  ]
}

/** The buildings the items can stand at: two connectors and the city hall. */
const BUILDINGS: StandBuilding[] = [
  { id: 'nextcloud-mcp', category: 'connector' },
  { id: 'tuig-mcp', category: 'connector' },
  { id: 'city-hall', category: 'core' },
]

const CALLER_ID = 'caller-1'

/** A stub transport: `approvals.list` serves the fixture; every decide previews, and the confirm re-send completes. */
function stubTransport(calls: { op: string; params: Record<string, unknown> }[]): ArboraTransport {
  return {
    invoke: async (op, params) => {
      const p = params as Record<string, unknown>
      calls.push({ op, params: p })
      if (op === 'approvals.list') return { approvals: approvalsFixture() }
      if (op === 'approvals.decide') {
        return p['execute'] === true ? { status: 'done', value: { decided: true } } : { status: 'preview', plan_ref: 'plan-1', summary: 'decide the approval' }
      }
      throw new Error(`unexpected op ${op}`)
    },
  }
}

/** Flush the microtask queue under fake timers. */
const flush = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(0)
}

describe('the approvals door', () => {
  // spec: CITY-CONTROL-R002.2
  it('items_stand_at_their_building_and_decide_with_the_digest', async () => {
    vi.useFakeTimers()
    try {
      vi.setSystemTime(BASE)

      // The numbers the row states.
      expect(APPROVALS_POLL_MS).toBe(15_000)
      expect(REASON_MAX_CHARS).toBe(500)

      const calls: { op: string; params: Record<string, unknown> }[] = []
      const source = createArboraSource(stubTransport(calls), { signedInUser: true })
      const controller = createController(source)

      // The loop reads `approvals()` with state pending every 15 s while Live.
      const loop = startApprovalsLoop(source)
      await flush()
      expect(calls.filter((c) => c.op === 'approvals.list')).toHaveLength(1)
      expect(calls[0]?.params).toEqual({ state: 'pending' })
      await vi.advanceTimersByTimeAsync(APPROVALS_POLL_MS)
      await vi.advanceTimersByTimeAsync(APPROVALS_POLL_MS)
      expect(calls.filter((c) => c.op === 'approvals.list')).toHaveLength(3)
      loop.stop()
      await vi.advanceTimersByTimeAsync(APPROVALS_POLL_MS * 3)
      expect(calls.filter((c) => c.op === 'approvals.list')).toHaveLength(3)

      // A demo source is not Live: the loop never reads.
      const demoSource = createDemoSource(7)
      const demoRead = vi.spyOn(demoSource, 'approvals')
      const demoLoop = startApprovalsLoop(demoSource)
      await vi.advanceTimersByTimeAsync(APPROVALS_POLL_MS * 3)
      demoLoop.stop()
      expect(demoRead).not.toHaveBeenCalled()

      // An item stands at its building: the `fleet.call` item stands at its
      // server's building, another stands at the city hall, and a fleet.call
      // whose connector is gone also stands at the city hall.
      const items = await source.approvals({ state: 'pending' })
      const fleetCall = items.find((i) => i.id === 'ap-1')
      const other = items.find((i) => i.id === 'ap-2')
      const gone = { ...items[0], server: 'nowhere-mcp' }
      if (fleetCall === undefined || other === undefined) throw new Error('the fixture items are missing')
      expect(approvalStand(fleetCall, BUILDINGS, 'city-hall')).toBe('nextcloud-mcp')
      expect(approvalStand(other, BUILDINGS, 'city-hall')).toBe('city-hall')
      expect(approvalStand(gone, BUILDINGS, 'city-hall')).toBe('city-hall')

      // The door panel: the placard, the list, and the decision buttons.
      const container = document.createElement('div')
      document.body.append(container)
      const panel = openApprovalsPanel({ container, controller, read: { name: 'Current', items }, callerId: CALLER_ID, cityHallId: 'city-hall', buildings: BUILDINGS })
      const placard = panel.element.querySelector('.city-approvals-placard')
      expect(placard).not.toBeNull()
      expect(placard?.textContent).toContain('3')
      expect(placard?.textContent).toContain(APPROVALS_GLYPH)
      expect(placard?.textContent).toContain('Approvals')

      // Each item lists the operation, the proposer, the gate class, the
      // expiry and the preview.
      const rows = [...panel.element.querySelectorAll<HTMLElement>('.city-approval-item')]
      expect(rows).toHaveLength(3)
      const rowText = (id: string): string => rows.find((r) => r.dataset.itemId === id)?.textContent ?? ''
      expect(rowText('ap-1')).toContain('fleet.call')
      expect(rowText('ap-1')).toContain('agent-a')
      expect(rowText('ap-1')).toContain('tool-call')
      expect(rowText('ap-1')).toContain('call nextcloud list-issues')
      expect(rowText('ap-1')).toContain(new Date(BASE + 60_000).toISOString())
      expect(rowText('ap-2')).toContain('no expiry')

      // An item the caller proposed shows no Approve button; the others do.
      const buttonsOf = (id: string): string[] => [...(rows.find((r) => r.dataset.itemId === id)?.querySelectorAll('button') ?? [])].map((b) => b.textContent)
      expect(buttonsOf('ap-3')).not.toContain('Approve')
      expect(buttonsOf('ap-1')).toContain('Approve')
      expect(buttonsOf('ap-1')).toContain('Veto')

      // An empty reason refuses before the source: no decide call, the
      // refusal text shows. The confirm re-send carries `execute` and is not
      // a decision.
      const decideCalls = (): { op: string; params: Record<string, unknown> }[] => calls.filter((c) => c.op === 'approvals.decide' && c.params['execute'] !== true)
      const reasonOf = (id: string): HTMLInputElement => rows.find((r) => r.dataset.itemId === id)?.querySelector('input') as HTMLInputElement
      const buttonOf = (id: string, label: string): HTMLButtonElement => [...(rows.find((r) => r.dataset.itemId === id)?.querySelectorAll('button') ?? [])].find((b) => b.textContent === label) as HTMLButtonElement
      reasonOf('ap-1').value = ''
      buttonOf('ap-1', 'Approve').click()
      await flush()
      expect(decideCalls()).toHaveLength(0)
      expect(rows.find((r) => r.dataset.itemId === 'ap-1')?.textContent).toContain(refusalText('BAD_ARGUMENT'))

      // A reason over 500 characters refuses too.
      reasonOf('ap-1').value = 'x'.repeat(REASON_MAX_CHARS + 1)
      buttonOf('ap-1', 'Approve').click()
      await flush()
      expect(decideCalls()).toHaveLength(0)

      // Approve carries the shown digest: the decide request holds the item's
      // own planDigest, the decision and the reason.
      reasonOf('ap-1').value = 'looks right'
      buttonOf('ap-1', 'Approve').click()
      await flush()
      const granted = decideCalls()[0]
      expect(granted).toBeDefined()
      expect(granted?.params).toMatchObject({ id: 'ap-1', decision: 'granted', plan_digest: 'digest-1', reason: 'looks right' })
      expect(controller.machine.state).toBe('AwaitingConfirm')

      // The preview confirms and runs; the machine returns to Idle for the
      // next decision.
      await controller.confirm(controller.machine.current?.id ?? '')
      await flush()
      expect(controller.machine.state).toBe('Done')
      controller.reset()

      // Veto carries the shown digest of the other item.
      reasonOf('ap-2').value = 'not yet'
      buttonOf('ap-2', 'Veto').click()
      await flush()
      const denied = decideCalls()[1]
      expect(denied).toBeDefined()
      expect(denied?.params).toMatchObject({ id: 'ap-2', decision: 'denied', plan_digest: 'digest-2', reason: 'not yet' })

      panel.close()
      expect(container.querySelector('.city-approvals-panel')).toBeNull()
    } finally {
      vi.useRealTimers()
      document.body.innerHTML = ''
    }
  })
})

/** The shape the served `approvals.list` declares: `items` with `approval_id`, not `approvals` with `id`. */
const SERVED_LIST = { items: [{ approval_id: 'ap-9', state: 'pending', op: 'fleet.call' }], next_cursor: null }

describe('the approvals read', () => {
  // spec: CITY-CONTROL-R002.2
  it('every_move_of_the_read_is_one_edge', () => {
    const items = approvalsFixture() as never
    const unread: ApprovalsRead = { name: 'Unread' }
    const current: ApprovalsRead = { name: 'Current', items }
    const unreadable: ApprovalsRead = { name: 'Unreadable', code: 'TIMEOUT' }
    const stale: ApprovalsRead = { name: 'Stale', items, code: 'TIMEOUT' }
    const read: ApprovalsReadEvent = { type: 'read', items }
    const failed: ApprovalsReadEvent = { type: 'failed', code: 'REFUSED' }
    const stop: ApprovalsReadEvent = { type: 'stop' }
    const edges: [ApprovalsRead, ApprovalsReadEvent, ApprovalsRead][] = [
      [unread, read, current],
      [unread, failed, { name: 'Unreadable', code: 'REFUSED' }],
      [unread, stop, { name: 'Stopped', items: null, code: null }],
      [current, read, current],
      [current, failed, { name: 'Stale', items, code: 'REFUSED' }],
      [current, stop, { name: 'Stopped', items, code: null }],
      [unreadable, read, current],
      [unreadable, failed, { name: 'Unreadable', code: 'REFUSED' }],
      [unreadable, stop, { name: 'Stopped', items: null, code: 'TIMEOUT' }],
      [stale, read, current],
      [stale, failed, { name: 'Stale', items, code: 'REFUSED' }],
      [stale, stop, { name: 'Stopped', items, code: 'TIMEOUT' }],
    ]
    for (const [from, event, to] of edges) expect(approvalsTransition(from, event), `${from.name} ${event.type}`).toEqual(to)
    // A stopped loop refuses every event.
    for (const event of [read, failed, stop]) expect(approvalsTransition({ name: 'Stopped', items, code: null }, event), event.type).toBeNull()
  })

  // spec: CITY-CONTROL-R002.2
  it('a_shape_the_source_does_not_know_is_not_an_empty_list', async () => {
    vi.useFakeTimers()
    try {
      const source = createArboraSource({ invoke: async () => SERVED_LIST }, { signedInUser: true })
      await expect(source.approvals({ state: 'pending' })).rejects.toMatchObject({ code: 'SCHEMA_MISMATCH' })
      const loop = startApprovalsLoop(source)
      await flush()
      expect(loop.state()).toEqual({ name: 'Unreadable', code: 'SCHEMA_MISMATCH' })
      expect(approvalItemsOf(loop.state())).toBeNull()
      const panel = openApprovalsPanel({ container: document.body, controller: createController(source), read: loop.state(), callerId: CALLER_ID, cityHallId: 'city-hall', buildings: BUILDINGS })
      expect(panel.element.querySelector('.city-approvals-placard')).toBeNull()
      expect(panel.element.querySelector('.city-approvals-fault')?.textContent).toBe('Approvals could not be read (SCHEMA_MISMATCH)')
      loop.stop()
      panel.close()
    } finally {
      vi.useRealTimers()
      document.body.innerHTML = ''
    }
  })
})
