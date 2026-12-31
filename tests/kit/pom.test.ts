// spec: CITY-KIT-R030.1
// spec: CITY-KIT-R030.2
// spec: CITY-KIT-R030.3
// spec: CITY-KIT-R030.4
/**
 * @file pom.test.ts
 * @description CITY-KIT-R030.1 and CITY-KIT-R030.2: the relief march offsets the sample at the first height
 * crossing so depth moves with the view, and the relief height source reads the catalog height channel.
 */
import { DataTexture } from 'three'
import { vec2 } from 'three/tsl'
import { describe, expect, it } from 'vitest'
import { kitStyle } from '../../src/engine/kit/style'
import { createMaterials } from '../../src/engine/render/materials'
import { POM_MAX_STEPS, RELIEF_DEPTHS, reliefAoFromHeight, reliefDepthFor, reliefDepthForTier, reliefMarch, reliefNormalFromHeight, reliefOffsetUv } from '../../src/engine/render/pom'

/** A brick height field: 1 on the brick faces, 0.3 in the mortar grooves. */
const brick = (u: number, v: number): number => {
  const row = Math.floor(v * 6)
  const stagger = row % 2 === 0 ? 0 : 0.25
  const bx = (((u + stagger) * 3) % 1 + 1) % 1
  const by = ((v * 6) % 1 + 1) % 1
  const mortar = bx < 0.06 || bx > 0.94 || by < 0.1 || by > 0.9
  return mortar ? 0.3 : 1
}

describe('CITY-KIT-R030.1 relief march', () => {
  it('the_brick_quad_shows_depth_that_moves_with_the_view', () => {
    const depth = 0.1

    // sliding the view slides the offset: the depth moves with the view
    const a = reliefMarch({ x: 0.6, y: 0.4 }, brick, depth)
    const b = reliefMarch({ x: 0.3, y: 0.6 }, brick, depth)
    expect(Math.hypot(a.du, a.dv)).toBeGreaterThan(0)
    expect([a.du, a.dv]).not.toEqual([b.du, b.dv])

    // the offset clamps to the relief depth, even at a grazing angle
    for (const view of [{ x: 0.6, y: 0.4 }, { x: 8, y: 8 }, { x: -3, y: 1 }, { x: 0, y: 0 }]) {
      const s = reliefMarch(view, brick, depth)
      expect(Math.hypot(s.du, s.dv), `grazing ${view.x},${view.y}`).toBeLessThanOrEqual(depth + 1e-9)
    }

    // the same view and height give the same offset
    expect(reliefMarch({ x: 0.6, y: 0.4 }, brick, depth)).toEqual(reliefMarch({ x: 0.6, y: 0.4 }, brick, depth))

    // the march reads the height channel: a field below the slab never crosses and stays flat,
    // while a flat top crosses at the surface itself with offset zero
    const flat = reliefMarch({ x: 0.6, y: 0.4 }, () => 0, depth)
    expect([flat.du, flat.dv]).toEqual([0, 0])
    const top = reliefMarch({ x: 0.6, y: 0.4 }, () => 1, depth)
    expect([top.du, top.dv]).toEqual([0, 0])

    // the march stays inside the step limit
    expect(POM_MAX_STEPS).toBe(16)
    expect(reliefMarch({ x: 0.6, y: 0.4 }, brick, depth, 999)).toEqual(reliefMarch({ x: 0.6, y: 0.4 }, brick, depth, POM_MAX_STEPS))

    // the fragment pass builds: the offset, the normal and the occlusion all read the height channel
    const tex = () => new DataTexture(new Uint8Array(4), 1, 1)
    const height = tex()
    const base = vec2(0, 0)
    const view = vec2(0.6, 0.4)
    const offsetUv = reliefOffsetUv(height, view, depth)
    expect(offsetUv).toBeTruthy()
    expect(reliefNormalFromHeight(height, offsetUv, base, 1)).toBeTruthy()
    expect(reliefAoFromHeight(height, offsetUv, base)).toBeTruthy()
  })
})

describe('CITY-KIT-R030.3 relief depth per class', () => {
  it('each_class_shows_its_own_relief', () => {
    // the carved classes carry their own depth from their class
    for (const cls of ['rock', 'brick', 'ground']) {
      expect(reliefDepthFor(cls), cls).toBeGreaterThan(0)
      expect(reliefDepthFor(cls), cls).toBe(RELIEF_DEPTHS[cls])
    }

    // the smooth classes stay flat
    for (const cls of ['plaster', 'water', 'glass']) {
      expect(reliefDepthFor(cls), cls).toBe(0)
    }

    // an unknown class clamps to flat
    expect(reliefDepthFor('not-a-class')).toBe(0)

    // the same class gives the same depth
    expect(reliefDepthFor('brick')).toBe(reliefDepthFor('brick'))

    // the clamp holds at a grazing angle: each class depth bounds its own offset
    for (const cls of ['rock', 'brick', 'ground']) {
      const depth = reliefDepthFor(cls)
      const s = reliefMarch({ x: 8, y: 8 }, brick, depth)
      expect(Math.hypot(s.du, s.dv), cls).toBeLessThanOrEqual(depth + 1e-9)
    }

    // the tier gate: the low tier lowers the relief, the reduced-motion setting drops it
    expect(reliefDepthForTier('rock', 'high', false)).toBe(reliefDepthFor('rock'))
    expect(reliefDepthForTier('rock', 'medium', false)).toBe(reliefDepthFor('rock'))
    expect(reliefDepthForTier('rock', 'low', false)).toBeGreaterThan(0)
    expect(reliefDepthForTier('rock', 'low', false)).toBeLessThan(reliefDepthFor('rock'))
    expect(reliefDepthForTier('rock', 'high', true)).toBe(0)
    expect(reliefDepthForTier('rock', 'low', true)).toBe(0)

    // a flat class stays flat at every tier and setting
    expect(reliefDepthForTier('plaster', 'high', false)).toBe(0)
    expect(reliefDepthForTier('water', 'low', true)).toBe(0)
  })
})

describe('CITY-KIT-R030.4 relief joins the catalog', () => {
  it('the_relief_joins_the_catalog', () => {
    const set = createMaterials(kitStyle)
    const tex = () => new DataTexture(new Uint8Array(4), 1, 1)

    // the catalog names the variant: a catalog entry with a height channel and a carved class
    // draws through the material stack as the relief variant
    const maps = { albedo: tex(), normal: tex(), orm: tex(), height: tex(), reliefClass: 'brick' }
    const relief = set.catalogMaterial('masonry-brick-floor', maps)
    expect(relief.userData.relief).toBe('masonry-brick-floor')
    expect(relief.userData.reliefHeight).toBe(maps.height)
    // the variant draws through the stack: the albedo reads at the offset UV and the normal
    // and the occlusion come from the height, not from the flat maps
    expect(relief.colorNode).toBeTruthy()
    expect(relief.normalNode).toBeTruthy()
    expect(relief.aoNode).toBeTruthy()
    expect(relief.normalMap).toBeFalsy()

    // the same catalog gives the same variant
    expect(set.catalogMaterial('masonry-brick-floor', maps)).toBe(relief)

    // an old catalog without a height channel ignores the variant and stays flat
    const flat = set.catalogMaterial('plaster', { albedo: tex(), normal: tex(), orm: tex() })
    expect(flat.userData.relief).toBeUndefined()
    expect(flat.userData.reliefHeight).toBeNull()
    expect(flat.normalMap).toBeTruthy()

    // a height channel with no carved class clamps to flat: the class table gates the variant
    const noClass = set.catalogMaterial('unknown-wall', { albedo: tex(), normal: tex(), orm: tex(), height: tex() })
    expect(noClass.userData.relief).toBeUndefined()
    expect(noClass.userData.reliefHeight).toBeTruthy()
    expect(noClass.normalMap).toBeTruthy()
  })
})

describe('CITY-KIT-R030.2 relief height source', () => {
  it('the_height_comes_from_the_catalog_maps', () => {
    const set = createMaterials(kitStyle)
    const tex = () => new DataTexture(new Uint8Array(4), 1, 1)
    const height = tex()

    // the relief reads its height from the catalog maps
    const relief = set.catalogMaterial('masonry-brick-floor', { albedo: tex(), normal: tex(), orm: tex(), height })
    expect(relief.userData.reliefHeight).toBe(height)

    // a material without a height channel stays flat
    const flat = set.catalogMaterial('plaster', { albedo: tex(), normal: tex(), orm: tex() })
    expect(flat.userData.reliefHeight).toBeNull()
  })
})