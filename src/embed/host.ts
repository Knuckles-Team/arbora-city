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
  }
}

/** The host object, or null after `waitMs` without one (the `arbora-city:host` window event carries it). */
export function readHost(waitMs = 2000): Promise<EmbedHost | null> {
  if (window.arboraCityHost) return Promise.resolve(window.arboraCityHost)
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
