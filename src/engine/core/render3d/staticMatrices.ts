/**
 * @file staticMatrices.ts
 * @description CITY-PERF-R016.1: the scene's world matrices update once per frame, and a subtree that is not drawn
 * leaves the scene graph. The node renderer calls `render` again for its shadow and post passes, and each call walked the
 * whole scene to update world matrices; hidden character rigs (a rig is drawn only inside 65 m) were still updated
 * bone by bone, and a moved parent forced all of its descendants to recompute.
 */
// spec: CITY-PERF-R016.1
import type * as THREE from 'three'

/**
 * Make the scene's world matrices update only when `updateSceneMatrices` is called. Call once when the scene is built:
 * the renderer's own per-call update is switched off, so the nested passes of a frame reuse the matrices of the first.
 */
export function ownSceneMatrices(scene: THREE.Scene): void {
  scene.matrixWorldAutoUpdate = false
  scene.updateMatrixWorld(true)
}

/** Update every world matrix that changed since the last call; call once per frame, after the frame's moves and before the render. */
export function updateSceneMatrices(scene: THREE.Scene): void {
  scene.updateMatrixWorld()
}

/**
 * Take `node` out of `parent` while it is not drawn, and put it back when it is. A detached subtree costs nothing in
 * the matrix walk; attaching recomputes its world matrices once. Returns whether the node is attached after the call.
 */
export function setSubtreeActive(parent: THREE.Object3D, node: THREE.Object3D, active: boolean): boolean {
  if (active) {
    if (node.parent !== parent) {
      parent.add(node)
      node.updateMatrixWorld(true)
    }
  } else if (node.parent === parent) {
    parent.remove(node)
  }
  return active
}
