/**
 * @file upstream.ts
 * @description The one table that names every upstream WebAssembly module the
 * engine ships (CITY-ARCH-R020.1). The build copies each module's single
 * `.wasm` file next to the package; the loader checks it against the lock.
 */

/** The upstream runtime engines, by our own id. */
export type UpstreamId = 'jolt' | 'recast'

/** Which build of a module ran: the single-thread one, or the threaded one in a cross-origin isolated page. */
export type UpstreamVariant = 'single' | 'threaded'

/** The worker pool of the threaded Jolt build (`packages/jolt-wasm/patches/0004`). */
export const JOLT_POOL_THREADS = 4

/** One shipped upstream module: its package, exact version, factory entry and licence. */
export interface UpstreamModule {
  readonly id: UpstreamId
  readonly npm: string
  readonly version: string
  readonly entry: string
  readonly licence: string
}

/** One line of `dist/upstream/upstream.lock.json`, written by `scripts/copy-upstream.mjs`. */
export interface UpstreamLockEntry {
  readonly id: UpstreamId
  readonly version: string
  readonly file: string
  readonly sha256: string
  readonly bytes: number
  readonly brotliBytes: number
  /** Absent means `single`. */
  readonly variant?: UpstreamVariant
}

// spec: CITY-ARCH-R020.1
export const UPSTREAM_MODULES: Readonly<Record<UpstreamId, UpstreamModule>> = Object.freeze({
  jolt: Object.freeze({ id: 'jolt', npm: 'jolt-physics', version: '1.0.0', entry: 'jolt-physics/wasm', licence: 'MIT' }),
  recast: Object.freeze({
    id: 'recast',
    npm: 'recast-navigation',
    version: '0.44.0',
    entry: '@recast-navigation/wasm/wasm',
    licence: 'MIT AND Zlib',
  }),
})
