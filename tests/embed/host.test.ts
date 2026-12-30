/**
 * @file host.test.ts
 * @description `readHost`: the object injected at load, the window event that
 * carries it, and the buffer for an event that lands while the embed's module
 * graph is still evaluating (CITY-PACKAGE-R001.5). The third e2e run of
 * `embed.browser.ts` dispatches the event 500 ms after navigation; on a slow
 * module graph that event used to land before `readHost` registered its
 * listener and the page fell back to the demo. The buffer closes that gap:
 * index.html loads `host-buffer.js` as a classic script ahead of the bundle,
 * so the listener is in place during document parse, and `readHost` drains
 * the buffer before it waits for a fresh event.
 */
// spec: CITY-PACKAGE-R001.5
import { describe, expect, it, vi } from 'vitest'

interface StubHost {
  transport: { invoke: (op: string) => Promise<unknown> }
  kitBaseUrl: string
}

const stubHost = (): StubHost => ({
  transport: { invoke: async () => ({ servers: [], next_cursor: null }) },
  kitBaseUrl: '/city-kit',
})

/** A fresh host.ts per test: the event buffer is window state, cleared here. */
async function freshReadHost(): Promise<(waitMs?: number) => Promise<StubHost | null>> {
  vi.resetModules()
  delete window.__arboraCityHostBuffer
  const mod = await import('../../src/embed/host')
  return mod.readHost as unknown as (waitMs?: number) => Promise<StubHost | null>
}

const setInjected = (host: StubHost | undefined): void => {
  ;(window as unknown as { arboraCityHost?: StubHost }).arboraCityHost = host
}

const dispatchHost = (host: StubHost): void => {
  window.dispatchEvent(new CustomEvent('arbora-city:host', { detail: host }))
}

describe('readHost', () => {
  it('returns the object injected at load', async () => {
    const host = stubHost()
    setInjected(host)
    const readHost = await freshReadHost()
    await expect(readHost()).resolves.toBe(host)
    setInjected(undefined)
  })

  it('buffers a host event that landed before readHost was called', async () => {
    // The event lands while the module graph is still evaluating: the module's
    // own listener catches it, and readHost drains the buffer when boot calls it.
    const readHost = await freshReadHost()
    const host = stubHost()
    dispatchHost(host)
    await expect(readHost()).resolves.toBe(host)
  })

  it('still waits for an event that arrives after the call', async () => {
    const readHost = await freshReadHost()
    const host = stubHost()
    const pending = readHost()
    setTimeout(() => dispatchHost(host), 50)
    await expect(pending).resolves.toBe(host)
  })

  it('gives up after the wait without an event', async () => {
    const readHost = await freshReadHost()
    await expect(readHost(50)).resolves.toBeNull()
  })

  it('prefers the injected object over a buffered event', async () => {
    const readHost = await freshReadHost()
    const buffered = stubHost()
    dispatchHost(buffered)
    const injected = stubHost()
    setInjected(injected)
    await expect(readHost()).resolves.toBe(injected)
    setInjected(undefined)
  })
})
