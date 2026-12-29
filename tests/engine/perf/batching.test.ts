// spec: CITY-PERF-R001
/**
 * @file batching.test.ts
 * @description CITY-PERF-R001 — within one chunk, all static kit pieces that
 * share a material set render through one `THREE.BatchedMesh`, with one
 * geometry slot per family LOD. A chunk holds at most one batched mesh per
 * material set, so a chunk adds one draw call per material set it uses.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { loadChunk, type Chunk } from '../../../src/engine/core/chunks'
import { batchChunk, instanceRepeats, type ChunkPiece } from '../../../src/engine/core/render3d/batching'
import { REPO_ROOT } from '../../support/kit'

// The material sets of the chunk: five material classes of the kit style.
const CLASSES: string[] = Object.keys(
  (JSON.parse(readFileSync(join(REPO_ROOT, 'kit', 'style', 'style.json'), 'utf8')) as { materialClasses: Record<string, unknown> })
    .materialClasses,
).slice(0, 5)

// A chunk with 120 static pieces over 5 material classes: 24 pieces per
// class, each class drawing two family LODs (12 pieces per LOD), every
// piece standing at its own spot.
function fixture(): { chunk: Chunk; pieces: ChunkPiece[] } {
  const geoms = CLASSES.map(() => [new THREE.BoxGeometry(1, 1, 1), new THREE.BoxGeometry(2, 2, 2)])
  const pieces: ChunkPiece[] = []
  for (let ci = 0; ci < CLASSES.length; ci++) {
    for (let i = 0; i < 24; i++) {
      pieces.push({
        geometry: geoms[ci][i < 12 ? 0 : 1],
        matrix: new THREE.Matrix4().makeTranslation(ci * 100 + i, 0, 0),
        materialClass: CLASSES[ci],
      })
    }
  }
  return { chunk: { id: 7, pieces }, pieces }
}

describe('CITY-PERF-R001 chunk batching', () => {
  // spec: CITY-PERF-R001
  it('one_batch_per_material_set_per_chunk', () => {
    const { chunk, pieces } = fixture()
    // The fixture: 120 static pieces over 5 material classes.
    expect(pieces).toHaveLength(120)
    expect(new Set(pieces.map((p) => p.materialClass)).size).toBe(5)
    expect(CLASSES).toHaveLength(5)

    const materials = new Map<string, THREE.Material>()
    const materialFor = (materialClass: string): THREE.Material => {
      let m = materials.get(materialClass)
      if (!m) {
        m = new THREE.MeshStandardMaterial()
        m.name = materialClass
        materials.set(materialClass, m)
      }
      return m
    }

    // The chunk loads: one batched mesh per material set — five draw calls
    // for its static pieces, and never more.
    const meshes = loadChunk(chunk, materialFor)
    expect(meshes).toHaveLength(5)
    for (const m of meshes) expect(m).toBeInstanceOf(THREE.BatchedMesh)
    expect(meshes.map((m) => m.material.name).sort()).toEqual([...CLASSES].sort())
    // All 120 pieces are instances of the five batches.
    expect(meshes.reduce((n, m) => n + m.instanceCount, 0)).toBe(120)

    // One geometry slot per family LOD: each class's 24 pieces draw two
    // LODs, the 12 pieces of one LOD share its slot and the two LODs take
    // two distinct slots — so exactly two slots per batched mesh.
    for (let ci = 0; ci < CLASSES.length; ci++) {
      const mesh = meshes.find((m) => m.material.name === CLASSES[ci])!
      const ids = Array.from({ length: 24 }, (_, i) => mesh.getGeometryIdAt(i))
      expect(new Set(ids.slice(0, 12)).size).toBe(1)
      expect(new Set(ids.slice(12)).size).toBe(1)
      expect(new Set(ids).size).toBe(2)
    }

    // Every piece keeps its own transform: the last piece of the first
    // class stands at (23, 0, 0).
    const first = meshes.find((m) => m.material.name === CLASSES[0])!
    const m4 = new THREE.Matrix4()
    first.getMatrixAt(23, m4)
    expect([m4.elements[12], m4.elements[13], m4.elements[14]]).toEqual([23, 0, 0])

    // batchChunk is the batching the chunk loads through: the same five
    // batches from the same pieces.
    const direct = batchChunk(pieces, materialFor)
    expect(direct).toHaveLength(5)
    expect(direct.reduce((n, m) => n + m.instanceCount, 0)).toBe(120)
  })

  // spec: CITY-PERF-R002
  it('repeats_become_instances', () => {
    // A chunk with 40 trees of one family over its two LODs (24 near, 16
    // far), 12 cars of one family, and 7 props of a family below the
    // threshold of 8.
    const treeNear = new THREE.BoxGeometry(1, 3, 1)
    const treeFar = new THREE.BoxGeometry(0.6, 2, 0.6)
    const car = new THREE.BoxGeometry(1.5, 0.4, 0.7)
    const prop = new THREE.BoxGeometry(0.3, 0.3, 0.3)
    const pieces: ChunkPiece[] = []
    const spot = (i: number): THREE.Matrix4 => new THREE.Matrix4().makeTranslation(i, 0, 0)
    for (let i = 0; i < 24; i++) pieces.push({ geometry: treeNear, matrix: spot(i), materialClass: 'foliage' })
    for (let i = 0; i < 16; i++) pieces.push({ geometry: treeFar, matrix: spot(100 + i), materialClass: 'foliage' })
    for (let i = 0; i < 12; i++) pieces.push({ geometry: car, matrix: spot(200 + i), materialClass: 'vehicle_body' })
    for (let i = 0; i < 7; i++) pieces.push({ geometry: prop, matrix: spot(300 + i), materialClass: 'metal' })

    const materials = new Map<string, THREE.Material>()
    const materialFor = (materialClass: string): THREE.Material => {
      let m = materials.get(materialClass)
      if (!m) {
        m = new THREE.MeshStandardMaterial()
        m.name = materialClass
        materials.set(materialClass, m)
      }
      return m
    }

    // The trees add 1 draw call per visible LOD — two LODs, two instance
    // meshes — and the cars 1 per visible LOD. The 7 props stay below the
    // threshold of 8 and draw no instance mesh.
    const meshes = instanceRepeats(pieces, materialFor)
    expect(meshes).toHaveLength(3)
    for (const m of meshes) expect(m).toBeInstanceOf(THREE.InstancedMesh)
    const byGeometry = new Map(meshes.map((m) => [m.geometry, m]))
    expect(byGeometry.get(treeNear)!.count).toBe(24)
    expect(byGeometry.get(treeFar)!.count).toBe(16)
    expect(byGeometry.get(car)!.count).toBe(12)
    expect(byGeometry.has(prop)).toBe(false)

    // Every piece keeps its own transform inside its instance mesh: the
    // 16th near tree stands at (15, 0, 0).
    const near = byGeometry.get(treeNear)!
    const m4 = new THREE.Matrix4().fromArray(near.instanceMatrix.array, 15 * 16)
    expect([m4.elements[12], m4.elements[13], m4.elements[14]]).toEqual([15, 0, 0])

    // A vehicle that moves updates its instance matrix and never its own
    // mesh: the count and the mesh list do not change, the matrix does.
    const cars = byGeometry.get(car)!
    expect(instanceRepeats(pieces, materialFor)).toHaveLength(3)
    cars.setMatrixAt(0, new THREE.Matrix4().makeTranslation(999, 0, 0))
    cars.instanceMatrix.needsUpdate = true
    const moved = new THREE.Matrix4().fromArray(cars.instanceMatrix.array, 0)
    expect([moved.elements[12], moved.elements[13], moved.elements[14]]).toEqual([999, 0, 0])
    expect(cars.count).toBe(12)
    expect(instanceRepeats(pieces, materialFor)).toHaveLength(3)
  })
})
