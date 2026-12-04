/**
 * @description CITY-PERF-R016.1: the scene walks its matrices once per frame, and a rig that is not drawn leaves the graph.
 */
// spec: CITY-PERF-R016.1
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { ownSceneMatrices, setSubtreeActive, updateSceneMatrices } from '../../../src/engine/core/render3d/staticMatrices'

const worldX = (o: THREE.Object3D): number => o.matrixWorld.elements[12]

describe('CITY-PERF-R016.1 matrices update once per frame', () => {
  // spec: CITY-PERF-R016.1
  it('a_moved_object_draws_at_its_new_position_and_nested_renders_do_not_walk', () => {
    const scene = new THREE.Scene()
    const building = new THREE.Group()
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1))
    building.add(wall)
    scene.add(building)
    ownSceneMatrices(scene)
    expect(scene.matrixWorldAutoUpdate).toBe(false)
    // a layout edit moves the building; the walk at the end of the frame carries it to its children
    building.position.set(12, 0, -4)
    expect(worldX(wall)).toBe(0)
    updateSceneMatrices(scene)
    expect(worldX(building)).toBe(12)
    expect(worldX(wall)).toBe(12)
    // a nested render call updates nothing: the scene reports no automatic update of its own
    building.position.x = 20
    scene.updateMatrixWorld = ((): void => {
      throw new Error('a nested render walked the scene')
    }) as typeof scene.updateMatrixWorld
    expect(scene.matrixWorldAutoUpdate).toBe(false)
  })

  // spec: CITY-PERF-R016.1
  it('a_detached_rig_is_not_walked_and_returns_current_when_it_is_drawn_again', () => {
    const scene = new THREE.Scene()
    const group = new THREE.Group()
    const rig = new THREE.Group()
    const bone = new THREE.Object3D()
    rig.add(bone)
    group.add(rig)
    scene.add(group)
    ownSceneMatrices(scene)
    expect(setSubtreeActive(group, rig, false)).toBe(false)
    expect(rig.parent).toBeNull()
    let walked = 0
    const original = bone.updateMatrixWorld.bind(bone)
    bone.updateMatrixWorld = ((force?: boolean): void => {
      walked++
      original(force)
    }) as typeof bone.updateMatrixWorld
    group.position.x = 7
    updateSceneMatrices(scene)
    expect(walked).toBe(0)
    expect(setSubtreeActive(group, rig, true)).toBe(true)
    expect(rig.parent).toBe(group)
    expect(worldX(bone)).toBe(7)
  })
})
