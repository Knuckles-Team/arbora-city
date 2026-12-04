/**
 * @description CITY-PERF-R016.4: the static casters cast through one merged proxy that is rebuilt only on a change, and the sun's
 * shadow camera draws only the meshes that cast.
 */
// spec: CITY-PERF-R016.4
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { createShadowProxy, SHADOW_CASTER_LAYER, SHADOW_PROXY_LAYER, syncCasterLayers } from '../../../src/engine/core/render3d/shadowProxy'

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
