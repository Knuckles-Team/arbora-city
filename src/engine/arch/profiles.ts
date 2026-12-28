/**
 * @file profiles.ts
 * @description CITY-ARCH-R016 and CITY-PERF-R014.1: the four device profiles and one test profile carry every
 * budget, including the upstream engine budgets. `selectProfile(env)` picks one from the device; the host option
 * and the `?profile=` query override it.
 */
// spec: CITY-ARCH-R016
// spec: CITY-PERF-R014.1
import { ADAPTER_TIMEOUT_MS, browserEnv } from '../render/backend'

export type ProfileName = 'phone' | 'phone-native' | 'laptop' | 'desktop' | 'software'
export type QualityTier = 'low' | 'medium' | 'high'

/** The upstream engine budgets of one profile (CITY-PERF-R014.1). */
export interface UpstreamBudget {
  /** Brotli size of both engines' wasm, inside the initial download. */
  readonly wasmBrotliKiB: number
  /** The time to load and start an engine. */
  readonly startMs: number
  readonly wasmMemoryMiB: number
  /** The p95 of 3 substeps with the profile's bodies, 1 character and its vehicles. */
  readonly physicsTickMs: number
  /** The p95 of one crowd update at `crowdAgents`. */
  readonly crowdTickMs: number
  readonly crowdAgents: number
  readonly navTileBuildMs: number
}

export interface Profile {
  readonly name: ProfileName
  readonly backend: 'webgl2' | 'webgpu'
  /** The frame time bound and which percentile it applies to. */
  readonly frameMs: { readonly percentile: 50 | 95; readonly value: number }
  readonly drawCalls: number
  readonly visibleTriangles: number
  readonly heapMiB: number
  readonly gpuMiB: number
  /** Compressed initial download; only the phone sets one. */
  readonly initialDownloadMiB?: number
  readonly renderScale: number
  /** Multisample anti-aliasing of the main target: on for every real device, off for the software-GL test profile. */
  readonly msaa: boolean
  readonly tier: QualityTier
  readonly upstream: UpstreamBudget
}

const deep = <T extends object>(o: T): Readonly<T> => {
  for (const v of Object.values(o)) if (v && typeof v === 'object') deep(v)
  return Object.freeze(o)
}

export const PROFILES: Readonly<Record<ProfileName, Profile>> = deep({
  phone: {
    name: 'phone',
    backend: 'webgl2',
    frameMs: { percentile: 95, value: 33.4 },
    drawCalls: 150,
    visibleTriangles: 250_000,
    heapMiB: 180,
    gpuMiB: 128,
    initialDownloadMiB: 5,
    renderScale: 0.75,
    msaa: true,
    tier: 'low',
    upstream: { wasmBrotliKiB: 1536, startMs: 600, wasmMemoryMiB: 96, physicsTickMs: 6.0, crowdTickMs: 4.0, crowdAgents: 500, navTileBuildMs: 1000 },
  },
  // The native-host profile: a 2022-or-later phone whose host web view offers WebGPU and serves the page
  // cross-origin isolated (the Understory phone surface). The numbers are declared and unmeasured until the
  // perf lane runs them on such a phone; WebKit runs no threaded build, so an iPhone holds the city budget on
  // the single-thread path of CITY-ARCH-R020.9.
  'phone-native': {
    name: 'phone-native',
    backend: 'webgpu',
    frameMs: { percentile: 95, value: 16.7 },
    drawCalls: 300,
    visibleTriangles: 600_000,
    heapMiB: 320,
    gpuMiB: 384,
    initialDownloadMiB: 12,
    renderScale: 1,
    msaa: true,
    tier: 'medium',
    upstream: { wasmBrotliKiB: 1536, startMs: 400, wasmMemoryMiB: 128, physicsTickMs: 2.5, crowdTickMs: 3.0, crowdAgents: 1000, navTileBuildMs: 500 },
  },
  laptop: {
    name: 'laptop',
    backend: 'webgl2',
    frameMs: { percentile: 50, value: 8.3 },
    drawCalls: 300,
    visibleTriangles: 1_000_000,
    heapMiB: 384,
    gpuMiB: 512,
    renderScale: 1,
    msaa: true,
    tier: 'medium',
    upstream: { wasmBrotliKiB: 1536, startMs: 250, wasmMemoryMiB: 160, physicsTickMs: 2.0, crowdTickMs: 3.0, crowdAgents: 1400, navTileBuildMs: 250 },
  },
  desktop: {
    name: 'desktop',
    backend: 'webgl2',
    frameMs: { percentile: 50, value: 8.3 },
    drawCalls: 500,
    visibleTriangles: 3_000_000,
    heapMiB: 768,
    gpuMiB: 1024,
    renderScale: 1,
    msaa: true,
    tier: 'high',
    upstream: { wasmBrotliKiB: 1536, startMs: 200, wasmMemoryMiB: 256, physicsTickMs: 2.0, crowdTickMs: 3.0, crowdAgents: 2000, navTileBuildMs: 200 },
  },
  // The profile CI browsers select (software GL, no GPU): the laptop numbers without the multisample target,
  // which triples software frame time.
  software: {
    name: 'software',
    backend: 'webgl2',
    frameMs: { percentile: 50, value: 8.3 },
    drawCalls: 300,
    visibleTriangles: 1_000_000,
    heapMiB: 384,
    gpuMiB: 512,
    renderScale: 1,
    msaa: false,
    tier: 'medium',
    upstream: { wasmBrotliKiB: 1536, startMs: 250, wasmMemoryMiB: 160, physicsTickMs: 2.0, crowdTickMs: 3.0, crowdAgents: 1400, navTileBuildMs: 250 },
  },
} satisfies Record<ProfileName, Profile>)

/** What `selectProfile` reads from the device. */
export interface ProfileEnv {
  /** `matchMedia('(pointer: coarse)').matches`. */
  coarsePointer: boolean
  /** The shorter screen side in CSS pixels. */
  shorterSideCssPx: number
  /** The adapter's `maxTextureDimension2D`. */
  maxTextureDimension2D: number
  /** The page is cross-origin isolated (`crossOriginIsolated`). */
  crossOriginIsolated: boolean
  /** A WebGPU adapter answered the page's `requestAdapter` (see `probeWebgpuAdapter`). */
  webgpuAdapter: boolean
  /** The GL renderer string names a software rasteriser (SwiftShader, llvmpipe); the CI browsers do. */
  softwareRenderer?: boolean
  /** `MountOptions.profile`. */
  option?: ProfileName
  /** The page query, such as `location.search`; `?profile=` overrides the device. */
  search?: string
}

const isProfile = (v: unknown): v is ProfileName =>
  v === 'phone' || v === 'phone-native' || v === 'laptop' || v === 'desktop' || v === 'software'

/** The profile of a device: the option or `?profile=` first, then `phone-native`, `phone`, `desktop`, else `laptop`. */
export function selectProfile(env: ProfileEnv): Profile {
  const asked = new URLSearchParams(env.search ?? '').get('profile')
  if (isProfile(asked)) return PROFILES[asked]
  if (env.option && isProfile(env.option)) return PROFILES[env.option]
  if (env.softwareRenderer) return PROFILES.software
  if (env.coarsePointer && env.shorterSideCssPx <= 1024) {
    // The native-host profile: a phone whose host web view offers WebGPU on a cross-origin isolated page.
    if (env.crossOriginIsolated && env.webgpuAdapter) return PROFILES['phone-native']
    return PROFILES.phone
  }
  if (!env.coarsePointer && env.maxTextureDimension2D >= 16384) return PROFILES.desktop
  return PROFILES.laptop
}

/**
 * True when the page's WebGPU adapter answers: `requestAdapter` resolves to an adapter within the adapter
 * timeout (CITY-ARCH-R016's `phone-native` condition). A missing API, a refusal or a hung adapter answers
 * "no", and the device keeps the `phone` profile.
 */
export async function probeWebgpuAdapter(): Promise<boolean> {
  const gpu = browserEnv.gpu
  if (!gpu) return false
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), ADAPTER_TIMEOUT_MS)
  })
  try {
    return (await Promise.race([gpu.requestAdapter().catch(() => null), timeout])) !== null
  } finally {
    clearTimeout(timer)
  }
}

const ORDER: readonly QualityTier[] = ['low', 'medium', 'high']

/** The highest tier the tier controller may use: `low` on `phone`, `medium` on `phone-native`, else the top. */
export function tierCeiling(profile: Profile): QualityTier {
  if (profile.name === 'phone') return 'low'
  if (profile.name === 'phone-native') return 'medium'
  return ORDER[ORDER.length - 1]
}

/**
 * The raster scale seam: the city scene runs the renderer at the profile's `renderScale`,
 * so the budget table is read and the scale is never a hardcoded number (CITY-ARCH-R016).
 */
export function applyRasterScale(renderer: { setPixelRatio(ratio: number): void }, profile: Profile): void {
  renderer.setPixelRatio(profile.renderScale)
}

/** True when the browser's WebGL2 renderer is a software rasteriser; reads a throwaway context. */
export function detectSoftwareRenderer(): boolean {
  if (typeof document === 'undefined') return false
  const gl = document.createElement('canvas').getContext('webgl2')
  const info = gl?.getExtension('WEBGL_debug_renderer_info')
  const name = gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return /swiftshader|llvmpipe|software/i.test(name)
}
