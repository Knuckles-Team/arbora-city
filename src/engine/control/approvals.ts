// spec: CITY-CONTROL-R002.2
/**
 * @file approvals.ts
 * @description CITY-CONTROL-R002.2: approvals wait at a building's door and
 * are decided in place. The runtime reads `source.approvals()` with
 * `state: 'pending'` every 15 s while `Live` (`startApprovalsLoop`). Each
 * item stands at the building of the connector its operation targets: a
 * `fleet.call` item uses its `server` argument, any other item stands at the
 * city hall (`approvalStand`). The door shows a placard with the pending
 * count, a clock glyph and the word `Approvals`; opening the door lists each
 * item with the operation, the proposer, the gate class, the expiry and the
 * preview. `Approve` and `Veto` call
 * `control.request('approval', { id }, { decision, planDigest, reason })`,
 * where `planDigest` is the digest the item showed and `reason` is a required
 * text of 1 to 500 characters; an item the caller proposed shows no `Approve`
 * button. A read that fails is never an empty list: the door says that the
 * approvals could not be read and names the code. Caller chain:
 * `approvalsLoop` -> `source.approvals`; the door panel -> `control.request`
 * -> `source.decideApproval`.
 */
import type { ApprovalItem, ApprovalList, CitySource } from '../../source/citySource'
import { SourceError } from '../../source/errors'
import { refusalText, type CityController } from './controller'

/** The runtime reads pending approvals every 15 s while `Live`. */
export const APPROVALS_POLL_MS = 15_000

/** The longest reason text a decision carries. */
export const REASON_MAX_CHARS = 500

/** The clock glyph the placard shows beside the pending count. */
export const APPROVALS_GLYPH = '⏱'

/** The word the placard shows. */
export const APPROVALS_WORD = 'Approvals'

/** A building an approval item can stand at. */
export interface StandBuilding {
  id: string
  category: 'core' | 'connector'
}

/**
 * Where one approval item stands: a `fleet.call` item stands at the connector
 * building its `server` argument names; any other item -- and a `fleet.call`
 * whose connector building is gone -- stands at the city hall.
 */
export function approvalStand(item: ApprovalItem, buildings: readonly StandBuilding[], cityHallId: string): string {
  if (item.op === 'fleet.call' && item.server !== undefined) {
    const connector = buildings.find((b) => b.category === 'connector' && b.id === item.server)
    if (connector !== undefined) return connector.id
  }
  return cityHallId
}

/**
 * The reason check both control boards share: a decision carries a required
 * reason of 1 to 500 characters; anything else refuses `BAD_ARGUMENT` before
 * the source runs.
 */
export function reasonError(reason: string): string | null {
  if (reason.length < 1 || reason.length > REASON_MAX_CHARS) return 'BAD_ARGUMENT'
  return null
}

/** The placard the door shows: the pending count, a clock glyph and the word `Approvals`. */
export function renderApprovalsPlacard(count: number): HTMLElement {
  const placard = document.createElement('span')
  placard.className = 'city-approvals-placard'
  placard.textContent = `${count} ${APPROVALS_GLYPH} ${APPROVALS_WORD}`
  return placard
}

/** What `openApprovalsPanel` is built with. */
export interface ApprovalsPanelDeps {
  container: HTMLElement
  controller: CityController
  /** What the loop knows when the door opens. */
  read: ApprovalsRead
  /** The signed-in caller; an item the caller proposed shows no `Approve`. */
  callerId: string
  /** The building the non-connector items stand at. */
  cityHallId: string
  /** The buildings the items stand at. */
  buildings: readonly StandBuilding[]
}

/** The handle on one open door panel. */
export interface ApprovalsPanel {
  element: HTMLElement
  close(): void
}

/** The expiry text one item shows. */
function expiryText(expiresAt: number | null): string {
  return expiresAt === null ? 'no expiry' : new Date(expiresAt).toISOString()
}

/**
 * Open the door panel over the pending approvals. Each item lists the
 * operation, the proposer, the gate class, the expiry and the preview;
 * `Approve` and `Veto` decide through the controller with the digest the item
 * showed. An item the caller proposed shows no `Approve` button.
 */
export function openApprovalsPanel(deps: ApprovalsPanelDeps): ApprovalsPanel {
  const { container, controller, read, callerId } = deps
  const items = approvalItemsOf(read)

  const panel = document.createElement('div')
  panel.className = 'city-approvals-panel'
  if (items !== null) panel.append(renderApprovalsPlacard(items.length))
  const fault = approvalsFaultText(read)
  if (fault !== null) {
    const line = document.createElement('p')
    line.className = 'city-approvals-fault'
    line.textContent = fault
    panel.append(line)
  }

  const list = document.createElement('div')
  list.className = 'city-approvals-list'
  panel.append(list)

  for (const item of items ?? []) {
    const row = document.createElement('div')
    row.className = 'city-approval-item'
    row.dataset.itemId = item.id
    row.dataset.stand = approvalStand(item, deps.buildings, deps.cityHallId)

    const head = document.createElement('div')
    head.className = 'city-approval-head'
    // The operation, the proposer, the gate class, the expiry and the preview.
    head.textContent = `${item.op} · ${item.proposer} · ${item.gateClass} · ${expiryText(item.expiresAt)}`
    row.append(head)
    const preview = document.createElement('div')
    preview.className = 'city-approval-preview'
    preview.textContent = item.preview
    row.append(preview)

    const reason = document.createElement('input')
    reason.className = 'city-approval-reason'
    reason.type = 'text'
    reason.maxLength = REASON_MAX_CHARS
    reason.placeholder = 'Reason (required)'
    row.append(reason)

    const note = document.createElement('span')
    note.className = 'city-approval-note'
    row.append(note)

    const decide = (decision: 'granted' | 'denied'): void => {
      const refusal = reasonError(reason.value)
      if (refusal !== null) {
        // The refusal shows before the source runs.
        note.textContent = refusalText(refusal)
        return
      }
      note.textContent = ''
      void controller.request(
        'approval',
        { id: item.id },
        { decision, planDigest: item.planDigest, reason: reason.value },
      )
    }

    // An item the caller proposed shows no `Approve` button.
    if (item.proposer !== callerId) {
      const approve = document.createElement('button')
      approve.type = 'button'
      approve.textContent = 'Approve'
      approve.addEventListener('click', () => decide('granted'))
      row.append(approve)
    }
    const veto = document.createElement('button')
    veto.type = 'button'
    veto.textContent = 'Veto'
    veto.addEventListener('click', () => decide('denied'))
    row.append(veto)

    list.append(row)
  }

  container.append(panel)

  return {
    element: panel,
    close(): void {
      panel.remove()
    },
  }
}

/**
 * What is known about the pending approvals. Only `Current` and `Stale` (and a
 * loop that stopped after a read) hold a list; an empty list there means that
 * the source answered that nothing waits.
 */
export type ApprovalsRead =
  | { name: 'Unread' }
  | { name: 'Current'; items: ApprovalList }
  | { name: 'Unreadable'; code: string }
  | { name: 'Stale'; items: ApprovalList; code: string }
  | { name: 'Stopped'; items: ApprovalList | null; code: string | null }

export type ApprovalsReadEvent = { type: 'read'; items: ApprovalList } | { type: 'failed'; code: string } | { type: 'stop' }

/** The list `state` holds, or null when no read has succeeded. */
export function approvalItemsOf(state: ApprovalsRead): ApprovalList | null {
  return 'items' in state ? state.items : null
}

const faultCodeOf = (state: ApprovalsRead): string | null => ('code' in state ? state.code : null)

/** The one transition function. `null` refuses the move: a stopped loop takes no event. */
export function approvalsTransition(state: ApprovalsRead, event: ApprovalsReadEvent): ApprovalsRead | null {
  if (state.name === 'Stopped') return null
  if (event.type === 'read') return { name: 'Current', items: event.items }
  const items = approvalItemsOf(state)
  if (event.type === 'stop') return { name: 'Stopped', items, code: faultCodeOf(state) }
  return items === null ? { name: 'Unreadable', code: event.code } : { name: 'Stale', items, code: event.code }
}

/** What the door says besides the list; null when the list is the newest answer. */
export function approvalsFaultText(state: ApprovalsRead): string | null {
  const code = faultCodeOf(state)
  if (approvalItemsOf(state) === null) {
    return code === null ? 'Approvals have not been read yet' : `Approvals could not be read (${code})`
  }
  return code === null ? null : `This list may be out of date: approvals could not be read (${code})`
}

/** The handle on the approvals loop. */
export interface ApprovalsLoop {
  /** Stop the poll; the last read list stays. */
  stop(): void
  /** What is known now. */
  state(): ApprovalsRead
  /** Listen to every change; returns the unsubscribe function. */
  onState(listener: (state: ApprovalsRead) => void): () => void
}

/**
 * Start the approvals loop: the runtime reads `source.approvals()` with
 * `state: 'pending'` every 15 s while the source is `Live`. A demo source is
 * not Live, so the loop never starts and never reads. A failed read keeps the
 * last known list and records the code.
 */
export function startApprovalsLoop(source: CitySource): ApprovalsLoop {
  const listeners = new Set<(state: ApprovalsRead) => void>()
  let current: ApprovalsRead = { name: 'Unread' }
  let timer: ReturnType<typeof setInterval> | undefined

  const dispatch = (event: ApprovalsReadEvent): void => {
    const next = approvalsTransition(current, event)
    // A read that answers after `stop` is refused and changes nothing.
    if (next === null) return
    current = next
    for (const listener of listeners) listener(next)
  }

  if (source.kind === 'arbora') {
    const poll = (): void => {
      source.approvals({ state: 'pending' }).then(
        (items) => dispatch({ type: 'read', items }),
        (error: unknown) => dispatch({ type: 'failed', code: error instanceof SourceError ? error.code : 'UNAVAILABLE' }),
      )
    }
    poll()
    timer = setInterval(poll, APPROVALS_POLL_MS)
  }

  return {
    stop(): void {
      clearInterval(timer)
      dispatch({ type: 'stop' })
    },
    state: () => current,
    onState(listener): () => void {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
