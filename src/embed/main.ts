/** Browser entry for the host-backed city and the standalone demo. */
import { mountCity } from '../engine/index'
import { isCitySandbox } from '../engine/core/sandbox'
import { createArboraSource, createDemoSource } from '../source/index'
import { readHost } from './host'

async function main(): Promise<void> {
  const container = document.getElementById('city')
  if (!container) throw new Error('The embed page needs a city mount element.')

  const params = new URLSearchParams(window.location.search)
  const source = params.get('source')
  const host = source === 'demo' ? null : await readHost()
  if (source === 'host' && !host) {
    const error = document.createElement('p')
    error.setAttribute('role', 'alert')
    error.textContent = 'Live city unavailable. The host did not provide an Arbora connection.'
    container.replaceChildren(error)
    return
  }

  // The local sandbox (a dev build on a loopback host, `?sandbox=1`) may start paused and
  // hands the handle to the browser suite (CITY-CONTROL-R004.4, CITY-CONTROL-R004.7).
  const sandbox = isCitySandbox(params.get('sandbox') ?? undefined)
  const speed = sandbox && params.has('speed') ? Number(params.get('speed')) : undefined
  const handle = mountCity(container, {
    source: host ? createArboraSource(host.transport) : createDemoSource(),
    kitBaseUrl: host?.kitBaseUrl ?? new URL('./city-kit', window.location.href).pathname,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    sandbox,
    speed,
  })
  if (sandbox) Reflect.set(window, 'arboraCityHandle', handle)
  window.addEventListener('pagehide', event => {
    if (!event.persisted) handle.dispose()
  })
}

void main()
