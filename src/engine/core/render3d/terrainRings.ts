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
 * crossing the radius), reuses geometries across frames and never reads the
 * clock. Creation is world load: it allocates one mesh and one geometry per chunk
 * from a single position buffer, so `update` allocates nothing, building a ring
 * only fills its heights (CITY-PERF-R012.7).
 */
// spec: CITY-PERF-R012.4, CITY-PERF-R012.7
import * as THREE from 'three'
import {
  CHUNK_COUNT,
  CHUNK_SIZE,
  SAMPLES_PER_EDGE,
  generateTerrainRingHeights,
  warmPlotMeans,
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

/** Chunks that take every branch of the height function: district plots, the coast band, the open sea and inland. */
const WARM_UP_CHUNKS: readonly (readonly [number, number])[] = [
  [15, 15], [16, 16], [17, 14], [22, 1], [18, 15], [5, 16], [27, 16], [16, 4], [16, 28], [0, 0], [31, 31], [8, 8], [24, 24], [10, 22],
]

/** Rings filled at creation to warm the noise code, off the frame loop (CITY-PERF-R012.7). */
export const WARM_UP_RINGS = 56

/** The most rings one `update` call builds, so ring work never stalls a frame (CITY-PERF-R012.7). */
export const RINGS_PER_UPDATE = 1

/** One index buffer: every ring has the same 16 by 16 quad topology, so the rings share it. */
const SHARED_INDEX = (() => {
  const index = new Uint16Array((RING_SAMPLES - 1) * (RING_SAMPLES - 1) * 6)
  let at = 0
  for (let j = 0; j < RING_SAMPLES - 1; j++) {
    for (let i = 0; i < RING_SAMPLES - 1; i++) {
      const a = j * RING_SAMPLES + i
      const b = a + 1
      const c = a + RING_SAMPLES
      const d = c + 1
      index[at++] = a
      index[at++] = b
      index[at++] = c
      index[at++] = b
      index[at++] = d
      index[at++] = c
    }
  }
  return new THREE.BufferAttribute(index, 1)
})()

/** The height scratch a ring fill reads from. */
const heightScratch = new Float32Array(RING_VERTICES)

/** The floats of one ring's positions: one slot per chunk in one buffer. */
const SLOT_FLOATS = RING_VERTICES * 3

/** Create the ring layer for one scene. */
export function createTerrainRings(options: TerrainRingsOptions): TerrainRings {
  if (!Number.isInteger(options.seed)) throw new TypeError(`terrainRings: seed must be an integer, got ${options.seed}`)
  if (!Number.isFinite(options.loadRadius) || options.loadRadius <= 0) {
    throw new TypeError(`terrainRings: loadRadius must be a positive number, got ${options.loadRadius}`)
  }
  const { scene, seed, loadRadius } = options
  const total = CHUNK_COUNT * CHUNK_COUNT
  const rings = new Map<string, THREE.Mesh>()
  const sharedMaterial = new THREE.MeshLambertMaterial({ color: 0x496047, side: THREE.DoubleSide })
  const keys: string[] = Array.from({ length: total }, (_, i) => `${i % CHUNK_COUNT},${Math.floor(i / CHUNK_COUNT)}`)

  // World load: one mesh and one geometry per chunk, every position slot in one buffer with its x and z already set.
  const slots = new Float32Array(total * SLOT_FLOATS)
  const pool: THREE.Mesh[] = []
  for (let index = 0; index < total; index++) {
    const cx = index % CHUNK_COUNT
    const cz = Math.floor(index / CHUNK_COUNT)
    const positions = slots.subarray(index * SLOT_FLOATS, (index + 1) * SLOT_FLOATS)
    for (let j = 0; j < RING_SAMPLES; j++) {
      for (let i = 0; i < RING_SAMPLES; i++) {
        positions[(j * RING_SAMPLES + i) * 3] = cx * CHUNK_SIZE + i * RING_SPACING
        positions[(j * RING_SAMPLES + i) * 3 + 2] = cz * CHUNK_SIZE + j * RING_SPACING
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setIndex(SHARED_INDEX)
    geometry.computeBoundingSphere() // allocates the sphere once; a fill recomputes it in place
    const mesh = new THREE.Mesh(geometry, sharedMaterial)
    mesh.name = `terrain-ring:${keys[index]}`
    mesh.frustumCulled = true
    pool.push(mesh)
  }

  /** Fill one pooled ring with the heights at its ring samples; allocates nothing. */
  const fillRing = (index: number): void => {
    const mesh = pool[index]
    const geometry = mesh.geometry
    const heights = generateTerrainRingHeights(seed, index % CHUNK_COUNT, Math.floor(index / CHUNK_COUNT), heightScratch)
    const position = geometry.getAttribute('position') as THREE.BufferAttribute
    const positions = position.array as Float32Array
    for (let v = 0; v < RING_VERTICES; v++) positions[v * 3 + 1] = heights[v]
    position.needsUpdate = true
    geometry.computeBoundingSphere()
  }

  // World load also pays the first-run cost of the noise and fill code, so no frame does.
  warmPlotMeans(seed)
  for (let n = 0; n < WARM_UP_RINGS; n++) {
    const [wx, wz] = WARM_UP_CHUNKS[n % WARM_UP_CHUNKS.length]
    fillRing(wz * CHUNK_COUNT + wx)
  }

  // The per-call work allocates nothing: a flag per chunk, the centres inline and squared distances (CITY-PERF-R012.7).
  const built = new Uint8Array(total)
  // The indexes of the built rings, so the drop pass walks a typed array and never iterates the Map.
  const builtList = new Int32Array(total)
  let builtCount = 0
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

  const disposeRing = (index: number): void => {
    const key = keys[index]
    scene.remove(pool[index])
    rings.delete(key)
    built[index] = 0
  }

  // The nearest missing far chunks, at most RINGS_PER_UPDATE, into nextIndex; returns how many (CITY-PERF-R012.7).
  const scanNearestMissing = (camera: { x: number; z: number }): number => {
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
    return count
  }

  for (let n = 0; n < WARM_UP_RINGS; n++) scanNearestMissing({ x: 0, z: 0 }) // warm the scan too; it builds nothing

  const update = (camera: { x: number; z: number }): void => {
    // An existing ring whose chunk just went near: drop it. Walks the typed list; swap-removes without allocating.
    for (let n = 0; n < builtCount; ) {
      const index = builtList[n]
      if (distanceSq(index % CHUNK_COUNT, Math.floor(index / CHUNK_COUNT), camera) <= radiusSq) {
        disposeRing(index)
        builtList[n] = builtList[--builtCount]
      } else n++
    }
    const count = scanNearestMissing(camera)
    for (let n = 0; n < count; n++) {
      const index = nextIndex[n]
      fillRing(index)
      scene.add(pool[index])
      rings.set(keys[index], pool[index])
      built[index] = 1
      builtList[builtCount++] = index
    }
  }

  const dispose = (): void => {
    for (let n = 0; n < builtCount; n++) disposeRing(builtList[n])
    builtCount = 0
    for (const mesh of pool) mesh.geometry.dispose()
    sharedMaterial.dispose()
  }

  return {
    update,
    dispose,
    rings,
  }
}
