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
 * button. Caller chain: `approvalsLoop` -> `source.approvals`; the door
 * panel -> `control.request` -> `source.decideApproval`.
 */
import type { ApprovalItem, ApprovalList, CitySource } from '../../source/citySource'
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
  /** The pending items the loop holds when the door opens. */
  items: ApprovalList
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
  const { container, controller, items, callerId } = deps

  const panel = document.createElement('div')
  panel.className = 'city-approvals-panel'
  panel.append(renderApprovalsPlacard(items.length))

  const list = document.createElement('div')
  list.className = 'city-approvals-list'
  panel.append(list)

  for (const item of items) {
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

/** The handle on the approvals loop. */
export interface ApprovalsLoop {
  /** Stop the poll; the last read list stays. */
  stop(): void
  /** The pending items of the newest read. */
  items(): ApprovalList
  /** Listen to every read; returns the unsubscribe function. */
  onItems(listener: (items: ApprovalList) => void): () => void
}

/**
 * Start the approvals loop: the runtime reads `source.approvals()` with
 * `state: 'pending'` every 15 s while the source is `Live`. A demo source is
 * not Live, so the loop never starts and never reads. A failed read keeps the
 * last known list.
 */
export function startApprovalsLoop(source: CitySource): ApprovalsLoop {
  const listeners = new Set<(items: ApprovalList) => void>()
  let current: ApprovalList = []

  if (source.kind !== 'arbora') {
    return {
      stop(): void {},
      items(): ApprovalList {
        return current
      },
      onItems(): () => void {
        return () => {}
      },
    }
  }

  const poll = (): void => {
    source
      .approvals({ state: 'pending' })
      .then(
        (items) => {
          current = items
          for (const listener of listeners) listener(items)
        },
        () => {
          // A failed read keeps the last known list.
        },
      )
  }
  poll()
  const timer = setInterval(poll, APPROVALS_POLL_MS)

  return {
    stop(): void {
      clearInterval(timer)
    },
    items(): ApprovalList {
      return current
    },
    onItems(listener): () => void {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
