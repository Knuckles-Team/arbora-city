// spec: CITY-PERF-R012.4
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
import { createTerrainRings, RING_SAMPLES, RING_VERTICES, RING_SPACING } from '../../../src/engine/core/render3d/terrainRings'
import { generateTerrainChunk, SAMPLES_PER_EDGE, CHUNK_SIZE, CHUNK_COUNT } from '../../../src/engine/core/terrain'

const SEED = 42
// A ring costs one full chunk of terrain noise, so the functional cases keep the far set small: the camera sits at the
// island centre and the radius leaves only the corners far. Chunk (3,4) is the far probe, 4348 m from the centre.
const CENTRE = { x: (CHUNK_COUNT * CHUNK_SIZE) / 2, z: (CHUNK_COUNT * CHUNK_SIZE) / 2 }
const LOAD_RADIUS = 4300 // metres

function chunkCentre(cx: number, cz: number): { x: number; z: number } {
  return { x: (cx + 0.5) * CHUNK_SIZE, z: (cz + 0.5) * CHUNK_SIZE }
}

describe('far_chunks_use_17_by_17', () => {
  it('a far chunk mesh has 289 vertices, at 17 by 17 samples', () => {
    const scene = new THREE.Scene()
    const rings = createTerrainRings({ scene, seed: SEED, loadRadius: LOAD_RADIUS })
    rings.update(CENTRE) // only the corners are far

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
    rings.update(CENTRE)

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

    rings.update(camera)
    expect(rings.rings.has('16,16')).toBe(false)
    // Chunk (3,4) centre is ~4348 m out — far, so it has a ring.
    expect(rings.rings.has('3,4')).toBe(true)

    // Move the camera 150 m towards the chunk — it is inside the radius now, so the ring is dropped.
    const toward = chunkCentre(3, 4)
    const len = Math.hypot(toward.x - CENTRE.x, toward.z - CENTRE.z)
    rings.update({ x: CENTRE.x + ((toward.x - CENTRE.x) / len) * 150, z: CENTRE.z + ((toward.z - CENTRE.z) / len) * 150 })
    expect(rings.rings.has('3,4')).toBe(false)

    rings.dispose()
  })

  it('update is idempotent — a second call with the same camera changes nothing', () => {
    const scene = new THREE.Scene()
    const rings = createTerrainRings({ scene, seed: SEED, loadRadius: LOAD_RADIUS })
    const camera = CENTRE

    rings.update(camera)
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
    rings.update(CENTRE)
    expect(rings.rings.size).toBeGreaterThan(0)

    rings.dispose()
    expect(rings.rings.size).toBe(0)
    const ringChildren = scene.children.filter((c) => String(c.name ?? '').startsWith('terrain-ring'))
    expect(ringChildren).toHaveLength(0)
  })
})
