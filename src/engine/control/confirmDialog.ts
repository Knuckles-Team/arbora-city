// spec: CITY-CONTROL-R001.2
/**
 * @file confirmDialog.ts
 * @description CITY-CONTROL-R001.2: one confirm dialog shows the plan and
 * waits for the person. `openConfirm(request)` renders a DOM element with
 * `role="dialog"` and `aria-modal="true"` inside the city container when the
 * machine holds the preview: it shows the operation id, the target, the
 * preview `summary`, the effect class and a countdown to `expiresAt`. It has
 * exactly two buttons, `Run` and `Cancel`; focus starts on `Cancel`; `Enter`
 * and `Space` activate only the focused button; `Escape` cancels. The
 * countdown sends `PlanExpired` at zero. The dialog traps focus while open and
 * returns focus to the control that opened it. `Run` calls
 * `control.confirm(id)` and the host's confirm dispatch calls the same
 * `controller.confirm`, so the dialog and the host share one path. Caller
 * chain: `ControlActionMachine` `PreviewReady` -> `openConfirm(request)` ->
 * `Run` -> `control.confirm(id)`.
 */
import type { ControlRequest, ControlRequestKind } from './actionMachine'
import type { CityController } from './controller'

/** The operation one kind writes. */
const OPERATION_OF: Readonly<Record<ControlRequestKind, string>> = {
  tool: 'fleet.call',
  approval: 'approvals.decide',
  proposal: 'evolution.proposals.decide',
  dispatch: 'agents.plan_run',
  edits: 'fleet.city.edit_layer.put',
}

/** The effect class one kind's preview acts with. */
const EFFECT_OF: Readonly<Record<ControlRequestKind, string>> = {
  tool: 'tool call',
  approval: 'approval decision',
  proposal: 'proposal decision',
  dispatch: 'run dispatch',
  edits: 'layout edit',
}

/** The target line of one request. */
function targetLine(request: ControlRequest): string {
  const target = request.target
  switch (request.kind) {
    case 'tool':
      return `${String(target['server'])} / ${String(target['tool'])}`
    case 'approval':
      return `approval ${String(target['id'])}`
    case 'proposal':
      return `proposal ${String(target['id'])}`
    case 'dispatch':
      return `goal ${String(target['goal'] ?? '')}`
    case 'edits':
      return 'layout document'
  }
}

/** What one dialog is built with. */
export interface ConfirmDialogDeps {
  /** The city container the dialog renders inside. */
  container: HTMLElement
  /** The one controller; `Run` confirms the request it holds. */
  controller: CityController
}

/** The one open confirm dialog. */
export interface ConfirmDialog {
  /** The dialog element. */
  readonly element: HTMLElement
  /** True while the dialog is open. */
  readonly open: boolean
  /** Confirm: `control.confirm(id)` runs the write once, then the dialog closes. */
  run(): Promise<void>
  /** Cancel: the machine is `Cancelled` and the dialog closes. */
  cancel(): void
  /** Close without touching the machine; focus returns to the opener. */
  close(): void
}

/** The countdown ticks every second. */
const COUNTDOWN_MS = 1000

/**
 * Open the one confirm dialog for a previewed request (CITY-CONTROL-R001.2).
 * The dialog owns no state of its own: `Run` and the host dispatch both run
 * `controller.confirm`, `Cancel` runs `controller.cancel`, and the countdown
 * runs `PlanExpired` on the machine.
 */
export function openConfirm(request: ControlRequest, deps: ConfirmDialogDeps): ConfirmDialog {
  const { container, controller } = deps
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null

  const overlay = document.createElement('div')
  overlay.className = 'city-confirm-overlay'
  overlay.setAttribute('role', 'dialog')
  overlay.setAttribute('aria-modal', 'true')

  const panel = document.createElement('div')
  panel.className = 'city-confirm-panel'

  const line = (className: string, text: string): HTMLElement => {
    const el = document.createElement('div')
    el.className = className
    el.textContent = text
    return el
  }

  panel.append(
    line('city-confirm-op', OPERATION_OF[request.kind]),
    line('city-confirm-target', targetLine(request)),
    line('city-confirm-summary', request.summary ?? ''),
    line('city-confirm-effect', EFFECT_OF[request.kind]),
  )

  const countdown = line('city-confirm-countdown', '')
  panel.append(countdown)

  const buttons = document.createElement('div')
  buttons.className = 'city-confirm-buttons'
  const cancelButton = document.createElement('button')
  cancelButton.type = 'button'
  cancelButton.className = 'btn ghost city-confirm-cancel'
  cancelButton.textContent = 'Cancel'
  const runButton = document.createElement('button')
  runButton.type = 'button'
  runButton.className = 'btn city-confirm-run'
  runButton.textContent = 'Run'
  buttons.append(cancelButton, runButton)
  panel.append(buttons)
  overlay.append(panel)
  container.append(overlay)

  let isOpen = true
  let acted = false
  let countdownTimer: ReturnType<typeof setInterval> | null = null

  const close = (): void => {
    if (!isOpen) return
    isOpen = false
    if (countdownTimer !== null) clearInterval(countdownTimer)
    countdownTimer = null
    overlay.remove()
    if (opener !== null && opener.isConnected) opener.focus()
  }

  /** The countdown: at zero the machine is `Expired` and the dialog closes. */
  const tick = (): void => {
    if (request.expiresAt === undefined) return
    const remaining = request.expiresAt - Date.now()
    if (remaining <= 0) {
      close()
      controller.machine.transition({ type: 'PlanExpired' })
      return
    }
    countdown.textContent = `expires in ${Math.ceil(remaining / 1000)} s`
  }

  const run = async (): Promise<void> => {
    if (acted) return
    acted = true
    try {
      await controller.confirm(request.id)
    } finally {
      close()
    }
  }

  const cancel = (): void => {
    if (acted) return
    acted = true
    controller.cancel()
    close()
  }

  cancelButton.addEventListener('click', () => void cancel())
  runButton.addEventListener('click', () => void run())

  // The key handling: Enter and Space activate only the focused button,
  // Escape cancels, and Tab stays between the two buttons.
  overlay.addEventListener('keydown', (event) => {
    const focused = document.activeElement
    if (event.key === 'Escape') {
      event.preventDefault()
      cancel()
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (focused === runButton) {
        event.preventDefault()
        void run()
      } else if (focused === cancelButton) {
        event.preventDefault()
        cancel()
      }
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      if (event.shiftKey) {
        // Backwards: from the first button wrap to the last, else the first.
        if (focused === cancelButton) runButton.focus()
        else cancelButton.focus()
      } else {
        // Forwards: from the last button wrap to the first, else the last.
        if (focused === runButton) cancelButton.focus()
        else runButton.focus()
      }
    }
  })

  if (request.expiresAt !== undefined) {
    tick()
    countdownTimer = setInterval(tick, COUNTDOWN_MS)
  } else {
    countdown.textContent = 'no expiry'
  }
  // Focus starts on Cancel.
  cancelButton.focus()

  return {
    get element(): HTMLElement {
      return overlay
    },
    get open(): boolean {
      return isOpen
    },
    run,
    cancel,
    close,
  }
}
