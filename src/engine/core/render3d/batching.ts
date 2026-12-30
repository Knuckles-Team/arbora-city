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

/** A family placed this many times or more in one chunk renders as one instance mesh per LOD. */
const REPEAT_MIN = 8

/**
 * Instance the repeated pieces of one chunk: a family placed `REPEAT_MIN`
 * times or more renders as one `THREE.InstancedMesh` per LOD, every piece
 * an instance keeping its own matrix; a family below the threshold draws
 * no instance mesh. A vehicle or character that moves updates its instance
 * matrix through `setMatrixAt` and never its own mesh.
 */
export function instanceRepeats(
  pieces: readonly ChunkPiece[],
  materialFor: (materialClass: string) => THREE.Material,
): THREE.InstancedMesh[] {
  const byGeometry = new Map<THREE.BufferGeometry, ChunkPiece[]>()
  for (const p of pieces) {
    const list = byGeometry.get(p.geometry)
    if (list) list.push(p)
    else byGeometry.set(p.geometry, [p])
  }
  const meshes: THREE.InstancedMesh[] = []
  for (const [geometry, list] of byGeometry) {
    if (list.length < REPEAT_MIN) continue
    const mesh = new THREE.InstancedMesh(geometry, materialFor(list[0].materialClass), list.length)
    for (let i = 0; i < list.length; i++) mesh.setMatrixAt(i, list[i].matrix)
    mesh.instanceMatrix.needsUpdate = true
    mesh.frustumCulled = false
    meshes.push(mesh)
  }
  return meshes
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
