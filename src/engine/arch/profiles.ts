/**
 * @file profiles.ts
 * @description CITY-ARCH-R016 and CITY-PERF-R014.1: the three device profiles and every budget they carry,
 * including the upstream engine budgets. `selectProfile(env)` picks one from the device; the host option and the
 * `?profile=` query override it.
 */
// spec: CITY-ARCH-R016
// spec: CITY-PERF-R014.1
export type ProfileName = 'phone' | 'laptop' | 'desktop'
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
    tier: 'low',
    upstream: { wasmBrotliKiB: 1536, startMs: 600, wasmMemoryMiB: 96, physicsTickMs: 6.0, crowdTickMs: 4.0, crowdAgents: 500, navTileBuildMs: 1000 },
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
    tier: 'medium',
    upstream: { wasmBrotliKiB: 1536, startMs: 250, wasmMemoryMiB: 160, physicsTickMs: 2.0, crowdTickMs: 3.0, crowdAgents: 2000, navTileBuildMs: 250 },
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
    tier: 'high',
    upstream: { wasmBrotliKiB: 1536, startMs: 200, wasmMemoryMiB: 256, physicsTickMs: 2.0, crowdTickMs: 3.0, crowdAgents: 2000, navTileBuildMs: 200 },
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
  /** `MountOptions.profile`. */
  option?: ProfileName
  /** The page query, such as `location.search`; `?profile=` overrides the device. */
  search?: string
}

const isProfile = (v: unknown): v is ProfileName => v === 'phone' || v === 'laptop' || v === 'desktop'

/** The profile of a device: the option or `?profile=` first, then `phone`, `desktop`, else `laptop`. */
export function selectProfile(env: ProfileEnv): Profile {
  const asked = new URLSearchParams(env.search ?? '').get('profile')
  if (isProfile(asked)) return PROFILES[asked]
  if (env.option && isProfile(env.option)) return PROFILES[env.option]
  if (env.coarsePointer && env.shorterSideCssPx <= 1024) return PROFILES.phone
  if (!env.coarsePointer && env.maxTextureDimension2D >= 16384) return PROFILES.desktop
  return PROFILES.laptop
}

const ORDER: readonly QualityTier[] = ['low', 'medium', 'high']

/** The highest tier the tier controller may use: on `phone` it never rises above `low`. */
export function tierCeiling(profile: Profile): QualityTier {
  return profile.name === 'phone' ? 'low' : ORDER[ORDER.length - 1]
}
