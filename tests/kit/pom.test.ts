// spec: CITY-KIT-R030.2
/**
 * @file pom.test.ts
 * @description CITY-KIT-R030.2: the relief height source. A relief material reads its height from the catalog maps;
 * a material whose catalog carries no height channel stays flat.
 */
import { DataTexture } from 'three'
import { describe, expect, it } from 'vitest'
import { kitStyle } from '../../src/engine/kit/style'
import { createMaterials } from '../../src/engine/render/materials'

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