// spec: CITY-CONTROL-R004.6
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyAction } from '../../../src/engine/core/actions'
import { setPinFetcher } from '../../../src/engine/core/assets'
import { mountCity } from '../../../src/engine/index'
import { createDemoSource } from '../../../src/source/index'

vi.mock('../../../src/engine/core/actions', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../../../src/engine/core/actions')>()
  return { ...mod, applyAction: vi.fn(mod.applyAction) }
})

const ready = async (handle: ReturnType<typeof mountCity>): Promise<void> => {
  await vi.waitFor(() => {
    expect(handle.getState().status).toBe('ready')
  })
}

describe('one player surface', () => {
  let container: HTMLElement
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext

  beforeEach(() => {
    container = document.createElement('div')
    document.body.append(container)
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', () => undefined)
    originalGetContext = HTMLCanvasElement.prototype.getContext
    // Only the 2D context: the runtime mounts the schematic.
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, contextId: string, ...rest: unknown[]) {
      if (contextId !== '2d') return null
      return (originalGetContext as (id: string, ...a: unknown[]) => RenderingContext | null).call(this, contextId, ...rest)
    } as typeof HTMLCanvasElement.prototype.getContext
    setPinFetcher(() => Promise.reject(new Error('no kit in the unit suite')))
    vi.mocked(applyAction).mockClear()
  })

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext
    vi.unstubAllGlobals()
    container.remove()
  })

  // spec: CITY-CONTROL-R004.6
  it('one_surface_for_ui_replay_and_host', async () => {
    const handle = mountCity(container, { source: createDemoSource(7), kitBaseUrl: '/kit', seed: 7, sandbox: true, speed: 0 })
    await ready(handle)
    const calls = (): string[] => vi.mocked(applyAction).mock.calls.map(([, action]) => action.type)

    // The interface: the Overview button reaches applyAction.
    const overview = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Overview')
    expect(overview).toBeDefined()
    overview?.click()
    expect(calls()).toEqual(['overview'])

    // The host: one command at a known tick reaches applyAction and the log.
    expect(handle.debug('stepPaused')).toEqual({ ok: true, value: { tick: 1 } })
    expect(handle.debug('stepPaused')).toEqual({ ok: true, value: { tick: 2 } })
    const result = handle.command({ requestId: 'host-1', family: 'world', verb: 'focus', args: { x: 12, z: -4 } })
    expect(result).toEqual({ requestId: 'host-1', appliedTick: 2 })
    expect(calls()).toEqual(['overview', 'focus'])
    const log = handle.commandLog()
    expect(log.filter((e) => e.kind === 'action')).toEqual([
      { tick: 0, kind: 'action', payload: { type: 'overview' } },
      { tick: 2, kind: 'action', payload: { type: 'focus', x: 12, z: -4 } },
    ])
    // A retried request id does not reach applyAction again.
    expect(handle.command({ requestId: 'host-1', family: 'world', verb: 'focus', args: { x: 12, z: -4 } })).toEqual(result)
    expect(calls()).toEqual(['overview', 'focus'])

    // The replay applies the logged command again through the same surface.
    const hostEntry = log.filter((e) => e.tick === 2)
    expect(handle.replay(hostEntry)).toBe(1)
    expect(calls()).toEqual(['overview', 'focus', 'focus'])
    expect(handle.commandLog().at(-1)).toEqual({ tick: 2, kind: 'action', payload: { type: 'focus', x: 12, z: -4 } })

    // The observation reads the same tick; the descriptors hold the verbs.
    expect(handle.observe().tick).toBe(2)
    expect(handle.describeActions().map((d) => d.name)).toContain('world.focus')

    handle.dispose()
  })

  // spec: CITY-CONTROL-R004.6
  it('the person keys, the visible toggle and the sandbox gate reach the surface', async () => {
    const handle = mountCity(container, { source: createDemoSource(7), kitBaseUrl: '/kit', seed: 7, speed: 0 })
    await ready(handle)
    // Outside the sandbox the stepper does not exist.
    expect(handle.debug('stepPaused')).toMatchObject({ ok: false, rejection: { code: 'UNKNOWN_ACTION' } })
    expect(handle.debug('diagnostics')).toMatchObject({ ok: true, value: { terrainQueue: 0, tick: 0 } })

    const toggle = container.querySelector<HTMLButtonElement>('.city-control-toggle')
    expect(toggle?.textContent).toBe('You have control')
    expect(handle.acquireInput()).toBeNull()
    expect(toggle?.dataset.owner).toBe('agent')
    const batch = handle.inputBatch([{ dt: 0.05, move: { x: 0, y: 1 }, look: { x: 0, y: 0 }, buttons: {} }])
    // The person's key press takes control and pauses the batch.
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))
    expect((await batch).rejection?.code).toBe('INPUT_OWNED')
    expect(toggle?.dataset.owner).toBe('human')
    expect(handle.command({ requestId: 'a', family: 'view', verb: 'overview', args: {} }).rejection?.code).toBe('INPUT_OWNED')
    document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' }))
    // The toggle hands control back.
    toggle?.click()
    expect(toggle?.dataset.owner).toBe('agent')
    expect(handle.command({ requestId: 'b', family: 'view', verb: 'overview', args: {} }).rejection).toBeUndefined()

    handle.dispose()
    expect(container.querySelector('.city-control-toggle')).toBeNull()
  })
})
