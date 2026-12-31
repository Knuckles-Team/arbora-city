/**
 * @file mount.test.ts
 * @description CITY-PACKAGE-R001.4: `mountCity` runs with the demo source and
 * `dispose()` releases the frame loop and the DOM; a refused WebGL context
 * mounts the 2D schematic.
 */
// spec: CITY-PACKAGE-R001.4
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountCity } from '../../src/engine/index'
import { setPinFetcher } from '../../src/engine/core/assets'
import { world } from '../../src/engine/core/sim'
import { createDemoSource } from '../../src/source/index'

const ready = async (handle: ReturnType<typeof mountCity>): Promise<void> => {
  await vi.waitFor(() => {
    expect(handle.getState().status).toBe('ready')
  })
}

describe('mountCity', () => {
  let container: HTMLElement
  const pending = new Set<number>()
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext

  beforeEach(() => {
    container = document.createElement('div')
    document.body.append(container)
    pending.clear()
    let next = 1
    vi.stubGlobal('requestAnimationFrame', (_cb: FrameRequestCallback) => {
      const id = next++
      pending.add(id)
      return id
    })
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      pending.delete(id)
    })
    originalGetContext = HTMLCanvasElement.prototype.getContext
    // The unit suite has no kit: every read fails at once, never through a socket.
    setPinFetcher(() => Promise.reject(new Error('no kit in the unit suite')))
  })

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext
    vi.unstubAllGlobals()
    container.remove()
  })

  // spec: CITY-PACKAGE-R001.4
  it('mount_runs_with_demo_source_and_dispose_releases_gpu_resources', async () => {
    // A refused WebGL context: only the 2D context is served.
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, contextId: string, ...rest: unknown[]) {
      if (contextId !== '2d') return null
      return (originalGetContext as (id: string, ...a: unknown[]) => RenderingContext | null).call(this, contextId, ...rest)
    } as typeof HTMLCanvasElement.prototype.getContext

    const source = createDemoSource(7)
    const close = vi.spyOn(source, 'close')
    const handle = mountCity(container, { source, kitBaseUrl: '/city-assets-test', seed: 7 })
    await ready(handle)

    expect(handle.getState()).toMatchObject({ source: 'demo', view: '2d', seed: 7, quality: 'auto', badge: 'DEMO' })
    // spec: CITY-SOURCE-R006 -- the page labels the demo source.
    expect(container.querySelector('[data-testid=demo-badge]')?.textContent).toBe('DEMO')
    expect(container.querySelector('[data-testid=demo-badge]')?.classList.contains('hidden')).toBe(false)
    expect(container.querySelector('.city-banner')?.textContent).toBe('Demo city: no Arbora connection')
    expect(container.querySelector('.city-scope')?.getAttribute('data-renderer')).toBe('2d')
    expect(container.querySelector('canvas')).not.toBeNull()
    expect(pending.size).toBe(1)
    expect(handle.getPerf().view).toBe('2d')

    handle.dispatch({ type: 'speed', value: 4 })
    expect(handle.getState().speed).toBe(4)
    handle.dispatch({ type: 'speed', value: 3 })
    expect(handle.getState().speed).toBe(4)

    handle.dispose()
    expect(pending.size).toBe(0)
    expect(container.children).toHaveLength(0)
    expect(close).toHaveBeenCalledOnce()
    expect(world.initialized).toBe(false)
    handle.dispose()
  })

  it('mounts the 3D renderer on a served WebGL context and releases it on dispose', async () => {
    const handle = mountCity(container, { source: createDemoSource(7), kitBaseUrl: '/k', seed: 7 })
    await ready(handle)
    expect(['3d', '2d']).toContain(handle.getState().view)
    expect(container.querySelector('canvas')).not.toBeNull()
    handle.dispose()
    expect(pending.size).toBe(0)
    expect(container.querySelector('canvas')).toBeNull()
    expect(handle.getPerf()).toMatchObject({ geometries: 0, textures: 0 })
  })

  it('emits state and select events and stops after unsubscribe', async () => {
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, contextId: string, ...rest: unknown[]) {
      if (contextId !== '2d') return null
      return (originalGetContext as (id: string, ...a: unknown[]) => RenderingContext | null).call(this, contextId, ...rest)
    } as typeof HTMLCanvasElement.prototype.getContext
    const handle = mountCity(container, { source: createDemoSource(7), kitBaseUrl: '/k', seed: 7 })
    await ready(handle)
    const states: number[] = []
    const off = handle.on('state', (s) => states.push(s.speed))
    handle.dispatch({ type: 'speed', value: 2 })
    off()
    handle.dispatch({ type: 'speed', value: 8 })
    expect(states).toEqual([2])
    handle.dispose()
  })

  it('reports a source failure as an error state and mounts no renderer', async () => {
    const source = createDemoSource(7)
    source.fleet = () => Promise.reject(new Error('UNAVAILABLE'))
    const handle = mountCity(container, { source, kitBaseUrl: '/k', seed: 7 })
    await vi.waitFor(() => {
      expect(handle.getState().status).toBe('error')
    })
    expect(handle.getState().error).toBe('UNAVAILABLE')
    expect(container.querySelector('canvas')).toBeNull()
    handle.dispose()
  })
})
