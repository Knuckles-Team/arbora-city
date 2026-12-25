// spec: CITY-CONTROL-R004.6
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyAction } from '../../../src/engine/core/actions'
import { setPinFetcher } from '../../../src/engine/core/assets'
import { DISTRICT_DOMAINS } from '../../../src/engine/core/layout'
import { mountCity } from '../../../src/engine/index'
import { createArboraSource, createDemoSource, TransportError, type ArboraTransport } from '../../../src/source/index'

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

  // spec: CITY-CONTROL-R004.4
  it('a_production_build_answers_every_debug_command_with_not_in_this_build', async () => {
    vi.stubEnv('DEV', false)
    try {
      const handle = mountCity(container, { source: createDemoSource(7), kitBaseUrl: '/kit', seed: 7, sandbox: true, speed: 0 })
      await ready(handle)
      for (const name of ['diagnostics', 'selectFixture', 'markTrace', 'stepPaused']) {
        expect(handle.debug(name), name).toMatchObject({ ok: false, rejection: { code: 'NOT_IN_THIS_BUILD' } })
      }
      expect(() => handle.getDebug()).toThrow(expect.objectContaining({ code: 'NOT_IN_THIS_BUILD' }))
      // The performance sample of the F3 display is not the debug sample and stays.
      expect(handle.getPerf()).toBeDefined()
      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'F4' }))
      await new Promise((resolve) => setTimeout(resolve, 20))
      expect(document.querySelector('.city-debug')).toBeNull()
      handle.dispose()
    } finally {
      vi.unstubAllEnvs()
    }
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

  // spec: CITY-CONTROL-R001.4
  it('one_controller_carries_every_write', async () => {
    const calls: { op: string; params: Record<string, unknown> }[] = []
    const transport: ArboraTransport = {
      invoke: async (op, params) => {
        calls.push({ op, params: { ...params } })
        // The boot reads: an empty fleet and no stored layout document.
        if (op === 'fleet.catalog.list') return { servers: [], next_cursor: null }
        if (op === 'fleet.city.edit_layer.get') return null
        // Every write previews; every confirm completes.
        return params['execute'] === true
          ? { status: 'done', value: { ran: true } }
          : { status: 'preview', plan_ref: `plan-${calls.length}`, summary: 'the preview' }
      },
    }
    const handle = mountCity(container, {
      source: createArboraSource(transport, { signedInUser: true }),
      kitBaseUrl: '/kit',
      seed: 7,
      sandbox: true,
      speed: 0,
    })
    await ready(handle)

    // One controller exists per mount.
    const control = handle.control()
    expect(control.controlEnabled).toBe(true)
    expect(control.machine.state).toBe('Idle')

    // dispatchTask passes through the machine and refuses there: nothing is
    // sent, and the activity feed says why.
    handle.dispatch({ type: 'dispatchTask', goal: 'survey the shoreline' })
    await vi.waitFor(() => expect(control.machine.state).toBe('Refused'))
    expect(calls.filter((c) => c.op === 'agents.plan_run')).toEqual([])
    await vi.waitFor(() => expect(container.textContent).toContain('Starting a run from the city is not available yet.'))

    // saveEdits passes through the machine too: the layout write previews
    // its document and the confirm dispatch runs it once.
    control.reset()
    const layoutBefore = calls.length
    handle.dispatch({ type: 'layoutEdit', edit: { kind: 'reset' } })
    await vi.waitFor(() => expect(control.machine.state).toBe('AwaitingConfirm'))
    const layoutPreview = calls.slice(layoutBefore).find((c) => c.op === 'fleet.city.edit_layer.put')
    expect(layoutPreview).toBeDefined()
    expect(layoutPreview!.params['execute']).toBeUndefined()
    const layoutHeld = control.machine.current
    expect(layoutHeld?.kind).toBe('edits')
    expect(layoutHeld?.planRef).toBeDefined()
    handle.dispatch({ type: 'confirm', planRef: layoutHeld!.planRef! })
    await vi.waitFor(() => expect(control.machine.state).toBe('Done'))
    const layoutExecuted = calls.filter((c) => c.op === 'fleet.city.edit_layer.put' && c.params['execute'] === true)
    expect(layoutExecuted).toHaveLength(1)
    expect(layoutExecuted[0].params['plan_ref']).toBe(layoutHeld!.planRef)

    handle.dispose()
  })

  // spec: CITY-CONTROL-R001.4
  it('a_refused_layout_save_shows_the_stored_layout_and_the_next_save_keeps_it', async () => {
    const header = { kind: 'layout', cell: 'layout', version: 1 }
    const [mine, other] = DISTRICT_DOMAINS
    const theirs = { kind: 'style', cell: `district:${other}`, domain: other, archetype: 'studio' }
    let layer: { version: number; edits: Record<string, unknown>[] } = { version: 1, edits: [header] }
    const transport: ArboraTransport = {
      invoke: async (op, params) => {
        if (op === 'fleet.catalog.list') return { servers: [], next_cursor: null }
        if (op === 'fleet.city.edit_layer.get') return structuredClone(layer)
        if (params['execute'] !== true) return { status: 'preview', plan_ref: `plan-${layer.version}`, summary: 's' }
        if (params['base_version'] !== layer.version) throw new TransportError('REFUSED', 'stale', 'REVISION_CONFLICT')
        layer = { version: layer.version + 1, edits: params['edits'] as Record<string, unknown>[] }
        return { status: 'done', value: { version: layer.version } }
      },
    }
    const handle = mountCity(container, { source: createArboraSource(transport, { signedInUser: true }), kitBaseUrl: '/kit', seed: 7, sandbox: true, speed: 0 })
    await ready(handle)
    const control = handle.control()
    const save = async (state: string): Promise<void> => {
      handle.dispatch({ type: 'layoutEdit', edit: { kind: 'district-style', domain: mine, archetype: 'docks' } })
      await vi.waitFor(() => expect(control.machine.state).toBe('AwaitingConfirm'))
      handle.dispatch({ type: 'confirm', planRef: control.machine.current!.planRef! })
      await vi.waitFor(() => expect(control.machine.state).toBe(state))
    }
    const domains = (): unknown[] => layer.edits.filter((edit) => edit.kind === 'style').map((edit) => edit.domain)

    // Another writer stores a style after the page read the layout.
    layer = { version: 2, edits: [header, theirs] }
    await save('Refused')
    expect(domains()).toEqual([other])
    control.reset()
    // The page read the layout again, so its next save adds to the other writer's edit.
    await new Promise((resolve) => setTimeout(resolve, 0))
    await save('Done')
    expect(new Set(domains())).toEqual(new Set([mine, other]))
    handle.dispose()
  })
})
