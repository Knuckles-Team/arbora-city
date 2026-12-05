/**
 * @file confirmDialog.test.ts
 * @description CITY-CONTROL-R001.2: one confirm dialog shows the plan and
 * waits for the person. The dialog opens with focus on Cancel; Enter there
 * cancels; Run confirms once; the countdown at zero moves the machine to
 * Expired; a confirm dispatch reaches the same state as Run.
 */
// spec: CITY-CONTROL-R001.2
import { describe, expect, it, vi } from 'vitest'
import { createArboraSource, type ArboraTransport } from '../../../src/source'
import { createController, type CityController } from '../../../src/engine/control/controller'
import { openConfirm } from '../../../src/engine/control/confirmDialog'

/** A stub transport: every write previews; every confirm completes. */
function stubTransport(calls: { op: string; params: Record<string, unknown> }[], withExpiry: boolean): ArboraTransport {
  return {
    invoke: async (op, params) => {
      calls.push({ op, params })
      if (op === 'fleet.call') {
        return withExpiry
          ? { status: 'preview', plan_ref: 'plan-1', summary: 'run the tool', expires_at: Date.now() + 60_000 }
          : { status: 'preview', plan_ref: 'plan-1', summary: 'run the tool' }
      }
      return { status: 'done', value: { ran: true } }
    },
  }
}

function setup(withExpiry: boolean): { controller: CityController; calls: { op: string; params: Record<string, unknown> }[]; container: HTMLElement } {
  const calls: { op: string; params: Record<string, unknown> }[] = []
  const controller = createController(createArboraSource(stubTransport(calls, withExpiry), { signedInUser: true }))
  const container = document.createElement('div')
  document.body.append(container)
  return { controller, calls, container }
}

const key = (init: KeyboardEventInit): KeyboardEvent => new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })

/** Flush the microtask queue under fake timers. */
const flush = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(0)
}

describe('the confirm dialog', () => {
  // spec: CITY-CONTROL-R001.2
  it('focus_starts_on_cancel_and_expiry_closes', async () => {
    vi.useFakeTimers()
    try {
      const base = Date.now()
      vi.setSystemTime(base)
      const { controller, calls, container } = setup(true)

      // The write previews: the machine waits for the confirm.
      const request = await controller.request('tool', { server: 'nextcloud-mcp', tool: 'list-issues' }, { limit: 20 })
      expect(request).toMatchObject({ planRef: 'plan-1', summary: 'run the tool', expiresAt: base + 60_000 })
      expect(controller.machine.state).toBe('AwaitingConfirm')

      // The dialog opens with focus on Cancel.
      const dialog = openConfirm(request, { container, controller })
      expect(dialog.open).toBe(true)
      const element = dialog.element
      expect(element.getAttribute('role')).toBe('dialog')
      expect(element.getAttribute('aria-modal')).toBe('true')
      const buttons = [...element.querySelectorAll('button')]
      expect(buttons.map((b) => b.textContent)).toEqual(['Cancel', 'Run'])
      const cancel = buttons[0]
      expect(document.activeElement).toBe(cancel)

      // The dialog shows the operation id, the target, the summary and the effect class.
      expect(element.textContent).toContain('fleet.call')
      expect(element.textContent).toContain('nextcloud-mcp')
      expect(element.textContent).toContain('list-issues')
      expect(element.textContent).toContain('run the tool')
      expect(element.textContent).toContain('tool call')

      // Enter on Cancel cancels: the machine is Cancelled and the dialog closes.
      cancel.dispatchEvent(key({ key: 'Enter' }))
      expect(controller.machine.state).toBe('Cancelled')
      expect(dialog.open).toBe(false)
      expect(container.querySelector('[role="dialog"]')).toBeNull()

      // Run confirms once: a fresh request, Run, one execute call, Done.
      controller.reset()
      const second = await controller.request('tool', { server: 'nextcloud-mcp', tool: 'list-issues' }, { limit: 20 })
      const dialog2 = openConfirm(second, { container, controller })
      const before = calls.length
      await dialog2.run()
      const executed = calls.slice(before).filter((c) => c.params['execute'] === true)
      expect(executed).toHaveLength(1)
      expect(executed[0].op).toBe('fleet.call')
      expect(executed[0].params['plan_ref']).toBe('plan-1')
      expect(controller.machine.state).toBe('Done')
      expect(dialog2.open).toBe(false)
      // A second Run applies nothing.
      await dialog2.run()
      expect(calls.filter((c) => c.params['execute'] === true)).toHaveLength(1)

      // The countdown at zero moves the machine to Expired and closes the dialog.
      controller.reset()
      const third = await controller.request('tool', { server: 'nextcloud-mcp', tool: 'list-issues' }, { limit: 20 })
      const dialog3 = openConfirm(third, { container, controller })
      expect(controller.machine.state).toBe('AwaitingConfirm')
      await vi.advanceTimersByTimeAsync(61_000)
      expect(controller.machine.state).toBe('Expired')
      expect(dialog3.open).toBe(false)
      expect(container.querySelector('[role="dialog"]')).toBeNull()

      // A confirm dispatch reaches the same state as Run: the host path calls
      // the one controller.confirm, so both end in Done.
      controller.reset()
      const fourth = await controller.request('tool', { server: 'nextcloud-mcp', tool: 'list-issues' }, { limit: 20 })
      const dialog4 = openConfirm(fourth, { container, controller })
      const confirmsBefore = calls.filter((c) => c.params['execute'] === true).length
      await controller.confirm(fourth.id)
      expect(controller.machine.state).toBe('Done')
      expect(calls.filter((c) => c.params['execute'] === true)).toHaveLength(confirmsBefore + 1)
      dialog4.close()

      // Escape cancels the open dialog.
      controller.reset()
      const fifth = await controller.request('tool', { server: 'nextcloud-mcp', tool: 'list-issues' }, { limit: 20 })
      const dialog5 = openConfirm(fifth, { container, controller })
      dialog5.element.dispatchEvent(key({ key: 'Escape' }))
      expect(controller.machine.state).toBe('Cancelled')
      expect(dialog5.open).toBe(false)

      // Space activates only the focused button.
      controller.reset()
      const sixth = await controller.request('tool', { server: 'nextcloud-mcp', tool: 'list-issues' }, { limit: 20 })
      const dialog6 = openConfirm(sixth, { container, controller })
      const runButton = [...dialog6.element.querySelectorAll('button')].find((b) => b.textContent === 'Run') as HTMLButtonElement
      runButton.focus()
      runButton.dispatchEvent(key({ key: ' ' }))
      await flush()
      expect(controller.machine.state).toBe('Done')
      expect(dialog6.open).toBe(false)

      // The dialog traps focus: Tab stays between the two buttons.
      controller.reset()
      const seventh = await controller.request('tool', { server: 'nextcloud-mcp', tool: 'list-issues' }, { limit: 20 })
      const dialog7 = openConfirm(seventh, { container, controller })
      const [cancel7, run7] = [...dialog7.element.querySelectorAll('button')] as HTMLButtonElement[]
      cancel7.focus()
      cancel7.dispatchEvent(key({ key: 'Tab' }))
      expect(document.activeElement).toBe(run7)
      run7.dispatchEvent(key({ key: 'Tab' }))
      expect(document.activeElement).toBe(cancel7)
      dialog7.close()

      // Closing returns focus to the control that opened it.
      const opener = document.createElement('button')
      document.body.append(opener)
      opener.focus()
      // The Tab-trap dialog was only closed, never confirmed: cancel it back to Idle.
      controller.cancel()
      controller.reset()
      const eighth = await controller.request('tool', { server: 'nextcloud-mcp', tool: 'list-issues' }, { limit: 20 })
      const dialog8 = openConfirm(eighth, { container, controller })
      expect(document.activeElement).not.toBe(opener)
      dialog8.close()
      expect(document.activeElement).toBe(opener)
    } finally {
      vi.useRealTimers()
      document.body.innerHTML = ''
    }
  })
})
