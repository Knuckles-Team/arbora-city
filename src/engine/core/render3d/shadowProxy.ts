/**
 * @file shadowProxy.ts
 * @description CITY-PERF-R016.4: the static casters of the city cast their shadow through one merged, position-only
 * mesh instead of one draw per mesh. The proxy lives on layer 1, which the main camera never draws and the picking
 * raycaster never tests; the sun's shadow camera draws it. A static caster (a building mesh that no animation moves) has
 * its own `castShadow` switched off and is baked, in world space, into the proxy. The proxy is rebuilt only when a group
 * is added, removed, moved, turned, scaled or hidden, so a settled city re-draws one mesh for all of them. Dynamic
 * casters (characters, traffic, the parts of a landmark that move) keep `castShadow` and are drawn by the shadow pass as
 * before; the shadow pass already skips what the shadow camera does not see.
 */
// spec: CITY-PERF-R016.4
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** The layer the proxies live on: drawn by the sun's shadow camera only. */
export const SHADOW_PROXY_LAYER = 1

/** The layer every other shadow caster is also on: the sun's shadow camera draws layers 1 and 2 only, so a mesh that does not cast is never projected, sorted or bound by the shadow pass. */
export const SHADOW_CASTER_LAYER = 2

/** Put every mesh that casts a shadow on the caster layer and take the others off it. Cheap enough to run every frame. */
export function syncCasterLayers(scene: THREE.Object3D): void {
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    const on = object.layers.isEnabled(SHADOW_CASTER_LAYER)
    if (object.castShadow !== on) {
      if (object.castShadow) object.layers.enable(SHADOW_CASTER_LAYER)
      else object.layers.disable(SHADOW_CASTER_LAYER)
    }
  })
}

/** One group whose meshes are static casters, and the objects inside it that animate and so must keep casting alone. */
export interface ShadowProxySource {
  group: THREE.Object3D
  animated: ReadonlySet<THREE.Object3D>
}

export interface ShadowProxy {
  /** Rebuild the merged caster if a source changed since the last call; a no-op for a settled city. */
  update(): void
  /** Mark the sources as changed (a group was added, removed or rebuilt). */
  invalidate(): void
  /** The merged mesh (empty until a source holds a static caster). */
  readonly mesh: THREE.Mesh
  dispose(): void
}

/** A number that changes when a group's visibility or transform changes. */
function signature(group: THREE.Object3D): number {
  const p = group.position
  const s = group.scale
  return (group.visible ? 1 : 0) + p.x * 3 + p.y * 5 + p.z * 7 + group.rotation.y * 13 + s.x * 17 + s.y * 19 + s.z * 23
}

function worldVisible(object: THREE.Object3D, root: THREE.Object3D): boolean {
  for (let node: THREE.Object3D | null = object; node; node = node.parent) {
    if (!node.visible) return false
    if (node === root) return true
  }
  return true
}

function underAnimated(object: THREE.Object3D, animated: ReadonlySet<THREE.Object3D>): boolean {
  for (let node: THREE.Object3D | null = object; node; node = node.parent) if (animated.has(node)) return true
  return false
}

export function createShadowProxy(scene: THREE.Scene, sources: () => Iterable<ShadowProxySource>): ShadowProxy {
  const mesh = new THREE.Mesh(
    new THREE.BufferGeometry(),
    // Never drawn by the main camera; the shadow pass replaces it with its depth material, keeping the side.
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false }),
  )
  mesh.layers.set(SHADOW_PROXY_LAYER)
  mesh.castShadow = true
  mesh.frustumCulled = false
  mesh.visible = false
  mesh.name = 'static-shadow-casters'
  // A declared marker: the material audit skips it (it carries no surface of its own).
  mesh.userData.marker = 'shadow-proxy'
  scene.add(mesh)

  let dirty = true
  let seen = ''

  function stateKey(list: ShadowProxySource[]): string {
    let sum = 0
    for (const source of list) sum += signature(source.group)
    return `${list.length}|${sum}`
  }

  function rebuild(list: ShadowProxySource[]): void {
    const parts: THREE.BufferGeometry[] = []
    for (const { group, animated } of list) {
      group.updateMatrixWorld(true)
      group.traverse((object) => {
        if (!(object instanceof THREE.Mesh) || object instanceof THREE.InstancedMesh) return
        if (underAnimated(object, animated)) return
        if (!object.castShadow && object.userData.shadowProxied !== true) return
        // Once baked, the mesh stops casting on its own for good; the proxy carries it while it is visible.
        object.castShadow = false
        object.userData.shadowProxied = true
        if (!worldVisible(object, group)) return
        const position = object.geometry.getAttribute('position')
        if (!position) return
        const baked = new THREE.BufferGeometry()
        baked.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(position.array as ArrayLike<number>), 3))
        baked.setIndex(object.geometry.index ? Array.from(object.geometry.index.array as ArrayLike<number>) : null)
        parts.push((baked.index ? baked.toNonIndexed() : baked).applyMatrix4(object.matrixWorld))
      })
    }
    mesh.geometry.dispose()
    const merged = parts.length ? mergeGeometries(parts, false) : null
    for (const part of parts) part.dispose()
    mesh.geometry = merged ?? new THREE.BufferGeometry()
    mesh.visible = merged !== null
  }

  return {
    mesh,
    invalidate() {
      dirty = true
    },
    update() {
      const list = [...sources()]
      const key = stateKey(list)
      if (!dirty && key === seen) return
      dirty = false
      seen = key
      rebuild(list)
    },
    dispose() {
      scene.remove(mesh)
      mesh.geometry.dispose()
      ;(mesh.material as THREE.Material).dispose()
    },
  }
}
