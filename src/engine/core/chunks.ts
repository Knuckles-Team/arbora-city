/**
 * @file chunks.ts
 * @description CITY-PERF-R001: a chunk loads its static kit pieces as one
 * batched mesh per material set. The frame loop's chunk streaming
 * (CITY-PERF-R003) decides when a chunk loads and unloads; this is the load
 * itself.
 */
// spec: CITY-PERF-R001
import * as THREE from 'three'
import { batchChunk, type ChunkPiece } from './render3d/batching'

/** One chunk: its id and the static kit pieces that stand inside it. */
export interface Chunk {
  id: number
  pieces: readonly ChunkPiece[]
}

/**
 * Load one chunk: batch its static pieces into one `THREE.BatchedMesh` per
 * material set. The returned meshes are the chunk's draw objects for its
 * static pieces — a chunk adds one draw call per material set it uses.
 */
export function loadChunk(chunk: Chunk, materialFor: (materialClass: string) => THREE.Material): THREE.BatchedMesh[] {
  return batchChunk(chunk.pieces, materialFor)
}
