/**
 * @file batching.ts
 * @description CITY-PERF-R001: within one chunk, all static kit pieces that
 * share a material set render through one `THREE.BatchedMesh`, with one
 * geometry slot per family LOD. A chunk holds at most one batched mesh per
 * material set, so a chunk adds one draw call per material set it uses.
 */
// spec: CITY-PERF-R001
import * as THREE from 'three'

/** One static kit piece of a chunk: its family LOD's geometry, where it stands, and the material set it draws with. */
export interface ChunkPiece {
  geometry: THREE.BufferGeometry
  matrix: THREE.Matrix4
  /** The material set: a material class of the kit style. */
  materialClass: string
}

/**
 * Batch one chunk's static pieces: one `THREE.BatchedMesh` per material set,
 * one geometry slot per family LOD, every piece an instance of its slot.
 * Pieces that share a geometry share its slot, and `materialFor` resolves
 * each material set to the material the chunk draws with.
 */
export function batchChunk(
  pieces: readonly ChunkPiece[],
  materialFor: (materialClass: string) => THREE.Material,
): THREE.BatchedMesh[] {
  const byClass = new Map<string, ChunkPiece[]>()
  for (const p of pieces) {
    const list = byClass.get(p.materialClass)
    if (list) list.push(p)
    else byClass.set(p.materialClass, [p])
  }
  const meshes: THREE.BatchedMesh[] = []
  for (const [materialClass, list] of byClass) {
    let vertices = 0
    let indices = 0
    for (const p of list) {
      vertices += p.geometry.getAttribute('position').count
      indices += p.geometry.index?.count ?? 0
    }
    const mesh = new THREE.BatchedMesh(Math.max(1, list.length), Math.max(1, vertices), Math.max(1, indices), materialFor(materialClass))
    mesh.sortObjects = false
    const slots = new Map<THREE.BufferGeometry, number>()
    for (const p of list) {
      let slot = slots.get(p.geometry)
      if (slot === undefined) {
        slot = mesh.addGeometry(p.geometry)
        slots.set(p.geometry, slot)
      }
      const id = mesh.addInstance(slot)
      mesh.setMatrixAt(id, p.matrix)
    }
    meshes.push(mesh)
  }
  return meshes
}
