// spec: CITY-RENDER-R001.1

/**
 * Backend selection (CITY-RENDER-R001.1): one GPU backend per mount, chosen
 * once at startup and never changed afterwards.
 *
 * `selectBackend` decides the backend the city renders on:
 *
 * - `webgpu` when `navigator.gpu` exists, `requestAdapter()` resolves non-null
 *   within 2000 ms and the adapter's `limits.maxTextureDimension2D` is at
 *   least 8192,
 * - otherwise `webgl2` when `canvas.getContext('webgl2')` succeeds,
 * - otherwise `none` (the schematic).
 *
 * The query `?renderer=webgpu` or `?renderer=webgl2` forces a backend. A
 * forced backend that is unavailable is refused with `BACKEND_UNAVAILABLE` —
 * the caller mounts the schematic instead. A forced backend never silently
 * falls back to another backend.
 */
import { WebGPURenderer } from 'three/webgpu'

/** The backend identifiers. */
export type Backend = 'webgpu' | 'webgl2' | 'none'

/** The refusal code for an unavailable forced backend. */
export const BACKEND_UNAVAILABLE = 'BACKEND_UNAVAILABLE' as const

/** The smallest `maxTextureDimension2D` an adapter may have before webgpu is off the table. */
export const MIN_MAX_TEXTURE_DIMENSION = 8192

/** The limit for the adapter to resolve within, in milliseconds. */
export const ADAPTER_TIMEOUT_MS = 2000

/** The minimal shape of a WebGPU adapter. */
export interface WebGPUAdapterLike {
  limits: { maxTextureDimension2D?: number }
}

/** The minimal shape of the WebGPU global. */
export interface GPULike {
  requestAdapter(): Promise<WebGPUAdapterLike | null>
}

export interface SelectBackendOptions {
  /** The adapter resolution limit (default 2000 ms). */
  adapterTimeoutMs?: number
  /** Injected WebGPU global (tests). */
  gpu?: GPULike | null
  /** Injected adapter promise (tests): when set, the GPU probe is never asked. */
  adapter?: WebGPUAdapterLike | null | Promise<WebGPUAdapterLike | null>
  /** Injected WebGL2 probe (tests). Defaults to `canvas.getContext('webgl2')`. */
  probeWebGL2?: (canvas: HTMLCanvasElement) => boolean
}

export interface BackendDecision {
  backend: Backend
  /** The backend the query forced, or null when the choice is automatic. */
  forced: 'webgpu' | 'webgl2' | null
  /** The refusal code when a forced backend is unavailable; otherwise null. */
  refusal: 'BACKEND_UNAVAILABLE' | null
  /** A human explanation of the choice. */
  reason: string
}

/** Parse the forced backend out of a query string like '?renderer=webgpu'. */
export function forcedBackendFromQuery(query: string): 'webgpu' | 'webgl2' | null {
  const raw = query.trim().replace(/^[?&]+/, '')
  const params = new URLSearchParams(raw)
  const value = params.get('renderer')
  return value === 'webgpu' || value === 'webgl2' ? value : null
}

type WebGpuProbe =
  | { outcome: 'capable'; reason: string }
  | { outcome: 'not-capable'; reason: string }

/**
 * Ask the WebGPU global for an adapter within the limit. Every probe path —
 * absent global, null resolution, timeout, undersized limit — is reported as
 * not-capable; the caller decides what not-capable means for the forced case.
 */
async function probeWebGPU(options: SelectBackendOptions): Promise<WebGpuProbe> {
  const gpu =
    options.gpu === undefined
      ? ((typeof navigator !== 'undefined' ? (navigator as { gpu?: GPULike | null }).gpu : undefined) ?? null)
      : options.gpu
  if (!gpu || typeof gpu.requestAdapter !== 'function') {
    return { outcome: 'not-capable', reason: 'navigator.gpu is absent' }
  }
  let raw: WebGPUAdapterLike | null
  if (options.adapter !== undefined) {
    raw = await options.adapter
  } else {
    raw = await Promise.race([
      gpu.requestAdapter(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('ADAPTER_TIMEOUT')), options.adapterTimeoutMs ?? ADAPTER_TIMEOUT_MS)),
    ]).catch(() => null)
  }
  if (raw === null) {
    return { outcome: 'not-capable', reason: 'requestAdapter() returned null (or timed out)' }
  }
  const maxTexture = raw.limits?.maxTextureDimension2D
  if (typeof maxTexture !== 'number' || maxTexture < MIN_MAX_TEXTURE_DIMENSION) {
    return { outcome: 'not-capable', reason: `maxTextureDimension2D ${maxTexture ?? 'absent'} is below ${MIN_MAX_TEXTURE_DIMENSION}` }
  }
  return { outcome: 'capable', reason: `adapter with maxTextureDimension2D ${maxTexture}` }
}

/**
 * Decide the backend once at startup. Never changes afterwards — the caller
 * records the decision and reuses it.
 */
export async function selectBackend(
  canvas: HTMLCanvasElement,
  query = '',
  options: SelectBackendOptions = {},
): Promise<BackendDecision> {
  const forced = forcedBackendFromQuery(query)
  const probeWebGL2 = options.probeWebGL2 ?? ((c: HTMLCanvasElement) => !!c.getContext('webgl2'))
  const webgl2 = probeWebGL2(canvas)

  if (forced === 'webgl2') {
    if (webgl2) {
      return { backend: 'webgl2', forced: 'webgl2', refusal: null, reason: 'forced webgl2 (context available)' }
    }
    return { backend: 'none', forced: 'webgl2', refusal: BACKEND_UNAVAILABLE, reason: 'forced webgl2 is unavailable' }
  }

  const webgpu = await probeWebGPU(options)

  if (forced === 'webgpu') {
    if (webgpu.outcome === 'capable') {
      return { backend: 'webgpu', forced: 'webgpu', refusal: null, reason: webgpu.reason }
    }
    return { backend: 'none', forced: 'webgpu', refusal: BACKEND_UNAVAILABLE, reason: `forced webgpu is unavailable: ${webgpu.reason}` }
  }

  if (webgpu.outcome === 'capable') {
    return { backend: 'webgpu', forced: null, refusal: null, reason: webgpu.reason }
  }

  if (webgl2) {
    return { backend: 'webgl2', forced: null, refusal: null, reason: `webgpu unavailable (${webgpu.reason}); webgl2 available` }
  }
  return { backend: 'none', forced: null, refusal: null, reason: `webgpu unavailable (${webgpu.reason}); no webgl2 context` }
}

/**
 * Build the renderer for the chosen backend. `webgpu` builds the WebGPU
 * renderer; `webgl2` builds it with `forceWebGL: true`. `none` is refused —
 * the schematic is the 2D renderer, not this module.
 */
export function createRenderer(canvas: HTMLCanvasElement, backend: Backend): WebGPURenderer {
  if (backend === 'none') {
    throw new Error(BACKEND_UNAVAILABLE)
  }
  return new WebGPURenderer({ canvas, forceWebGL: backend === 'webgl2' })
}
