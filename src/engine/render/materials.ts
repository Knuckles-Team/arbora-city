/**
 * @file materials.ts
 * @description CITY-RENDER-R001.2: every material of the city is a node material built from the kit style.
 * A class-and-swatch material reads the vertex colour `COLOR_0` (the baked occlusion) times the swatch colour,
 * with the swatch roughness and metalness. A catalog material multiplies its base colour map by `COLOR_0` and
 * reads its normal and occlusion-roughness-metalness maps. Glass is physical with transmission 0 and opacity
 * 0.35. Emissive window and lamp masks read one node input, the night level of the light cycle. One node graph
 * compiles to WGSL on `webgpu` and to GLSL on `webgl2`, so there is no second source and no raw shader.
 */
// spec: CITY-RENDER-R001.2
import { Color, type Texture } from 'three'
import { attribute, color, float, texture, uniform } from 'three/tsl'
import { MeshPhysicalNodeMaterial, MeshStandardNodeMaterial } from 'three/webgpu'
import type { KitStyle, Swatch } from '../kit/style'
import { reliefBranch, reliefDepthFor } from './pom'

/** The night level of the light cycle (`CITY-RENDER-R002.2` writes it): 0 by day, 1 at night. */
export const nightLevel = uniform(0)

/** The maps of a catalog material: three baked maps (`CITY-KIT-R023`) and the optional relief height channel (`CITY-KIT-R030.2`). */
export interface CatalogMaps {
  albedo: Texture
  normal: Texture
  orm: Texture
  /** The relief height channel the kit bakes from its recipes; absent means the material stays flat (`CITY-KIT-R030.2`). */
  height?: Texture
  /** The relief class the catalog names; the class table of the relief branch gives its depth. Absent or unknown clamps to flat (`CITY-KIT-R030.4`). */
  reliefClass?: string
}

export interface MaterialSet {
  /** The node material of a material class and swatch; the swatch defaults to the first of the class. */
  materialFor(materialClass: string, swatchId?: string): MeshStandardNodeMaterial
  /** The node material of a catalog id, made once from its maps. */
  catalogMaterial(id: string, maps: CatalogMaps): MeshStandardNodeMaterial
}

/** Glass of a swatch: physical, no transmission, translucent. */
export const GLASS = { transmission: 0, opacity: 0.35 } as const

const vertexColor = () => attribute('color', 'vec3')

/**
 * Build the material set of a style. Each class-and-swatch pair is built on first use and cached, so a family
 * draws with one material object per pair.
 */
export function createMaterials(style: KitStyle): MaterialSet {
  const made = new Map<string, MeshStandardNodeMaterial>()
  const catalog = new Map<string, MeshStandardNodeMaterial>()
  const swatchOf = (materialClass: string, swatchId?: string): Swatch => {
    const found = style.palette.find((s) => s.materialClass === materialClass && (swatchId === undefined || s.id === swatchId))
    if (!found) throw new Error(`BAD_ARGUMENT: no swatch ${swatchId ?? ''} in material class ${materialClass}`)
    return found
  }
  return {
    materialFor(materialClass, swatchId) {
      const swatch = swatchOf(materialClass, swatchId)
      const key = `${swatch.materialClass}/${swatch.id}`
      let m = made.get(key)
      if (!m) {
        const rgb = new Color(swatch.srgb)
        if (materialClass === 'glass') {
          const glass = new MeshPhysicalNodeMaterial({ transparent: true, opacity: GLASS.opacity, transmission: GLASS.transmission })
          m = glass
        } else {
          m = new MeshStandardNodeMaterial()
        }
        m.name = key
        m.colorNode = vertexColor().mul(color(rgb))
        m.roughnessNode = float(swatch.roughness)
        m.metalnessNode = float(swatch.metalness)
        // a window or lamp swatch glows with the night level
        if (/^(window|lamp)/.test(swatch.id)) m.emissiveNode = color(rgb).mul(nightLevel)
        made.set(key, m)
      }
      return m
    },
    catalogMaterial(id, maps) {
      let m = catalog.get(id)
      if (!m) {
        m = new MeshStandardNodeMaterial()
        m.name = `catalog/${id}`
        const orm = texture(maps.orm)
        // CITY-KIT-R030.4: the relief branch is one material variant of the catalog. The catalog names
        // the variant and the class table gates it: no carved class, no relief.
        const depth = maps.height ? reliefDepthFor(maps.reliefClass ?? '') : 0
        if (depth > 0) {
          const relief = reliefBranch(maps.height as Texture, depth)
          m.colorNode = texture(maps.albedo, relief.colorUv).mul(vertexColor())
          m.normalNode = relief.normal
          m.aoNode = relief.ao
          m.userData.relief = id
        } else {
          m.colorNode = texture(maps.albedo).mul(vertexColor())
          m.normalMap = maps.normal
          m.aoNode = orm.r
        }
        m.roughnessNode = orm.g
        m.metalnessNode = orm.b
        // CITY-KIT-R030.2: the relief branch reads the catalog height channel; with no channel the material stays flat.
        m.userData.reliefHeight = maps.height ?? null
        catalog.set(id, m)
      }
      return m
    },
  }
}
