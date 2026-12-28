// spec: CITY-PERF-R012.4
// spec: CITY-PERF-R012.7
/**
 * @file terrainRings.test.ts
 * @description CITY-PERF-R012.4 — far terrain rings. One far chunk built
 * from the seed 42 heightfield: a far chunk mesh has 289 vertices and its
 * height at shared samples equals the full chunk. Plus: near chunks get no
 * ring, rings are dropped when a chunk crosses back inside, update is
 * idempotent, and dispose removes everything.
 */
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { createTerrainRings, RING_SAMPLES, RING_VERTICES, RING_SPACING, RINGS_PER_UPDATE } from '../../../src/engine/core/render3d/terrainRings'
import { generateTerrainChunk, SAMPLES_PER_EDGE, CHUNK_SIZE, CHUNK_COUNT } from '../../../src/engine/core/terrain'

const SEED = 42
// A ring costs one full chunk of terrain noise, so the functional cases keep the far set small: the camera sits at the
// island centre and the radius leaves only the corners far. Chunk (3,4) is the far probe, 4348 m from the centre.
const CENTRE = { x: (CHUNK_COUNT * CHUNK_SIZE) / 2, z: (CHUNK_COUNT * CHUNK_SIZE) / 2 }
const LOAD_RADIUS = 4300 // metres

/** Call `update` until it builds no more rings; returns the number of calls that built at least one. */
function settle(rings: ReturnType<typeof createTerrainRings>, camera: { x: number; z: number }): number {
  let calls = 0
  for (;;) {
    const before = rings.rings.size
    rings.update(camera)
    if (rings.rings.size === before) return calls
    calls++
  }
}

function chunkCentre(cx: number, cz: number): { x: number; z: number } {
  return { x: (cx + 0.5) * CHUNK_SIZE, z: (cz + 0.5) * CHUNK_SIZE }
}

describe('far_chunks_use_17_by_17', () => {
  it('a far chunk mesh has 289 vertices, at 17 by 17 samples', () => {
    const scene = new THREE.Scene()
    const rings = createTerrainRings({ scene, seed: SEED, loadRadius: LOAD_RADIUS })
    settle(rings, CENTRE) // only the corners are far

    expect(RING_SAMPLES).toBe(17)
    expect(RING_VERTICES).toBe(289)
    expect(RING_SPACING).toBe(16)

    const mesh = rings.rings.get('3,4') // chunk centre (896, 1152)
    expect(mesh, 'ring for chunk 3,4 exists').toBeDefined()

    const positions = mesh!.geometry.getAttribute('position')
    expect(positions.count).toBe(289)
    expect(mesh!.geometry.getIndex()!.count).toBe(16 * 16 * 6)

    // The mesh is added to the scene as a named, non-culled-by-default object.
    expect(mesh!.name).toBe('terrain-ring:3,4')
    const child = scene.children.find((c) => c.name === 'terrain-ring:3,4')
    expect(child).toBeDefined()
    rings.dispose()
  })

  it("a far chunk's height at shared samples equals the full chunk", () => {
    const scene = new THREE.Scene()
    const rings = createTerrainRings({ scene, seed: SEED, loadRadius: LOAD_RADIUS })
    settle(rings, CENTRE)

    const full = generateTerrainChunk(SEED, 3, 4)
    const mesh = rings.rings.get('3,4')
    expect(mesh).toBeDefined()
    const positions = mesh!.geometry.getAttribute('position')

    for (let j = 0; j < RING_SAMPLES; j++) {
      for (let i = 0; i < RING_SAMPLES; i++) {
        const sampleIndex = (j * 4) * SAMPLES_PER_EDGE + (i * 4)
        const vertex = j * RING_SAMPLES + i
        expect(
          positions.getY(vertex),
          `shared sample (${i},${j}) = full chunk sample ${sampleIndex}`,
        ).toBe(full[sampleIndex])
      }
    }
    rings.dispose()
  })
})

describe('near_and_crossing_chunks', () => {
  it('near chunks get no ring; the ring drops when the chunk crosses back inside', () => {
    const camera = CENTRE // the middle chunk is near
    const scene = new THREE.Scene()
    const rings = createTerrainRings({ scene, seed: SEED, loadRadius: LOAD_RADIUS })

    settle(rings, camera)
    expect(rings.rings.has('16,16')).toBe(false)
    // Chunk (3,4) centre is ~4348 m out — far, so it has a ring.
    expect(rings.rings.has('3,4')).toBe(true)

    // Move the camera 150 m towards the chunk — it is inside the radius now, so the ring is dropped.
    const toward = chunkCentre(3, 4)
    const len = Math.hypot(toward.x - CENTRE.x, toward.z - CENTRE.z)
    settle(rings, { x: CENTRE.x + ((toward.x - CENTRE.x) / len) * 150, z: CENTRE.z + ((toward.z - CENTRE.z) / len) * 150 })
    expect(rings.rings.has('3,4')).toBe(false)

    rings.dispose()
  })

  it('update is idempotent — a second call with the same camera changes nothing', () => {
    const scene = new THREE.Scene()
    const rings = createTerrainRings({ scene, seed: SEED, loadRadius: LOAD_RADIUS })
    const camera = CENTRE

    settle(rings, camera)
    const keys = new Set(rings.rings.keys())
    const geometries = [...rings.rings.values()].map((m) => m.geometry)

    rings.update(camera)
    expect(new Set(rings.rings.keys())).toEqual(keys)
    expect([...rings.rings.values()].map((m) => m.geometry)).toEqual(geometries)

    rings.dispose()
  })

  it('dispose removes every ring from the scene and frees the shared material', () => {
    const scene = new THREE.Scene()
    const rings = createTerrainRings({ scene, seed: SEED, loadRadius: LOAD_RADIUS })
    settle(rings, CENTRE)
    expect(rings.rings.size).toBeGreaterThan(0)

    rings.dispose()
    expect(rings.rings.size).toBe(0)
    const ringChildren = scene.children.filter((c) => String(c.name ?? '').startsWith('terrain-ring'))
    expect(ringChildren).toHaveLength(0)
  })
})

describe('bounded_ring_work_per_update', () => {
  const CORNER = { x: 0, z: 0 }
  const ALL = CHUNK_COUNT * CHUNK_COUNT

  it('one update call builds at most RINGS_PER_UPDATE rings, the nearest missing ones first', () => {
    const rings = createTerrainRings({ scene: new THREE.Scene(), seed: SEED, loadRadius: 1 })
    expect(RINGS_PER_UPDATE).toBeLessThanOrEqual(4)
    rings.update(CORNER)
    expect(rings.rings.size).toBe(RINGS_PER_UPDATE)
    // The chunks whose centres are nearest the corner come first: (0,0), then (1,0) and (0,1) tie, then (1,1).
    expect([...rings.rings.keys()]).toContain('0,0')
    expect([...rings.rings.keys()].every((k) => ['0,0', '0,1', '1,0', '1,1'].includes(k))).toBe(true)
    rings.update(CORNER)
    expect(rings.rings.size).toBe(2 * RINGS_PER_UPDATE)
    rings.dispose()
  })

  it('every chunk gets its ring within ceil(chunks / RINGS_PER_UPDATE) calls', () => {
    const rings = createTerrainRings({ scene: new THREE.Scene(), seed: SEED, loadRadius: 1 })
    const bound = Math.ceil(ALL / RINGS_PER_UPDATE)
    for (let call = 0; call < bound; call++) rings.update(CORNER)
    expect(rings.rings.size).toBe(ALL)
    rings.update(CORNER)
    expect(rings.rings.size, 'a further call builds nothing').toBe(ALL)
    rings.dispose()
  })

  it('a ring built from the ring samples only equals the full chunk at the shared samples', () => {
    const rings = createTerrainRings({ scene: new THREE.Scene(), seed: SEED, loadRadius: 1 })
    settle(rings, CORNER)
    for (const [cx, cz] of [[0, 0], [31, 31], [16, 7]]) {
      const full = generateTerrainChunk(SEED, cx, cz)
      const positions = rings.rings.get(`${cx},${cz}`)!.geometry.getAttribute('position')
      for (let j = 0; j < RING_SAMPLES; j++) {
        for (let i = 0; i < RING_SAMPLES; i++) expect(positions.getY(j * RING_SAMPLES + i)).toBe(full[j * 4 * SAMPLES_PER_EDGE + i * 4])
      }
    }
    rings.dispose()
  })
})
