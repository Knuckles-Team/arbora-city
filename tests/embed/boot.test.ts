/**
 * @file boot.test.ts
 * @description CITY-PACKAGE-R004.3: the embed page applies the parsed query to
 * the source, the clock and the mount options.
 */
// spec: CITY-PACKAGE-R004.3
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setPinFetcher } from '../../src/engine/core/assets'
import { world } from '../../src/engine/core/sim'
import { mountCity, type CityHandle, type MountOptions } from '../../src/engine/index'
import { EmbedQueryError } from '../../src/embed/errors'
import { boot } from '../../src/embed/main'
import { loadScenario } from '../../src/embed/scenarioLoader'
import type { ScenarioDocument } from '../../src/source/index'
import { ensureBuilt } from '../support/build'

const OUTAGE: ScenarioDocument = { version: 1, id: 'outage', title: 'Outage', duration_s: 60, steps: [] }

/** A fetch that serves `scenarios/outage.json` and 404s everything else. */
const scenarioFetch: typeof fetch = (input) => {
  const url = String(input)
  if (url === 'http://localhost/scenarios/outage.json') return Promise.resolve(new Response(JSON.stringify(OUTAGE)))
  return Promise.resolve(new Response('not found', { status: 404 }))
}

describe('the embed boot', () => {
  let container: HTMLElement
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext

  beforeEach(() => {
    container = document.createElement('div')
    document.body.append(container)
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', () => undefined)
    originalGetContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, id: string, ...rest: unknown[]) {
      if (id !== '2d') return null
      return (originalGetContext as (i: string, ...a: unknown[]) => RenderingContext | null).call(this, id, ...rest)
    } as typeof HTMLCanvasElement.prototype.getContext
    setPinFetcher(() => Promise.reject(new Error('no kit in the unit suite')))
  })

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext
    vi.unstubAllGlobals()
    delete window.arboraCityHandle
    container.remove()
  })

  // spec: CITY-PACKAGE-R004.3
  it('query_reaches_source_clock_and_mount_options', async () => {
    let options: MountOptions | null = null
    const handle = (await boot({
      container,
      search: '?seed=7&scenario=outage&speed=4&time=22:00&quality=low',
      loadScenario: (ref) => loadScenario(ref, scenarioFetch, 'http://localhost/'),
      mountCity: (el, opts) => {
        options = opts
        return mountCity(el, opts)
      },
      dev: true,
    })) as CityHandle
    expect(handle).not.toBeNull()
    const mounted = options as MountOptions | null
    expect(mounted?.seed).toBe(7)
    expect(mounted?.quality).toBe('low')
    expect(mounted?.source.kind).toBe('demo')
    expect(mounted?.source.scenario?.id).toBe('outage')
    // Ready follows the worker's first world and the renderer, so wait for the state event, not a clock.
    await new Promise<void>((resolve) => {
      if (handle.getState().status === 'ready') return resolve()
      const off = handle.on('state', (state) => {
        if (state.status !== 'ready') return
        off()
        resolve()
      })
    })
    // The clock holds speed 4 at 22:00 before the first tick.
    expect(handle.getState()).toMatchObject({ seed: 7, quality: 'low', speed: 4, clock: 22 * 3600, scenario: { id: 'outage' } })
    expect(world.clock).toBe(22 * 3600)
    // The development page exposes the handle.
    expect(window.arboraCityHandle).toBe(handle)
    handle.dispose()

    // An unknown scenario refuses and mounts no city.
    const page = document.createElement('div')
    let mountedAgain = 0
    const refused = await boot({
      container: page,
      search: '?scenario=no-such-scenario',
      loadScenario: (ref) => loadScenario(ref, scenarioFetch, 'http://localhost/'),
      mountCity: (el, opts) => {
        mountedAgain++
        return mountCity(el, opts)
      },
      dev: true,
    })
    expect(refused).toBeNull()
    expect(mountedAgain).toBe(0)
    expect(page.querySelector('[role=alert]')?.getAttribute('data-code')).toBe('SCENARIO_NOT_FOUND')
    await expect(loadScenario('no-such-scenario', scenarioFetch, 'http://localhost/')).rejects.toMatchObject({
      code: 'SCENARIO_NOT_FOUND',
    })
    await expect(loadScenario('no-such-scenario', scenarioFetch, 'http://localhost/')).rejects.toBeInstanceOf(EmbedQueryError)

    // The built embed holds no `arboraCityHandle`.
    const dist = ensureBuilt()
    expect(readFileSync(join(dist, 'embed', 'arbora-city.js'), 'utf8')).not.toContain('arboraCityHandle')
  })
})
