/**
 * @file style.ts
 * @description The kit style file as the engine reads it (CITY-KIT-R022.1): one source for the
 * LOD, meshlet, budget and LOD-distance numbers shared with the kit build.
 */
// spec: CITY-KIT-R001
// spec: CITY-KIT-R022.1
import styleJson from '../../../kit/style/style.json'

export interface LodKnobs {
  readonly startError: number
  readonly errorStep: number
  readonly maxError: number
  readonly lockBorder: boolean
}
export interface MeshletKnobs {
  readonly minTriangles: number
  readonly maxVertices: number
  readonly maxTriangles: number
  readonly coneWeight: number
}
export interface Swatch {
  readonly id: string
  readonly srgb: string
  readonly roughness: number
  readonly metalness: number
  readonly materialClass: string
}
export interface MaterialClass {
  readonly bevelWidthM: number
  readonly bevelSegments: number
  readonly aoStrength: number
}
/** One scene colour and its provenance (the design tokens are the source of truth). */
export interface SceneColor {
  hex: string
  token: string
  derivation: string
}
/** The material catalog caps (CITY-KIT-R023.1). */
export interface MaterialBudget {
  readonly maxMaterials: number
  readonly textureMiB: { readonly laptop: number }
}
/** Triangle caps per category and level, plus the material catalog caps under `materials`. */
export type Budgets = Readonly<Record<string, readonly number[]>> & { readonly materials: MaterialBudget & readonly number[] }
export interface KitStyle {
  readonly palette: readonly Swatch[]
  readonly materialClasses: Readonly<Record<string, MaterialClass>>
  readonly grid: { readonly moduleM: number; readonly storeyM: number; readonly footprintMultipleM: number; readonly roadTileM: number }
  readonly sceneColors: Record<string, SceneColor>
  readonly budgets: Budgets
  readonly lodDistancesM: Readonly<Record<string, readonly number[]>>
  /** The budget category of each output group; a group of mixed scale maps to `{ small, large, tall? }`. */
  readonly categoryMap: {
    readonly groups: Readonly<Record<string, string | { readonly small: string; readonly large: string; readonly tall?: string }>>
    readonly thresholds: { readonly skyscraperMinHeightM: number; readonly largeMinSideM: number }
  }
  readonly lod: LodKnobs
  readonly meshlets: MeshletKnobs
}

/** Refuse `BAD_ARGUMENT` for meshlet limits the clusterizer cannot honour. */
export function validateMeshlets(m: MeshletKnobs): MeshletKnobs {
  if (m.maxTriangles > 512 || m.maxVertices > 256) throw new Error('BAD_ARGUMENT: meshlets.maxTriangles above 512 or maxVertices above 256')
  return m
}

export function parseStyle(raw: KitStyle): KitStyle {
  validateMeshlets(raw.meshlets)
  return raw
}

export const kitStyle: KitStyle = parseStyle(styleJson as unknown as KitStyle)
