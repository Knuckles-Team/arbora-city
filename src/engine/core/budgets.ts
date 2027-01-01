/**
 * @file budgets.ts
 * @description The city's performance and asset-QA budgets, as data
 * (CITY-KIT-R007/R028). The asset-QA tests (R028 assetQa) and the scene
 * measurement tests (R028 perfBudget) read this one table rather than
 * carrying their own copies, so the budgets a locked asset must clear and the
 * budgets the scene must hold are stated once and stay in agreement.
 */

/**
 * The budget table. `asset*` are the per-locked-GLB QA budgets a pinned
 * asset must clear before it enters the lock (R013/R024); the rest are the
 * scene performance budgets checked against the bundled snapshot (R028).
 */
export const BUDGETS = {
  // Asset QA: per locked GLB (triangles, material count, texture size).
  assetTriangles: 4000,
  assetMaterials: 16,
  assetTexturePx: 2048,
  // Performance: the scene over the bundled snapshot.
  trianglesPerBuilding: 4000,
  drawCallsPerDistrict: 150,
  // Compiled programs: the measured count is 59 on the software profile (chromium, seed 42, low
  // tier); the headroom covers the effect chains of higher tiers and backend differences
  // (CITY-RENDER-R001.5).
  programs: 96,
  // Per-pass millisecond budgets (CITY-PERF-R010.1): the integrated-graphics reference at
  // 1920 by 1080, tier `medium`. The eight sum to 8.3 ms, the 120 fps frame target.
  passBudgetsMs: {
    shadow: 1.2,
    opaque: 3.6,
    water: 0.8,
    skyFog: 0.3,
    transparent: 0.6,
    post: 0.5,
    ui: 0.3,
    headroom: 1.0,
  },
  textureMemoryMB: 32,
  fpsIntegrated: 60,
  fpsMobile: 30,
  // Load (R016 amended 2026-11-25): the full pinned set — character pins
  // plus the original city kit — totals under 8 MB (one streamed chunk).
  initialLoadBytes: 8 * 1024 * 1024,
  chunkBytes: 200 * 1024,
  chunkDrawCalls: 50,
  chunkMemoryMB: 8,
} as const

export type Budgets = typeof BUDGETS

/** The measured cost of one streamed chunk (R028, R041). */
export interface ChunkCost {
  /** The serialized payload size: what the chunk costs on the wire. */
  bytes: number
  /** Instanced draw calls: one per archetype family, plus roads and decor. */
  drawCalls: number
  /** Instance matrices (64 B each) plus the road ribbon vertices, in MB. */
  memoryMB: number
}

/** Measure a chunk from its real payload. The instanced layout fixes draw calls per family. */
export function chunkCost(chunk: { buildings: { archetype: { family: string } }[]; roads: unknown[] }): ChunkCost {
  const bytes = new TextEncoder().encode(JSON.stringify(chunk)).length
  const families = new Set(chunk.buildings.map((b) => b.archetype.family))
  const matrices = chunk.buildings.length * 64
  const ribbons = chunk.roads.length * 4 * 12 * 2
  return { bytes, drawCalls: families.size + 2, memoryMB: (matrices + ribbons) / (1024 * 1024) }
}

/** The chunk gate: the budgets a streamed chunk must hold. Returns the broken budgets, empty when it passes. */
export function chunkBreaches(cost: ChunkCost): string[] {
  const out: string[] = []
  if (cost.bytes > BUDGETS.chunkBytes) out.push('chunkBytes')
  if (cost.drawCalls > BUDGETS.chunkDrawCalls) out.push('chunkDrawCalls')
  if (cost.memoryMB > BUDGETS.chunkMemoryMB) out.push('chunkMemoryMB')
  return out
}

// part of the open row CITY-RENDER-R001.5
/** The program gate: the broken budgets of the measured compiled-program count, empty when it passes. */
export function programBreaches(count: number): string[] {
  return count > BUDGETS.programs ? ['programs'] : []
}

// spec: CITY-PERF-R019.1 -- the planet frame's shares: one share per pass,
// the shares add up to the frame target, and 4K upscaled doubles each.
/** The pass names of the planet frame: every one carries a share of the frame. */
export const PLANET_PASSES = [
  'ground-generation',
  'ground-splats-light',
  'far-field',
  'air',
  'clouds',
  'plants',
  'water-drawing',
  'water-window',
  'city-people-animals',
  'small-layers',
  'upscaler-interface',
] as const

/**
 * The planet frame's shares at 1440 output lines, in ms (CITY-PERF-R019.1):
 * the reference scene of the river valley at dusk. They sum to the 8.33 ms
 * frame target, margin included.
 */
const PLANET_SHARES_1440_MS: Readonly<Record<string, number>> = {
  'ground-generation': 0.8,
  'ground-splats-light': 2.4,
  'far-field': 0.3,
  air: 0.5,
  clouds: 1.0,
  plants: 1.3,
  'water-drawing': 0.4,
  'water-window': 0.4,
  'city-people-animals': 0.6,
  'small-layers': 0.1,
  'upscaler-interface': 0.3,
  margin: 0.23,
}

/**
 * The shares of one frame at the given output lines: the 1440 table, or each
 * share doubled at 4K upscaled (the `laptop` profile doubles too, at 1920 by
 * 1080). Every planet pass carries one share, and the shares fit the frame —
 * they sum to the target: 8.33 ms at 1440, 16.67 ms at 4K. Pure: the same
 * input gives the same table.
 */
export function planetSharesMs(lines: 1440 | 2160): Record<string, number> {
  const scale = lines === 2160 ? 2 : 1
  const out: Record<string, number> = {}
  for (const [name, ms] of Object.entries(PLANET_SHARES_1440_MS)) out[name] = ms * scale
  return out
}

// part of the open row CITY-PERF-R010.4 -- the memory budgets per tier: GPU memory (the
// sum of the byte sizes of live geometries and textures, which checkLeaks
// counts) and the JS heap, in MB. Over a budget the chunk load radius
// shrinks by 1 (`checkMemory`, CITY-PERF-R010.4).
export const memoryBudgetMB = {
  low: { gpu: 256, heap: 256 },
  medium: { gpu: 512, heap: 384 },
  high: { gpu: 1024, heap: 512 },
} as const

// spec: CITY-PERF-R019.6 -- the planet view's memory table per device
// profile. The seven parts sum to the profile's ceiling; the ground store is
// the part that steps when a device offers less buffer memory than its table
// (planMemory of CITY-PERF-R019.6). The disk cache is a bound, not a gate.
/** The device profiles of the planet view's memory table. */
export type PlanetProfile = 'desktop' | 'laptop'

/** The planet view's memory, in MiB, as one table per profile. */
export interface PlanetMemoryMiB {
  /** The ground (brick) store, the part that steps. */
  ground: number
  plants: number
  textures: number
  targets: number
  water: number
  air: number
  reserve: number
  /** The ceiling: the sum of the seven parts. */
  total: number
  /** The page's JavaScript and WebAssembly memory, in MiB. */
  jsWasm: number
  /** The disk cache bound, in MiB (2 GiB). */
  diskCache: number
}

const PLANET_MEMORY: Readonly<Record<PlanetProfile, PlanetMemoryMiB>> = Object.freeze({
  desktop: Object.freeze({ ground: 1984, plants: 448, textures: 256, targets: 256, water: 96, air: 64, reserve: 96, total: 3200, jsWasm: 1536, diskCache: 2048 }),
  laptop: Object.freeze({ ground: 896, plants: 192, textures: 128, targets: 160, water: 64, air: 64, reserve: 32, total: 1536, jsWasm: 1024, diskCache: 2048 }),
})

/** The planet view's memory table of one profile (CITY-PERF-R019.6). */
export function planetMemoryMiB(profile: PlanetProfile): PlanetMemoryMiB {
  return PLANET_MEMORY[profile]
}
