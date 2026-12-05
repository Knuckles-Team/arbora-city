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
// spec: CITY-PERF-R012.4, CITY-PERF-R012.7
import * as THREE from 'three'
import {
  CHUNK_COUNT,
  CHUNK_SIZE,
  SAMPLES_PER_EDGE,
  generateTerrainRingHeights,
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
  /** Sync the rings with the camera — near chunks drop, the nearest missing far chunks are built (at most RINGS_PER_UPDATE). */
  update(camera: { x: number; z: number }): void
  /** Remove every ring from the scene and free its geometry and material. */
  dispose(): void
  /** The meshes currently owned, keyed by `<cx>,<cz>`. */
  readonly rings: ReadonlyMap<string, THREE.Mesh>
}

/** The most rings one `update` call builds, so ring work never stalls a frame (CITY-PERF-R012.7). */
export const RINGS_PER_UPDATE = 2

/** Build one ring mesh for one chunk, from the heightfield at the ring samples only. */
function buildRingMesh(seed: number, cx: number, cz: number): { geometry: THREE.BufferGeometry } {
  const heights = generateTerrainRingHeights(seed, cx, cz)
  const positions = new Float32Array(RING_VERTICES * 3)
  for (let j = 0; j < RING_SAMPLES; j++) {
    for (let i = 0; i < RING_SAMPLES; i++) {
      const vertex = (j * RING_SAMPLES + i) * 3
      positions[vertex] = cx * CHUNK_SIZE + i * RING_SPACING
      positions[vertex + 1] = heights[j * RING_SAMPLES + i]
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
  const rings = new Map<string, THREE.Mesh>()
  const sharedMaterial = new THREE.MeshLambertMaterial({ color: 0x496047, side: THREE.DoubleSide })

  // The per-call scan allocates nothing: a flag per chunk, the centres inline and squared distances (CITY-PERF-R012.7).
  const built = new Uint8Array(CHUNK_COUNT * CHUNK_COUNT)
  const radiusSq = loadRadius * loadRadius
  const nextIndex = new Int32Array(RINGS_PER_UPDATE)
  const nextDist = new Float64Array(RINGS_PER_UPDATE)

  const distanceSq = (cx: number, cz: number, camera: { x: number; z: number }): number => {
    if (options.chunkCenter) {
      const centre = options.chunkCenter(cx, cz)
      return (centre.x - camera.x) ** 2 + (centre.z - camera.z) ** 2
    }
    const dx = (cx + 0.5) * CHUNK_SIZE - camera.x
    const dz = (cz + 0.5) * CHUNK_SIZE - camera.z
    return dx * dx + dz * dz
  }

  const disposeRing = (key: string, index: number): void => {
    const mesh = rings.get(key)
    if (!mesh) return
    scene.remove(mesh)
    mesh.geometry.dispose()
    rings.delete(key)
    built[index] = 0
  }

  const update = (camera: { x: number; z: number }): void => {
    // An existing ring whose chunk just went near: drop it.
    for (const [key, mesh] of rings) {
      const index = mesh.userData.index as number
      if (distanceSq(index % CHUNK_COUNT, Math.floor(index / CHUNK_COUNT), camera) <= radiusSq) disposeRing(key, index)
    }
    // Far chunks with no ring: build the nearest few, at most RINGS_PER_UPDATE a call (CITY-PERF-R012.7).
    let count = 0
    for (let index = 0; index < built.length; index++) {
      if (built[index] === 1) continue
      const d = distanceSq(index % CHUNK_COUNT, Math.floor(index / CHUNK_COUNT), camera)
      if (d <= radiusSq) continue
      if (count === RINGS_PER_UPDATE && d >= nextDist[count - 1]) continue
      let at = count < RINGS_PER_UPDATE ? count : count - 1
      while (at > 0 && nextDist[at - 1] > d) {
        nextDist[at] = nextDist[at - 1]
        nextIndex[at] = nextIndex[at - 1]
        at--
      }
      nextDist[at] = d
      nextIndex[at] = index
      if (count < RINGS_PER_UPDATE) count++
    }
    for (let n = 0; n < count; n++) {
      const index = nextIndex[n]
      const cx = index % CHUNK_COUNT
      const cz = Math.floor(index / CHUNK_COUNT)
      const key = `${cx},${cz}`
      const { geometry } = buildRingMesh(seed, cx, cz)
      const mesh = new THREE.Mesh(geometry, sharedMaterial)
      mesh.name = `terrain-ring:${key}`
      mesh.userData.index = index
      mesh.frustumCulled = true
      scene.add(mesh)
      rings.set(key, mesh)
      built[index] = 1
    }
  }

  const dispose = (): void => {
    for (const [key, mesh] of [...rings]) disposeRing(key, mesh.userData.index as number)
    sharedMaterial.dispose()
  }

  return {
    update,
    dispose,
    rings,
  }
}
