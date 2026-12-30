/**
 * @file host.ts
 * @description The object a host page injects before the embed loads.
 */
import type { ArboraTransport } from '../source/transport'

export interface EmbedHost {
  transport: ArboraTransport
  kitBaseUrl: string
  capabilities?: { heartbeat: boolean }
}

declare global {
  interface Window {
    arboraCityHost?: EmbedHost
    /** The first `arbora-city:host` event seen so far; host-buffer.ts fills it during document parse. */
    __arboraCityHostBuffer?: EmbedHost | null
  }
}

// spec: CITY-PACKAGE-R001.5 -- a host event that lands while the embed's module
// graph evaluates must not be lost. The page loads host-buffer.js as a classic
// script ahead of the bundle, so the listener is in place during document
// parse; this module's own listener covers contexts without that page (tests),
// and readHost drains the buffer before it waits for a fresh event.
window.addEventListener('arbora-city:host', (event: Event): void => {
  window.__arboraCityHostBuffer ??= (event as CustomEvent<EmbedHost>).detail
})

/** The host object, or null after `waitMs` without one (the `arbora-city:host` window event carries it). */
export function readHost(waitMs = 2000): Promise<EmbedHost | null> {
  if (window.arboraCityHost) return Promise.resolve(window.arboraCityHost)
  if (window.__arboraCityHostBuffer) return Promise.resolve(window.__arboraCityHostBuffer)
  return new Promise((resolve) => {
    const done = (host: EmbedHost | null): void => {
      clearTimeout(timer)
      window.removeEventListener('arbora-city:host', onHost)
      resolve(host)
    }
    const onHost = (event: Event): void => {
      done((event as CustomEvent<EmbedHost>).detail)
    }
    const timer = setTimeout(() => {
      done(null)
    }, waitMs)
    window.addEventListener('arbora-city:host', onHost)
  })
}
