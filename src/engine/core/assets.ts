// @ts-nocheck
// Verified pinned asset bytes, shared between the verifier
// (components/CityPage.tsx) and the 3D renderer so each pinned file is
// fetched exactly once (CITY-KIT-R007/R016). Generated assets admitted
// in a later phase are pinned the same way and ride the same cache.

import { FileLoader } from 'three'
import { bus, makeEvent } from './events'

/** Where the shipped assets are served from; a pin path drops its first segment under it. */
export let ASSETS_BASE = '/city-assets'

/** Point the engine at the host's kit directory (no trailing slash). */
export function setAssetsBase(base: string): void {
  ASSETS_BASE = base.replace(/\/+$/, '')
}

/** Read one JSON document under the kit directory through the pin fetcher. */
export async function readAssetJson(relative: string): Promise<unknown> {
  const buf = await pinFetcher(`${ASSETS_BASE}/${relative}`)
  return JSON.parse(new TextDecoder().decode(buf)) as unknown
}

/** Reads the bytes behind one URL; the default goes through three's __loader, never a direct network call. */
export type PinFetcher = (url: string) => Promise<ArrayBuffer>

const loader = new FileLoader().setResponseType('arraybuffer')
// Default pin fetcher: use raw `fetch` so `verifyPin` receives actual byte
// buffers (three's FileLoader wraps the response in a GLTF object, which
// would make SHA-256 verification impossible — overstory-DESIGN-R016).
let pinFetcher: PinFetcher = (url) => fetch(url).then(r => r.arrayBuffer())

/** Replace how pinned bytes are read (a host with its own asset store, or a test). */
export function setPinFetcher(fetcher: PinFetcher): void {
  pinFetcher = fetcher
}

/** What the lockfile promises about one pinned file. */
export interface PinExpectation {
  bytes: number
  sha256: string
}

const verified = new Map<string, ArrayBuffer>()
/** Pins the lockfile lists that the renderer has not asked for yet: known, never fetched. */
const lazy = new Map<string, PinExpectation>()
const inFlight = new Map<string, Promise<ArrayBuffer | null>>()

/**
 * Fetch one pin, verify byte count and SHA-256 against the lockfile, and pin
 * the verified bytes so the renderer reuses them (one fetch per pin,
 * CITY-KIT-R007). One retry; a second failure emits `asset.failed`.
 */
export async function verifyPin(path: string, expected: PinExpectation): Promise<boolean> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const buf = await pinFetcher(`${ASSETS_BASE}/${path.split('/').slice(1).join('/')}`)
      if (buf.byteLength !== expected.bytes) throw new Error(`size ${buf.byteLength} != ${expected.bytes}`)
      const digest = await crypto.subtle.digest('SHA-256', buf)
      const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
      if (hash !== expected.sha256) throw new Error(`sha ${hash} != ${expected.sha256}`)
      pinBytes(path, buf)
      bus.emit(makeEvent('asset.verified', {}, `${path} verified`))
      return true
    } catch (err) {
      if (attempt === 2) bus.emit(makeEvent('asset.failed', {}, `${path}: ${String(err)}`))
    }
  }
  return false
}

/** Record a pin the lockfile lists but the page does not need yet. Nothing is fetched. */
export function registerLazyPin(path: string, expected: PinExpectation): void {
  lazy.set(path, expected)
}

/** The lazy pins not yet verified (for the page's status and tests). */
export function lazyPinPaths(): string[] {
  return [...lazy.keys()].filter((path) => !verified.has(path))
}

/**
 * The verified bytes of a pin: the startup cache, or, for a registered lazy
 * pin, a fetch and verification made now because the renderer asked. An
 * unknown or failing pin answers null; there is no unverified fallback.
 */
export function ensurePinned(path: string): Promise<ArrayBuffer | null> {
  const cached = verified.get(path)
  if (cached) return Promise.resolve(cached)
  const expected = lazy.get(path)
  if (!expected) return Promise.resolve(null)
  let pending = inFlight.get(path)
  if (!pending) {
    pending = verifyPin(path, expected)
      .then((ok) => (ok ? (verified.get(path) ?? null) : null))
      .finally(() => inFlight.delete(path))
    inFlight.set(path, pending)
  }
  return pending
}

export function pinBytes(path: string, buf: ArrayBuffer): void {
  verified.set(path, buf)
}

export function pinnedBytes(path: string): ArrayBuffer | null {
  return verified.get(path) ?? null
}

/** Test seam. */
export function clearPins(): void {
  verified.clear()
  lazy.clear()
  inFlight.clear()
}
