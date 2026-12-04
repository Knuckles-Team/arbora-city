/**
 * @file backend.ts
 * @description CITY-RENDER-R001.1: the GPU backend is chosen once at startup. `selectBackend` returns `webgpu`
 * when the browser has an adapter that can hold the city's textures, `webgl2` when it has a WebGL2 context, and
 * `none` otherwise. `createRenderer` builds the one renderer class, `WebGPURenderer`, on that backend. The
 * backend never changes after startup.
 */
// spec: CITY-RENDER-R001.1
import { WebGPURenderer } from 'three/webgpu'

export type Backend = 'webgpu' | 'webgl2' | 'none'

/** Adapters answer within this time or the browser is treated as having no WebGPU. */
export const ADAPTER_TIMEOUT_MS = 2000
/** The smallest 2D texture size an adapter must support. */
export const MIN_TEXTURE_DIMENSION = 8192

/** A named refusal. */
export class BackendError extends Error {
  readonly code: 'BACKEND_UNAVAILABLE'
  readonly backend: string
  constructor(backend: string) {
    super(`BACKEND_UNAVAILABLE: ${backend}`)
    this.code = 'BACKEND_UNAVAILABLE'
    this.backend = backend
  }
}

/** What the browser offers. Tests supply stubs; the default reads the real page. */
export interface BackendEnv {
  gpu?: { requestAdapter(): Promise<{ limits: { maxTextureDimension2D: number } } | null> }
  /** True when a WebGL2 context can be made. */
  webgl2(canvas: HTMLCanvasElement): boolean
  timeoutMs?: number
}

export const browserEnv: BackendEnv = {
  gpu: typeof navigator === 'undefined' ? undefined : (navigator as unknown as { gpu?: BackendEnv['gpu'] }).gpu,
  // A context type is fixed for the life of a canvas, so a throwaway canvas answers; the real one stays free for the renderer.
  webgl2: (canvas) => {
    const probe = (canvas.ownerDocument ?? document).createElement('canvas')
    const gl = probe.getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return gl !== null
  },
}

async function hasWebgpu(env: BackendEnv): Promise<boolean> {
  if (!env.gpu) return false
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), env.timeoutMs ?? ADAPTER_TIMEOUT_MS)
  })
  try {
    const adapter = await Promise.race([env.gpu.requestAdapter().catch(() => null), timeout])
    return adapter !== null && adapter.limits.maxTextureDimension2D >= MIN_TEXTURE_DIMENSION
  } finally {
    clearTimeout(timer)
  }
}

/** The forced backend of a query (`?renderer=webgpu` or `?renderer=webgl2`), or null. */
export function forcedBackend(query: string | URLSearchParams): 'webgpu' | 'webgl2' | null {
  const value = (typeof query === 'string' ? new URLSearchParams(query) : query).get('renderer')
  return value === 'webgpu' || value === 'webgl2' ? value : null
}

/**
 * Choose the backend. A forced backend that the browser lacks refuses `BACKEND_UNAVAILABLE`, and the caller mounts
 * the schematic.
 */
export async function selectBackend(canvas: HTMLCanvasElement, query: string | URLSearchParams = '', env: BackendEnv = browserEnv): Promise<Backend> {
  const forced = forcedBackend(query)
  if (forced === 'webgpu') {
    if (await hasWebgpu(env)) return 'webgpu'
    throw new BackendError('webgpu')
  }
  if (forced === 'webgl2') {
    if (env.webgl2(canvas)) return 'webgl2'
    throw new BackendError('webgl2')
  }
  if (await hasWebgpu(env)) return 'webgpu'
  return env.webgl2(canvas) ? 'webgl2' : 'none'
}

export interface RendererOptions {
  /** Multisample the main target (the profile's `msaa`, CITY-ARCH-R016). */
  antialias: boolean
  powerPreference?: 'high-performance' | 'low-power'
  logarithmicDepthBuffer?: boolean
}

/** The backend a built renderer really runs on. */
export const backendOf = (renderer: WebGPURenderer): 'webgpu' | 'webgl2' => ((renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'webgpu' : 'webgl2')

/**
 * Build the renderer on `backend` and wait for it to be ready. `webgl2` forces the WebGL2 backend, so the choice of
 * `selectBackend` holds; `webgpu` that comes up as WebGL2 refuses `BACKEND_UNAVAILABLE` rather than change backend.
 */
export async function createRenderer(canvas: HTMLCanvasElement, backend: Backend, options: RendererOptions = { antialias: true }): Promise<WebGPURenderer> {
  if (backend === 'none') throw new BackendError('none')
  const renderer = new WebGPURenderer({ canvas, antialias: options.antialias, powerPreference: options.powerPreference ?? 'high-performance', logarithmicDepthBuffer: options.logarithmicDepthBuffer, forceWebGL: backend === 'webgl2' })
  try {
    await renderer.init()
  } catch (error) {
    // a renderer that did not come up holds a frame request of its own; release it
    renderer.dispose()
    throw error
  }
  if (backendOf(renderer) !== backend) {
    renderer.dispose()
    throw new BackendError(backend)
  }
  return renderer
}
