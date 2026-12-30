// spec: CITY-KIT-R017
/**
 * @file seating.test.ts
 * @description CITY-KIT-R017 — buildings stand on dry ground, seated at the
 * lowest corner on a plinth. The rendered triangulated ground is the only
 * height for placement: renderedGroundHeight equals a downward raycast onto
 * the built ground geometry within 0.0001 m at 10,000 seeded points; a shore
 * fixture whose analytic height passes but whose rendered surface dips below
 * the freeboard fails the dry check; every building of CITY_WORLD_SEED has
 * each corner at or above -0.06 m; and the scene carries one plinth per
 * building whose bottom is at or below lowY - 0.1, top at or above
 * highY + 0.15, with the body starting at the plinth top.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { GROUND_SIZE } from '../../../src/engine/core/layout'
import { buildCityCore } from '../../../src/engine/core/render3d/scene'
import {
  CITY_WORLD_SEED,
  FOUNDATION_FREEBOARD_M,
  MAX_PLINTH_RISE_M,
  SEA_LEVEL_M,
  generateRegionalMassing,
  isDryFootprint,
  isRegionalWater,
  regionalTerrainHeight,
  renderedGroundHeight,
  riverCentreAt,
  seatFootprint,
} from '../../../src/engine/core/worldgen'
import { mulberry32 } from '../../../src/engine/scene3d/generators/rng'

const SEED = 90210
const FREEBOARD = SEA_LEVEL_M + FOUNDATION_FREEBOARD_M

// The ground exactly as buildCityCore draws it: PlaneGeometry over
// GROUND_SIZE with 72 cells, rotated flat, water vertices at -1.25.
function builtGround(): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(GROUND_SIZE, GROUND_SIZE, 72, 72)
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    pos.setY(i, isRegionalWater(x, z, SEED) ? -1.25 : regionalTerrainHeight(x, z, SEED))
  }
  pos.needsUpdate = true
  geo.computeBoundingSphere()
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))
  mesh.updateMatrixWorld()
  return mesh
}

describe('CITY-KIT-R017 buildings stand on dry ground', () => {
  it('buildings_are_dry_on_the_rendered_ground_and_seated_on_plinths', () => {
    // Change 1, one surface: the rename is a hard cutover — no alias of
    // the old names survives in either file, and the freeboard threshold
    // the dry check uses is SEA_LEVEL_M + FOUNDATION_FREEBOARD_M = -0.06 m.
    const worldgenSrc = readFileSync(
      resolve(__dirname, '..', '..', '..', 'src', 'engine', 'core', 'worldgen.ts'),
      'utf8',
    )
    expect(worldgenSrc).not.toContain('islandSurfaceHeight')
    const sceneSrc = readFileSync(
      resolve(__dirname, '..', '..', '..', 'src', 'engine', 'core', 'render3d', 'scene.ts'),
      'utf8',
    )
    expect(sceneSrc).not.toContain('visibleGroundHeight')
    expect(sceneSrc).toContain('renderedGroundHeight')
    expect(FREEBOARD).toBeCloseTo(-0.06, 6)

    // renderedGroundHeight equals a downward raycast onto the built ground
    // geometry within 0.0001 m at 10,000 seeded points.
    const ground = builtGround()
    const raycaster = new THREE.Raycaster()
    const down = new THREE.Vector3(0, -1, 0)
    const rand = mulberry32(0x5eed10)
    for (let i = 0; i < 10_000; i++) {
      const x = (rand() - 0.5) * GROUND_SIZE * 0.98
      const z = (rand() - 0.5) * GROUND_SIZE * 0.98
      raycaster.set(new THREE.Vector3(x, 500, z), down)
      const hits = raycaster.intersectObject(ground, false)
      expect(hits.length, `the ray at (${x}, ${z}) hits the built ground`).toBeGreaterThan(0)
      expect(Math.abs(hits[0]!.point.y - renderedGroundHeight(x, z, SEED))).toBeLessThanOrEqual(0.0001)
    }

    // Change 2, the dry check on the rendered surface: a shore fixture
    // whose analytic height passes but whose rendered surface dips below
    // the freeboard fails; the river basin and its setback refuse too.
    let shore: [number, number] | null = null
    for (let x = -440; x <= 440 && !shore; x += 2) {
      for (let z = -440; z <= 440 && !shore; z += 2) {
        if (
          !isRegionalWater(x, z, SEED) &&
          regionalTerrainHeight(x, z, SEED) >= FREEBOARD &&
          renderedGroundHeight(x, z, SEED) < FREEBOARD
        ) {
          shore = [x, z]
        }
      }
    }
    expect(
      shore,
      'a shore point whose analytic height passes but whose rendered surface dips below the freeboard exists',
    ).not.toBeNull()
    expect(isDryFootprint({ x: shore![0], z: shore![1], w: 2, d: 2 }, 0, SEED)).toBe(false)
    const riverX = riverCentreAt(0)
    expect(isRegionalWater(riverX, 0, SEED)).toBe(true)
    expect(isDryFootprint({ x: riverX, z: 0, w: 6, d: 6 }, 0, SEED)).toBe(false)

    // Change 3, seating: seatFootprint reports the lowest and highest
    // rendered ground over the same samples; the rise limit is 2.5 m and a
    // footprint over the rise fails as a terrain-slope issue.
    expect(MAX_PLINTH_RISE_M).toBe(2.5)
    expect(worldgenSrc).toContain('terrain-slope')
    let dry: { x: number; z: number; w: number; d: number } | null = null
    for (let x = -320; x <= 320 && !dry; x += 20) {
      for (let z = -320; z <= 320 && !dry; z += 20) {
        if (isDryFootprint({ x, z, w: 8, d: 8 }, 0, SEED)) dry = { x, z, w: 8, d: 8 }
      }
    }
    expect(dry, 'a dry footprint exists').not.toBeNull()
    const seat = seatFootprint(dry!, 0, SEED)
    expect(seat.highY).toBeGreaterThanOrEqual(seat.lowY)

    // Every building of CITY_WORLD_SEED: each corner is at or above
    // -0.06 m — the generator places only through isDryFootprint.
    const massing = generateRegionalMassing(CITY_WORLD_SEED)
    expect(massing.length).toBeGreaterThan(0)
    for (const b of massing) {
      const sin = Math.sin(b.yaw ?? 0)
      const cos = Math.cos(b.yaw ?? 0)
      for (const [su, sv] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ] as const) {
        const u = (b.w / 2) * su
        const v = (b.d / 2) * sv
        const cx = b.x + u * cos + v * sin
        const cz = b.z - u * sin + v * cos
        expect(
          renderedGroundHeight(cx, cz),
          `the corner of the building at (${b.x}, ${b.z}) stands on dry ground`,
        ).toBeGreaterThanOrEqual(FREEBOARD)
      }
    }

    // Change 4, the plinth: the scene carries one plinth instance per
    // building, its bottom at or below lowY - 0.1, its top at or above
    // highY + 0.15, and the body starts at the plinth top.
    const scene = new THREE.Scene()
    buildCityCore(scene)
    const plinths: Array<{ x: number; z: number; bottom: number; top: number }> = []
    const bodies: Array<{ x: number; z: number; bottom: number }> = []
    let plinthCount = 0
    const mat = new THREE.Matrix4()
    const pos = new THREE.Vector3()
    const quat = new THREE.Quaternion()
    const scl = new THREE.Vector3()
    scene.traverse((obj) => {
      const mesh = obj as THREE.InstancedMesh
      if (!mesh.isInstancedMesh) return
      if (mesh.name === 'plinths') {
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, mat)
          mat.decompose(pos, quat, scl)
          plinths.push({ x: pos.x, z: pos.z, bottom: pos.y - scl.y / 2, top: pos.y + scl.y / 2 })
          plinthCount++
        }
      } else if (mesh.userData.marker === 'regional-massing') {
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, mat)
          mat.decompose(pos, quat, scl)
          bodies.push({ x: pos.x, z: pos.z, bottom: pos.y - scl.y / 2 })
        }
      }
    })
    expect(plinthCount, 'the plinth count equals the building count').toBe(massing.length)
    // instanceMatrix is float32: a component at a hundred metres carries
    // ~1.5e-5 of buffer rounding, so instances match their building by a
    // millimetre — the buildings are a metre apart, so the match is unique.
    const near = (v: { x: number; z: number }, x: number, z: number): boolean =>
      Math.abs(v.x - x) < 1e-3 && Math.abs(v.z - z) < 1e-3
    for (const b of massing) {
      const seatOfB = seatFootprint({ x: b.x, z: b.z, w: b.w, d: b.d }, b.yaw ?? 0)
      const plinth = plinths.find((p) => near(p, b.x, b.z))
      expect(plinth, `a plinth instance exists for the building at (${b.x}, ${b.z})`).toBeDefined()
      // The bounds are checked to 0.1 mm — three orders below the plinth's
      // 0.25 m engagement.
      expect(plinth!.bottom, 'the plinth bottom is at or below lowY - 0.1').toBeLessThanOrEqual(
        seatOfB.lowY - 0.1 + 1e-4,
      )
      expect(plinth!.top, 'the plinth top is at or above highY + 0.15').toBeGreaterThanOrEqual(
        seatOfB.highY + 0.15 - 1e-4,
      )
      const body = bodies.find((v) => near(v, b.x, b.z))
      expect(body, 'the body instance exists for the building').toBeDefined()
      expect(body!.bottom, 'the body starts at the plinth top').toBeCloseTo(plinth!.top, 4)
    }
  }, 600_000)
})
