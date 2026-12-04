/**
 * @file wasm.ts
 * @description The one loader for WebAssembly modules (CITY-ARCH-R018,
 * CITY-ARCH-R020.2, CITY-ARCH-R020.5). `loadKernel` starts our own numeric
 * kernels; `loadUpstream` starts the pinned upstream engines after it checks
 * their bytes against the build lock. Each module starts at most once per
 * worker or process. A missing or altered module refuses `KERNEL_UNAVAILABLE`
 * and nothing substitutes for it.
 *
 * This is the one engine file that reads files and fetches (the `networkFree`
 * block exempts it): browsers fetch `<kitBaseUrl>/...`, Node reads `dist/...`.
 */
import { init as initRecast } from 'recast-navigation'
import createRecastModule from '@recast-navigation/wasm/wasm'
import { JOLT_POOL_THREADS, UPSTREAM_MODULES, type UpstreamId, type UpstreamLockEntry, type UpstreamVariant } from './upstream'

/** Why a module could not start. */
export type KernelRefusalReason = 'fetch' | 'digest' | 'instantiate' | 'memory'

/** The typed refusal of `loadUpstream` and `loadKernel`. */
export class KernelUnavailableError extends Error {
  readonly code = 'KERNEL_UNAVAILABLE'
  readonly detail: { id: string; reason: KernelRefusalReason }
  constructor(detail: { id: string; reason: KernelRefusalReason }) {
    super(`KERNEL_UNAVAILABLE: ${detail.id} (${detail.reason})`)
    this.detail = detail
    this.name = 'KernelUnavailableError'
  }
}

/** Where the files come from and the memory ceiling (`wasmMemoryMiB` of `CITY-PERF-R014.1`). */
export interface WasmConfig {
  /** Browser: the base URL that holds `upstream/` and `planet-engine/`. */
  kitBaseUrl: string
  /** Node: the directory that holds `upstream/` and `planet-engine/` (the package `dist/`). */
  distDir: string
  /** Linear memory ceiling after start, in MiB. The `laptop` profile value until the profile is wired in. */
  wasmMemoryMiB: number
  /** The fetch to use in the browser; a test passes a spy. */
  fetchImpl?: typeof fetch
  /** Job threads the profile asks of Jolt (CITY-ARCH-R020.9); 0 asks for none, so the single-thread module runs. */
  jobThreads?: number
  /** Whether the page may create shared memory; defaults to `crossOriginIsolated`. A test overrides it. */
  isolated?: boolean
}

const MIB = 1024 * 1024
let config: WasmConfig = { kitBaseUrl: './city-kit', distDir: 'dist', wasmMemoryMiB: 160 }

/** A started kernel: its exports, memory and name. */
export interface KernelInstance {
  readonly name: string
  readonly exports: WebAssembly.Exports
  readonly memory: WebAssembly.Memory
}

/** A started upstream engine. The handle is opaque: only its adapter reads it. */
export interface UpstreamInstance {
  readonly id: UpstreamId
  readonly handle: unknown
  /** Linear memory in bytes right after start. */
  readonly memoryBytes: number
  /** Which module ran: the single-thread module everywhere by default, the threaded one in an isolated page (CITY-ARCH-R020.9). */
  readonly variant: UpstreamVariant
  /** Job threads the started module can use; 0 for the single-thread module. */
  readonly threads: number
}

const kernels = new Map<string, Promise<KernelInstance>>()
const upstreams = new Map<UpstreamId, Promise<UpstreamInstance>>()
const refusals = new Map<UpstreamId, KernelUnavailableError>()
let lock: Promise<UpstreamLockEntry[]> | undefined

/** Set the sources and the ceiling. Call before the first load in a worker. */
export const configureWasm = (next: Partial<WasmConfig>): void => {
  config = { ...config, ...next }
}

/** Forget every started module (tests only; a real worker never does). */
export const resetWasmForTests = (): void => {
  kernels.clear()
  upstreams.clear()
  refusals.clear()
  lock = undefined
}

/** The refusals of every upstream engine that failed to start, for the performance HUD. */
export const upstreamRefusals = (): ReadonlyMap<UpstreamId, KernelUnavailableError> => refusals

const isNode = (): boolean => typeof process !== 'undefined' && !!process.versions?.node && typeof window === 'undefined'

const readBytes = async (relative: string, id: string): Promise<Uint8Array> => {
  try {
    if (isNode()) {
      const specifier = 'node:fs/promises'
      const { readFile } = (await import(/* @vite-ignore */ specifier)) as typeof import('node:fs/promises')
      const sep = config.distDir.endsWith('/') ? '' : '/'
      return new Uint8Array(await readFile(`${config.distDir}${sep}${relative}`))
    }
    const base = config.kitBaseUrl.replace(/\/+$/, '')
    const response = await (config.fetchImpl ?? fetch)(`${base}/${relative}`)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return new Uint8Array(await response.arrayBuffer())
  } catch {
    throw new KernelUnavailableError({ id, reason: 'fetch' })
  }
}

const sha256Hex = async (bytes: Uint8Array): Promise<string> => {
  const digest = await crypto.subtle.digest('SHA-256', bytes as BufferSource)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

const readLock = (): Promise<UpstreamLockEntry[]> => {
  lock ??= readBytes('upstream/upstream.lock.json', 'lock').then((bytes) => JSON.parse(new TextDecoder().decode(bytes)) as UpstreamLockEntry[])
  return lock
}

/**
 * Start one numeric kernel once and return the same instance to later calls.
 * @spec CITY-ARCH-R018
 */
// spec: CITY-ARCH-R018
export const loadKernel = (name: string): Promise<KernelInstance> => {
  let started = kernels.get(name)
  if (!started) {
    started = (async () => {
      const bytes = await readBytes(`planet-engine/${name}.wasm`, name)
      try {
        const { instance } = await WebAssembly.instantiate(bytes as BufferSource, {})
        return { name, exports: instance.exports, memory: instance.exports.memory as WebAssembly.Memory }
      } catch {
        throw new KernelUnavailableError({ id: name, reason: 'instantiate' })
      }
    })()
    kernels.set(name, started)
  }
  return started
}

/**
 * One bulk kernel call: write `input` into the kernel's memory, call the export once with
 * `(inPtr, inLength, outPtr)` and read `outLength` floats back. No call crosses per element.
 * @spec CITY-ARCH-R018
 */
export const callKernel = (kernel: KernelInstance, fn: string, input: Float32Array, outLength: number): Float32Array => {
  const exp = kernel.exports
  const alloc = exp.alloc as ((bytes: number) => number) | undefined
  const heapBase = exp.__heap_base as WebAssembly.Global | undefined
  const inPtr = alloc ? alloc(input.byteLength) : heapBase ? Number(heapBase.value) : 1024
  const outPtr = alloc ? alloc(outLength * 4) : (heapBase ? Number(heapBase.value) : 1024) + input.byteLength
  new Float32Array(kernel.memory.buffer, inPtr, input.length).set(input)
  ;(exp[fn] as (a: number, b: number, c: number) => void)(inPtr, input.length, outPtr)
  return new Float32Array(kernel.memory.buffer, outPtr, outLength).slice()
}

/** What an adapter registers so the loader can start its engine from checked bytes. */
export interface UpstreamStarter {
  /** Start the engine through its own factory, handing it `instantiateWasm` over the checked bytes. */
  start(bytes: Uint8Array, hooks: { onMemory(memory: WebAssembly.Memory): void }, variant: UpstreamVariant): Promise<unknown>
}
const starters = new Map<UpstreamId, UpstreamStarter>()

/** The adapter of an engine registers its starter on import. */
export const registerUpstreamStarter = (id: UpstreamId, starter: UpstreamStarter): void => {
  starters.set(id, starter)
}

/** An Emscripten `instantiateWasm` hook over checked bytes that also reports the memory. */
export const instantiateChecked = (bytes: Uint8Array, onMemory: (memory: WebAssembly.Memory) => void) =>
  (imports: WebAssembly.Imports, receive: (instance: WebAssembly.Instance, module: WebAssembly.Module) => void): Record<string, never> => {
    void WebAssembly.instantiate(bytes as BufferSource, imports).then((result) => {
      // Emscripten may minify the export name or import the memory instead; find it by type.
      const memory =
        Object.values(result.instance.exports).find((v): v is WebAssembly.Memory => v instanceof WebAssembly.Memory) ??
        Object.values(imports).flatMap((ns) => Object.values(ns)).find((v): v is WebAssembly.Memory => v instanceof WebAssembly.Memory)
      if (memory) onMemory(memory)
      receive(result.instance, result.module)
    })
    return {}
  }

const startRecast: UpstreamStarter = {
  async start(bytes, hooks) {
    await initRecast(((arg?: object) =>
      (createRecastModule as unknown as (a: object) => Promise<{ HEAPU8?: Uint8Array; wasmMemory?: WebAssembly.Memory }>)({
        ...arg,
        instantiateWasm: instantiateChecked(bytes, hooks.onMemory),
      })) as unknown as Parameters<typeof initRecast>[0])
    return true
  },
}
starters.set('recast', startRecast)

/**
 * Start one upstream module once per worker or process, after the digest of its bytes matches the lock.
 * @spec CITY-ARCH-R020.2, CITY-ARCH-R020.5
 */
// spec: CITY-ARCH-R020.2, CITY-ARCH-R020.5
export const loadUpstream = (id: UpstreamId): Promise<UpstreamInstance> => {
  let started = upstreams.get(id)
  if (!started) {
    started = (async (): Promise<UpstreamInstance> => {
      // The adapter module loads while the bytes are fetched and hashed, so the start does not wait for it twice.
      const adapter = id === 'jolt' && !starters.has('jolt') ? import('../physics/jolt/factory') : undefined
      adapter?.catch(() => undefined)
      const entries = await readLock().catch(() => {
        throw new KernelUnavailableError({ id, reason: 'fetch' })
      })
      const entryOf = (variant: UpstreamVariant): UpstreamLockEntry | undefined =>
        entries.find((e) => e.id === id && e.version === UPSTREAM_MODULES[id].version && (e.variant ?? 'single') === variant)
      if (!entryOf('single')) throw new KernelUnavailableError({ id, reason: 'fetch' })
      if (adapter) await adapter
      const starter = starters.get(id)
      if (!starter) throw new KernelUnavailableError({ id, reason: 'instantiate' })
      // The variant is chosen once, here: the threaded module only when the page is isolated, the profile asks for
      // job threads and the lock lists it; the single-thread module otherwise, and after a threaded start fails.
      const wantThreads = id === 'jolt' && (config.jobThreads ?? 0) > 0 && (config.isolated ?? globalThis.crossOriginIsolated === true) && !!entryOf('threaded')
      const attempts: UpstreamVariant[] = wantThreads ? ['threaded', 'single'] : ['single']
      let last: KernelUnavailableError | undefined
      for (const variant of attempts) {
        const entry = entryOf(variant) as UpstreamLockEntry
        const bytes = await readBytes(`upstream/${id}/${entry.file}`, id)
        if ((await sha256Hex(bytes)) !== entry.sha256) throw new KernelUnavailableError({ id, reason: 'digest' })
        let memory: WebAssembly.Memory | undefined
        let handle: unknown
        try {
          handle = await starter.start(bytes, { onMemory: (m) => (memory = m) }, variant)
        } catch (error) {
          if (typeof process !== 'undefined' && process.env?.CITY_DEBUG_WASM) console.error(error)
          last = new KernelUnavailableError({ id, reason: 'instantiate' })
          continue
        }
        const memoryBytes = memory?.buffer.byteLength ?? 0
        if (memoryBytes > config.wasmMemoryMiB * MIB) throw new KernelUnavailableError({ id, reason: 'memory' })
        return { id, handle, memoryBytes, variant, threads: variant === 'threaded' ? JOLT_POOL_THREADS : 0 }
      }
      throw last as KernelUnavailableError
    })().catch((error: unknown) => {
      if (error instanceof KernelUnavailableError) refusals.set(id, error)
      throw error
    })
    upstreams.set(id, started)
  }
  return started
}

/** The mode changes a missing engine refuses (CITY-ARCH-R020.5). */
export type ModeAction = 'ZoomIn' | 'EnterVehicle' | 'planTrip'
export type ModeRefusalCode = 'PHYSICS_UNAVAILABLE' | 'NAV_UNAVAILABLE'

// spec: CITY-ARCH-R020.5
/**
 * The typed refusal of a mode change when an engine did not start, or `undefined` when it may go ahead.
 * Without `jolt` the runtime keeps the `Overview` camera and refuses `ZoomIn` to `Street` and `EnterVehicle`;
 * without `recast` trips refuse. No TypeScript solver or path finder runs in place of a refused module.
 */
export const modeRefusal = (action: ModeAction, refused: ReadonlyArray<{ readonly id: string }>): ModeRefusalCode | undefined => {
  const has = (id: UpstreamId): boolean => refused.some((r) => r.id === id)
  if ((action === 'ZoomIn' || action === 'EnterVehicle') && has('jolt')) return 'PHYSICS_UNAVAILABLE'
  if (action === 'planTrip' && has('recast')) return 'NAV_UNAVAILABLE'
  return undefined
}
