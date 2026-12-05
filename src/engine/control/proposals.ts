// spec: CITY-CONTROL-R002.3
/**
 * @file proposals.ts
 * @description CITY-CONTROL-R002.3: the planning office decides evolution
 * proposals. The planning office form (CITY-MAPPING-R002.13) opens the
 * proposal board. The board calls `source.proposals()` and lists each
 * proposal with its id, state and digest. A proposal in state `evaluated` --
 * the engine stage that means under review -- shows `Approve` and `Veto`,
 * which call `control.request('proposal', { id }, { decision, proposalDigest,
 * reason })` with the digest the proposal showed; a proposal in any other
 * state shows its state only. After `Done` the board rereads the list. The
 * planning office effect appears only when its `evolution_proposal` event
 * arrives (CITY-MAPPING-R002.13); the board raises no scene effect of its
 * own. Caller chain: the planning office trigger -> `openProposalBoard()` ->
 * `source.proposals` -> `control.request` -> `source.decideProposal`.
 */
import type { CitySource, ProposalItem } from '../../source/citySource'
import { reasonError, REASON_MAX_CHARS } from './approvals'
import { openConfirm } from './confirmDialog'
import { refusalText, type CityController } from './controller'

/** The engine revision stage that means under review. */
export const PROPOSAL_REVIEW_STATE = 'evaluated'

/** How often the board watches the machine while the confirm dialog waits
 * for the person. */
export const CONFIRM_WATCH_MS = 100

/** The machine states a decision ends in. */
const DECIDED_STATES = new Set(['Done', 'Refused', 'Cancelled', 'Expired'])

/** What `openProposalBoard` is built with. */
export interface ProposalBoardDeps {
  container: HTMLElement
  controller: CityController
  /** The source the board reads the proposals from. */
  source: CitySource
}

/** The handle on one open board. */
export interface ProposalBoard {
  element: HTMLElement
  close(): void
}

/**
 * Open the proposal board: it reads the proposals, lists each with its id,
 * state and digest, and decides only the `evaluated` ones through the
 * controller. After a decision reaches `Done` the board rereads the list.
 */
export async function openProposalBoard(deps: ProposalBoardDeps): Promise<ProposalBoard> {
  const { container, controller, source } = deps

  const board = document.createElement('div')
  board.className = 'city-proposal-board'
  const list = document.createElement('div')
  list.className = 'city-proposal-list'
  board.append(list)

  const decide = async (proposal: ProposalItem, decision: 'approve' | 'veto', reason: HTMLInputElement, note: HTMLElement): Promise<void> => {
    const refusal = reasonError(reason.value)
    if (refusal !== null) {
      // The refusal shows before the source runs.
      note.textContent = refusalText(refusal)
      return
    }
    const request = await controller.request(
      'proposal',
      { id: proposal.id },
      { decision, proposalDigest: proposal.digest, reason: reason.value },
    )
    if (request.refusal !== undefined) {
      note.textContent = refusalText(request.refusal)
      // A refused preview leaves the machine outside Idle; reset it so the
      // next decision can open.
      if (controller.machine.state !== 'Idle') controller.reset()
      return
    }
    // The one confirm dialog waits for the person: the board opens it and
    // watches the machine until the person acts (Done, Refused, Cancelled or
    // Expired). The board never runs the write itself.
    const held = controller.machine.current
    if (controller.machine.state === 'AwaitingConfirm' && held !== null) {
      openConfirm(held, { container, controller })
      await new Promise<void>((resolve) => {
        const timer = setInterval(() => {
          if (DECIDED_STATES.has(controller.machine.state)) {
            clearInterval(timer)
            resolve()
          }
        }, CONFIRM_WATCH_MS)
      })
    }
    // After `Done` the board rereads the list.
    if (controller.machine.state === 'Done') {
      const next = await source.proposals()
      render(next)
    }
    if (controller.machine.state !== 'Idle') controller.reset()
  }

  const render = (proposals: readonly ProposalItem[]): void => {
    list.textContent = ''
    for (const proposal of proposals) {
      const row = document.createElement('div')
      row.className = 'city-proposal-item'
      row.dataset.proposalId = proposal.id
      // Every proposal shows its id, state and digest.
      const head = document.createElement('div')
      head.className = 'city-proposal-head'
      head.textContent = `${proposal.id} · ${proposal.state} · ${proposal.digest}`
      row.append(head)

      if (proposal.state === PROPOSAL_REVIEW_STATE) {
        const reason = document.createElement('input')
        reason.className = 'city-proposal-reason'
        reason.type = 'text'
        reason.maxLength = REASON_MAX_CHARS
        reason.placeholder = 'Reason (required)'
        row.append(reason)
        const note = document.createElement('span')
        note.className = 'city-proposal-note'
        row.append(note)

        const approve = document.createElement('button')
        approve.type = 'button'
        approve.textContent = 'Approve'
        approve.addEventListener('click', () => void decide(proposal, 'approve', reason, note))
        row.append(approve)
        const veto = document.createElement('button')
        veto.type = 'button'
        veto.textContent = 'Veto'
        veto.addEventListener('click', () => void decide(proposal, 'veto', reason, note))
        row.append(veto)
      }
      // A proposal in any other state shows its state only.
      list.append(row)
    }
  }

  render(await source.proposals())
  container.append(board)

  return {
    element: board,
    close(): void {
      board.remove()
    },
  }
}
