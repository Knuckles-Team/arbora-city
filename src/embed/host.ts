/**
 * @file host.ts
 * @description The object a host page injects before the embed loads.
 */
import type { ArboraTransport } from '../source/transport'

export interface EmbedHost {
  transport: ArboraTransport
  kitBaseUrl: string
  capabilities?: { heartbeat: boolean }
  /** The host's light or night appearance. */
  appearance?: 'light' | 'night'
  /** True when the host shows the title itself; the page then hides its own. */
  showsTitle?: boolean
  /** The space the host covers at each edge, in CSS pixels. */
  insets?: { top?: number; right?: number; bottom?: number; left?: number }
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
  window.__arboraCityHostBuffer ??= hostOf(event)
})

/** The host an event announces: its detail, or the object the host set on the window before a plain event. */
function hostOf(event: Event): EmbedHost | null {
  return (event as CustomEvent<EmbedHost | null>).detail ?? window.arboraCityHost ?? null
}

/** Show the host's presentation: appearance, title and insets. */
function present(host: EmbedHost): void {
  const root = document.documentElement
  if (host.appearance) root.dataset.appearance = host.appearance
  else delete root.dataset.appearance
  root.toggleAttribute('data-host-title', host.showsTitle === true)
  for (const side of ['top', 'right', 'bottom', 'left'] as const) {
    const inset = host.insets?.[side] ?? 0
    root.style.setProperty(`--host-inset-${side}`, `${Number.isFinite(inset) && inset > 0 ? inset : 0}px`)
  }
}

/**
 * Apply the host's presentation now and on every later `arbora-city:host` event: a host that changes its appearance,
 * title or insets dispatches the event again.
 */
export function followHost(host: EmbedHost | null, onAppearance: (appearance: 'light' | 'night') => void): void {
  let shown: string | undefined
  const apply = (next: EmbedHost): void => {
    present(next)
    if (next.appearance && next.appearance !== shown) onAppearance(next.appearance)
    shown = next.appearance
  }
  if (host) apply(host)
  window.addEventListener('arbora-city:host', (event) => {
    const next = hostOf(event)
    if (next) apply(next)
  })
}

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
      done(hostOf(event))
    }
    const timer = setTimeout(() => {
      done(null)
    }, waitMs)
    window.addEventListener('arbora-city:host', onHost)
  })
}
