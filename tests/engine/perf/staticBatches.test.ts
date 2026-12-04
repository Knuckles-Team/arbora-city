/**
 * @description CITY-PERF-R016.3: batched parts keep their owner, their colour and their lit state.
 */
// spec: CITY-PERF-R016.3
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { batchLitPair, batchParts, type BatchPart } from '../../../src/engine/core/render3d/staticBatches'

const parts = (): BatchPart[] => {
  const box = new THREE.BoxGeometry(1, 1, 1)
  const tall = new THREE.BoxGeometry(1, 3, 1)
  return [
    { geometry: box, matrix: new THREE.Matrix4().makeTranslation(10, 0, 0), color: 0xff0000, owner: 0 },
    { geometry: tall, matrix: new THREE.Matrix4().makeTranslation(10, 2, 0), color: 0xff0000, owner: 0 },
    { geometry: box, matrix: new THREE.Matrix4().makeTranslation(-4, 0, 7), color: 0x0000ff, owner: 1 },
  ]
}

describe('CITY-PERF-R016.3 static geometry batches per material', () => {
  // spec: CITY-PERF-R016.3
  it('batched_parts_keep_their_owner_position_and_colour', () => {
    const batch = batchParts(parts(), new THREE.MeshStandardMaterial())
    // one draw object for three parts, with an id table back to the owners
    expect(batch.mesh).toBeInstanceOf(THREE.BatchedMesh)
    expect(batch.instancesOf(0)).toHaveLength(2)
    expect(batch.instancesOf(1)).toHaveLength(1)
    for (const id of batch.instancesOf(0)) expect(batch.ownerOf(id)).toBe(0)
    expect(batch.ownerOf(batch.instancesOf(1)[0])).toBe(1)
    // each part keeps its own transform and colour
    const m = new THREE.Matrix4()
    batch.mesh.getMatrixAt(batch.instancesOf(1)[0], m)
    expect([m.elements[12], m.elements[13], m.elements[14]]).toEqual([-4, 0, 7])
    const c = new THREE.Color()
    batch.mesh.getColorAt(batch.instancesOf(1)[0], c)
    expect(c.getHex()).toBe(0x0000ff)
    batch.mesh.getColorAt(batch.instancesOf(0)[0], c)
    expect(c.getHex()).toBe(0xff0000)
  })

  // spec: CITY-PERF-R016.3
  it('a_lit_owner_shows_in_the_lit_batch_only', () => {
    const pair = batchLitPair(parts(), new THREE.MeshStandardMaterial(), new THREE.MeshStandardMaterial({ emissiveIntensity: 1.4 }))
    const visible = (batch: typeof pair.off, owner: number): boolean[] => batch.instancesOf(owner).map((id) => batch.mesh.getVisibleAt(id))
    expect(visible(pair.off, 0)).toEqual([true, true])
    expect(visible(pair.on, 0)).toEqual([false, false])
    pair.setLit(0, true)
    expect(visible(pair.off, 0)).toEqual([false, false])
    expect(visible(pair.on, 0)).toEqual([true, true])
    // another owner is untouched, and the first goes back dark
    expect(visible(pair.off, 1)).toEqual([true])
    pair.setLit(0, false)
    expect(visible(pair.off, 0)).toEqual([true, true])
    expect(visible(pair.on, 0)).toEqual([false, false])
  })
})
