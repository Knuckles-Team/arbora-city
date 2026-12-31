// spec: CITY-KIT-R030.1
// spec: CITY-KIT-R030.2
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
import { POM_MAX_STEPS, reliefAoFromHeight, reliefMarch, reliefNormalFromHeight, reliefOffsetUv } from '../../src/engine/render/pom'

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