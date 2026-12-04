/**
 * @file terrainRings.ts
 * @description Far terrain rings (CITY-PERF-R012.4): terrain beyond the load
 * radius — out to the island edge — draws as one ring mesh of 17 by 17
 * samples per chunk, built from every fourth sample of the heightfield
 * (65 by 65 at 4 m spacing → 17 by 17 at 16 m spacing).
 *
 * The ring layer owns nothing but the meshes it builds and the shared
 * material; update() keeps the rings in sync with the camera: chunks that
 * are near get no ring (the full chunk draws those), chunks that are far
 * get one (built once, reused across frames, removed again if they cross
 * back). The height comes from the same pure generateTerrainChunk of
 * CITY-PERF-R012.1, so a ring's height at a shared sample always equals the
 * full chunk's — the two views can never disagree.
 *
 * Deterministic and cheap: builds only on transitions (request, or a chunk
 * crossing the radius), reuses geometries across frames, never reads the
 * clock and never allocates per call.
 */
// spec: CITY-PERF-R012.4
import * as THREE from 'three'
import {
  CHUNK_COUNT,
  CHUNK_SIZE,
  SAMPLES_PER_EDGE,
  generateTerrainChunk,
} from '../terrain'

/** The samples per edge in a ring mesh: every fourth sample of the heightfield. */
export const RING_SAMPLES = Math.floor((SAMPLES_PER_EDGE - 1) / 4) + 1
/** Ring-mesh vertices: one per ring sample. */
export const RING_VERTICES = RING_SAMPLES * RING_SAMPLES
/** The distance between ring samples, in metres. */
export const RING_SPACING = 4 * 4 // every fourth sample of a 4 m spacing

/** What the caller passes each frame: the camera position in world metres. */
export interface TerrainRingsOptions {
  /** The scene the rings are added to. */
  scene: THREE.Scene
  /** The recipe seed the terrain is generated from. */
  seed: number
  /** The load radius, in metres; chunks beyond it get rings. */
  loadRadius: number
  /** Where a chunk centre sits; defaults to the terrain layout. */
  chunkCenter?: (cx: number, cz: number) => { x: number; z: number }
}

/** The terrain-ring layer's handle. */
export interface TerrainRings {
  /** Sync the rings with the camera — near chunks drop, far chunks are built. */
  update(camera: { x: number; z: number }): void
  /** Remove every ring from the scene and free its geometry and material. */
  dispose(): void
  /** The meshes currently owned, keyed by `<cx>,<cz>`. */
  readonly rings: ReadonlyMap<string, THREE.Mesh>
}

/** The default chunk-centre mapping: chunk (cx, cz) centre is at the terrain layout. */
const defaultChunkCenter = (cx: number, cz: number) => ({
  x: (cx + 0.5) * CHUNK_SIZE,
  z: (cz + 0.5) * CHUNK_SIZE,
})

/** Build one ring mesh for one chunk. The full chunk's heights, every fourth sample. */
function buildRingMesh(seed: number, cx: number, cz: number): { geometry: THREE.BufferGeometry } {
  const heights = generateTerrainChunk(seed, cx, cz)
  const positions = new Float32Array(RING_VERTICES * 3)
  for (let j = 0; j < RING_SAMPLES; j++) {
    for (let i = 0; i < RING_SAMPLES; i++) {
      const sampleIndex = (j * 4) * SAMPLES_PER_EDGE + (i * 4)
      const vertex = (j * RING_SAMPLES + i) * 3
      positions[vertex] = cx * CHUNK_SIZE + i * RING_SPACING
      positions[vertex + 1] = heights[sampleIndex]
      positions[vertex + 2] = cz * CHUNK_SIZE + j * RING_SPACING
    }
  }
  // Quads: (i, j), (i+1, j), (i, j+1), (i+1, j+1) → two triangles each.
  const index = new Uint16Array((RING_SAMPLES - 1) * (RING_SAMPLES - 1) * 6)
  let at = 0
  const vertexIndex = (i: number, j: number) => j * RING_SAMPLES + i
  for (let j = 0; j < RING_SAMPLES - 1; j++) {
    for (let i = 0; i < RING_SAMPLES - 1; i++) {
      const a = vertexIndex(i, j)
      const b = vertexIndex(i + 1, j)
      const c = vertexIndex(i, j + 1)
      const d = vertexIndex(i + 1, j + 1)
      index[at++] = a
      index[at++] = b
      index[at++] = c
      index[at++] = b
      index[at++] = d
      index[at++] = c
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setIndex(new THREE.BufferAttribute(index, 1))
  geometry.computeBoundingSphere()
  return { geometry }
}

/** Create the ring layer for one scene. */
export function createTerrainRings(options: TerrainRingsOptions): TerrainRings {
  if (!Number.isInteger(options.seed)) throw new TypeError(`terrainRings: seed must be an integer, got ${options.seed}`)
  if (!Number.isFinite(options.loadRadius) || options.loadRadius <= 0) {
    throw new TypeError(`terrainRings: loadRadius must be a positive number, got ${options.loadRadius}`)
  }
  const { scene, seed, loadRadius } = options
  const chunkCenter = options.chunkCenter ?? defaultChunkCenter
  const rings = new Map<string, THREE.Mesh>()
  const sharedMaterial = new THREE.MeshLambertMaterial({ color: 0x496047, side: THREE.DoubleSide })

  const distance = (cx: number, cz: number, camera: { x: number; z: number }): number => {
    const centre = chunkCenter(cx, cz)
    const dx = centre.x - camera.x
    const dz = centre.z - camera.z
    return Math.sqrt(dx * dx + dz * dz)
  }

  const disposeRing = (key: string): void => {
    const mesh = rings.get(key)
    if (!mesh) return
    scene.remove(mesh)
    mesh.geometry.dispose()
    rings.delete(key)
  }

  const update = (camera: { x: number; z: number }): void => {
    // An existing ring whose chunk just went near: drop it.
    for (const key of [...rings.keys()]) {
      const [cx, cz] = key.split(',').map(Number)
      if (distance(cx, cz, camera) <= loadRadius) disposeRing(key)
    }
    // A far chunk with no ring: build one.
    for (let cz = 0; cz < CHUNK_COUNT; cz++) {
      for (let cx = 0; cx < CHUNK_COUNT; cx++) {
        const key = `${cx},${cz}`
        if (rings.has(key)) continue
        if (distance(cx, cz, camera) <= loadRadius) continue
        const { geometry } = buildRingMesh(seed, cx, cz)
        const mesh = new THREE.Mesh(geometry, sharedMaterial)
        mesh.name = `terrain-ring:${key}`
        mesh.frustumCulled = true
        scene.add(mesh)
        rings.set(key, mesh)
      }
    }
  }

  const dispose = (): void => {
    for (const key of [...rings.keys()]) disposeRing(key)
    sharedMaterial.dispose()
  }

  return {
    update,
    dispose,
    rings,
  }
}
