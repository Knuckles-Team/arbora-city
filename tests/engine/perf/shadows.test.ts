/**
 * @file shadows.test.ts
 * @description CITY-PERF-R016.4: the static casters cast through one merged proxy that is rebuilt only on a change, and the sun's
 * shadow camera draws only the meshes that cast.
 * CITY-PERF-R010.2: the sun's shadow cascades follow the tier — low none, medium 2 x 1024 px reaching 150 m, high 3 x 2048 px
 * reaching 400 m — with the practical lambda 0.7 split, 32-bit depth maps, the caster limits, and the nearest cascade the only
 * one updating every frame.
 */
// spec: CITY-PERF-R016.4
// spec: CITY-PERF-R010.2
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { createShadowProxy, SHADOW_CASTER_LAYER, SHADOW_PROXY_LAYER, syncCasterLayers } from '../../../src/engine/core/render3d/shadowProxy'
import { castsShadow, configureShadows, refreshesShadowMap, shadowMapBytes } from '../../../src/engine/core/render3d/shadows'

const box = (): THREE.Mesh => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial())
  mesh.castShadow = true
  return mesh
}

const triangles = (mesh: THREE.Mesh): number => (mesh.geometry.getAttribute('position')?.count ?? 0) / 3

describe('CITY-PERF-R016.4 static shadow casters', () => {
  // spec: CITY-PERF-R016.4
  it('static_casters_merge_into_one_proxy_rebuilt_only_on_a_change', () => {
    const scene = new THREE.Scene()
    const a = new THREE.Group()
    const b = new THREE.Group()
    const moving = box()
    const still = box()
    a.add(still)
    b.add(box(), moving)
    scene.add(a, b)
    const proxy = createShadowProxy(scene, () => [
      { group: a, animated: new Set() },
      { group: b, animated: new Set([moving]) },
    ])

    proxy.update()
    // Three boxes of 12 triangles are baked; the animated one keeps casting on its own.
    expect(triangles(proxy.mesh)).toBe(24)
    expect(still.castShadow).toBe(false)
    expect(moving.castShadow).toBe(true)
    expect(proxy.mesh.layers.isEnabled(SHADOW_PROXY_LAYER)).toBe(true)
    expect(proxy.mesh.layers.isEnabled(0)).toBe(false)
    expect(proxy.mesh.userData.marker).toBe('shadow-proxy')

    // A settled city rebuilds nothing.
    const geometry = proxy.mesh.geometry
    proxy.update()
    proxy.update()
    expect(proxy.mesh.geometry).toBe(geometry)

    // A moved group rebuilds, and the baked caster sits at its new world position.
    a.position.set(10, 0, 0)
    proxy.update()
    expect(proxy.mesh.geometry).not.toBe(geometry)
    const positions = proxy.mesh.geometry.getAttribute('position')
    let maxX = -Infinity
    for (let i = 0; i < positions.count; i++) maxX = Math.max(maxX, positions.getX(i))
    expect(maxX).toBeCloseTo(10.5)

    // A hidden group drops out of the proxy (construction hides a finished building).
    b.visible = false
    proxy.update()
    expect(triangles(proxy.mesh)).toBe(12)
    a.visible = false
    proxy.update()
    expect(proxy.mesh.visible).toBe(false)
    proxy.dispose()
  })

  // spec: CITY-PERF-R016.4
  it('the_shadow_camera_draws_only_the_meshes_that_cast', () => {
    const scene = new THREE.Scene()
    const caster = box()
    const receiver = box()
    receiver.castShadow = false
    scene.add(caster, receiver)
    syncCasterLayers(scene)
    expect(caster.layers.isEnabled(SHADOW_CASTER_LAYER)).toBe(true)
    expect(receiver.layers.isEnabled(SHADOW_CASTER_LAYER)).toBe(false)
    // A mesh that stops or starts casting follows on the next sync; the main layer is untouched.
    caster.castShadow = false
    receiver.castShadow = true
    syncCasterLayers(scene)
    expect(caster.layers.isEnabled(SHADOW_CASTER_LAYER)).toBe(false)
    expect(receiver.layers.isEnabled(SHADOW_CASTER_LAYER)).toBe(true)
    expect(caster.layers.isEnabled(0)).toBe(true)
  })
})

describe('CITY-PERF-R010.2 cascaded shadows with distance limits', () => {
  // spec: CITY-PERF-R010.2
  it('cascades_per_tier_and_split_distances', () => {
    // The view's near plane, the cascades' lower bound.
    const nearM = 0.1

    // `low` gives none.
    const low = configureShadows('low', nearM)
    expect(low.cascades).toBe(0)
    expect(low.splitsM).toEqual([])

    // `medium` gives 2 cascades of 1024 px reaching 150 m.
    const medium = configureShadows('medium', nearM)
    expect(medium.cascades).toBe(2)
    expect(medium.mapSizePx).toBe(1024)
    expect(medium.reachM).toBe(150)
    expect(medium.splitsM).toHaveLength(2)
    // The cascades end at the reach: the last break is 150 m.
    expect(medium.splitsM[1]).toBe(150)
    // The interior break is the practical scheme with lambda 0.7: the
    // uniform split leaned 0.7 toward the logarithmic one.
    const uniform1 = nearM + (150 - nearM) * (1 / 2)
    const log1 = nearM * (150 / nearM) ** (1 / 2)
    expect(medium.splitsM[0]).toBeCloseTo(uniform1 + 0.7 * (log1 - uniform1), 10)

    // `high` gives 3 cascades of 2048 px reaching 400 m.
    const high = configureShadows('high', nearM)
    expect(high.cascades).toBe(3)
    expect(high.mapSizePx).toBe(2048)
    expect(high.reachM).toBe(400)
    expect(high.splitsM).toHaveLength(3)
    expect(high.splitsM[2]).toBe(400)
    // The breaks increase with the cascade.
    expect(high.splitsM[0]).toBeLessThan(high.splitsM[1])
    expect(high.splitsM[1]).toBeLessThan(high.splitsM[2])
    // Each interior break leans 0.7 toward the logarithmic split.
    for (let i = 1; i <= 2; i++) {
      const uniform = nearM + (400 - nearM) * (i / 3)
      const log = nearM * (400 / nearM) ** (i / 3)
      expect(high.splitsM[i - 1]).toBeCloseTo(uniform + 0.7 * (log - uniform), 10)
    }

    // The maps are 32-bit depth targets: 8 MB at `medium` (2 x 1024 square
    // at 4 bytes per texel) and 48 MB at `high` — R010.4 counts them.
    expect(shadowMapBytes(medium)).toBe(2 * 1024 * 1024 * 4)
    expect(shadowMapBytes(high)).toBe(3 * 2048 * 2048 * 4)
    expect(shadowMapBytes(low)).toBe(0)

    // Only static buildings, vehicles and the avatar cast; props, water and
    // trees beyond 60 m do not.
    expect(castsShadow({ kind: 'building', distanceM: 50 })).toBe(true)
    expect(castsShadow({ kind: 'vehicle', distanceM: 50 })).toBe(true)
    expect(castsShadow({ kind: 'avatar', distanceM: 50 })).toBe(true)
    expect(castsShadow({ kind: 'prop', distanceM: 10 })).toBe(false)
    expect(castsShadow({ kind: 'water', distanceM: 10 })).toBe(false)
    // A tree at 80 m casts no shadow; a tree within 60 m does.
    expect(castsShadow({ kind: 'tree', distanceM: 80 })).toBe(false)
    expect(castsShadow({ kind: 'tree', distanceM: 60 })).toBe(true)

    // The shadow maps update every frame for the nearest cascade and every
    // second frame for the others.
    for (let frame = 0; frame < 6; frame++) {
      expect(refreshesShadowMap(frame, 0)).toBe(true)
      expect(refreshesShadowMap(frame, 1)).toBe(frame % 2 === 0)
    }
  })
})
