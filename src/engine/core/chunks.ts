/**
 * @file chunks.ts
 * @description CITY-PERF-R001: a chunk loads its static kit pieces as one
 * batched mesh per material set. The frame loop's chunk streaming
 * (CITY-PERF-R003) decides when a chunk loads and unloads; this is the load
 * itself.
 */
// spec: CITY-PERF-R001, CITY-PERF-R003
import * as THREE from 'three'
import type { QualityTier } from '../arch/profiles'
import { defineStandardLOD, getLodClass, registerLodClass } from '../../game/rendering/lod/define'
import { batchChunk, type ChunkPiece } from './render3d/batching'
import { CHUNK_SIZE } from './terrain'

/** One chunk: its id and the static kit pieces that stand inside it. */
export interface Chunk {
  id: number
  pieces: readonly ChunkPiece[]
}

// spec: CITY-RENDER-R008.4 -- the LOD wiring's load half: `loadChunk`
// registers each instance with its class, so the frame loop's one LOD
// switch (CITY-RENDER-R008.4, render3d.ts) has every instance to switch.
/** One loaded instance the frame switches: its id, its material class and where it stands. */
export interface ChunkLodInstance {
  objectId: string
  materialClass: string
  x: number
  y: number
  z: number
}

/**
 * The registry `loadChunk` fills and the frame loop reads: one entry per
 * loaded instance, keyed by the instance id. The frame iterates it without
 * allocating (CITY-ARCH-R017); reloading a chunk overwrites its entries.
 */
export const chunkLodInstances = new Map<string, ChunkLodInstance>()

/** The ids one chunk's pieces register under, in piece order. */
export function chunkInstanceIds(chunk: Chunk): string[] {
  return chunk.pieces.map((_, i) => `chunk-${chunk.id}-piece-${i}`)
}

/**
 * Load one chunk: batch its static pieces into one `THREE.BatchedMesh` per
 * material set. The returned meshes are the chunk's draw objects for its
 * static pieces — a chunk adds one draw call per material set it uses.
 *
 * spec: CITY-RENDER-R008.4 — before the meshes exist, every instance
 * registers with its class: the class once through `registerLodClass`
 * (additive — a class already registered stays as it is), the instance
 * with its definition and its spot in the registry.
 */
export function loadChunk(chunk: Chunk, materialFor: (materialClass: string) => THREE.Material): THREE.BatchedMesh[] {
  const ids = chunkInstanceIds(chunk)
  for (let i = 0; i < chunk.pieces.length; i++) {
    const piece = chunk.pieces[i]
    if (!getLodClass(piece.materialClass)) registerLodClass(piece.materialClass)
    const id = ids[i]
    defineStandardLOD(id)
    const e = piece.matrix.elements
    chunkLodInstances.set(id, { objectId: id, materialClass: piece.materialClass, x: e[12], y: e[13], z: e[14] })
  }
  return batchChunk(chunk.pieces, materialFor)
}

// spec: CITY-PERF-R003 -- the chunk stream: a chunk loads only the families
// its forms use, through the kit loader, and an unload disposes every
// geometry, material and instance buffer the chunk held.
/** What a loaded chunk holds: its geometries, released by `dispose`. */
export interface ChunkHold {
  /** The geometries the chunk holds; 0 once disposed. */
  geometryCount: number
  /** Dispose the chunk's geometries, materials and instance buffers. */
  dispose(): void
}

/** The chunk stream: loads a chunk's forms' families, unloads and disposes a chunk. */
export interface ChunkStream {
  load(cx: number, cz: number): ChunkHold
  unload(cx: number, cz: number, hold: ChunkHold): void
}

/** The load radius in chunks at each quality tier. */
const LOAD_RADIUS: Record<QualityTier, number> = { low: 2, medium: 3, high: 4 }

// A numeric chunk key keeps the frame-loop path allocation-free: the key is
// (cx, cz) biased into range and packed, decoded with integer maths only.
const KEY_SPAN = 65536
const keyOf = (cx: number, cz: number): number => (cx + 32768) * KEY_SPAN + (cz + 32768)

/**
 * Update which chunks the camera holds: load every chunk within the tier's
 * load radius, and unload and dispose every loaded chunk beyond the radius
 * plus one. The loaded set stays inside the disk of radius plus one — at
 * tier medium at most 49 chunks — and an unloaded chunk leaves no geometry.
 */
export function updateChunks(
  camera: { x: number; z: number },
  tier: QualityTier,
  stream: ChunkStream,
  loaded: Map<number, ChunkHold>,
): void {
  const radius = LOAD_RADIUS[tier]
  const ccx = Math.floor(camera.x / CHUNK_SIZE)
  const ccz = Math.floor(camera.z / CHUNK_SIZE)
  const band = radius + 1
  for (const [key, hold] of loaded) {
    const cx = Math.floor(key / KEY_SPAN) - 32768
    const cz = (key % KEY_SPAN) - 32768
    const dx = cx - ccx
    const dz = cz - ccz
    if (dx * dx + dz * dz > band * band) {
      loaded.delete(key)
      stream.unload(cx, cz, hold)
    }
  }
  for (let cx = ccx - radius; cx <= ccx + radius; cx++) {
    for (let cz = ccz - radius; cz <= ccz + radius; cz++) {
      const dx = cx - ccx
      const dz = cz - ccz
      if (dx * dx + dz * dz > radius * radius) continue
      const key = keyOf(cx, cz)
      if (!loaded.has(key)) loaded.set(key, stream.load(cx, cz))
    }
  }
}
