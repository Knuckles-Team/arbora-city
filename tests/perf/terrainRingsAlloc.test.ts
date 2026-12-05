/**
 * @file terrainRingsAlloc.test.ts
 * @description CITY-PERF-R012.7: a steady-state `terrainRings.update` call allocates nothing. Once the island has its rings,
 * 5,000 calls with a still camera and 5,000 with a camera that moves 1 m a call (every chunk stays far, so nothing builds or
 * drops) leave the forced-GC heap where it started, within 64 KiB of measurement noise. A temporary array, closure or string
 * per call would add hundreds of kilobytes: the collection pauses of the 120 fps frame are the cost this guards. It runs in
 * the `perf` vitest project, which sets `--expose-gc` (`pnpm run perf`).
 */
// spec: CITY-PERF-R012.7
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { createTerrainRings } from '../../src/engine/core/render3d/terrainRings'
import { CHUNK_COUNT } from '../../src/engine/core/terrain'

const CALLS = 5000
const MAX_GROWTH_BYTES = 64 * 1024

function forceGC(): void {
  const gc = (globalThis as { gc?: () => void }).gc
  if (typeof gc !== 'function') throw new Error('terrainRingsAlloc needs --expose-gc (NODE_OPTIONS=--expose-gc)')
  gc()
}

const heapUsed = (): number => process.memoryUsage().heapUsed

describe('the ring update allocates nothing in steady state', () => {
  it('steady_state_update_allocates_nothing', () => {
    const rings = createTerrainRings({ scene: new THREE.Scene(), seed: 42, loadRadius: 1 })
    while (rings.rings.size < CHUNK_COUNT * CHUNK_COUNT) rings.update({ x: 0, z: 0 })
    for (let i = 0; i < 200; i++) rings.update({ x: i, z: 0 }) // warm the steady-state path
    forceGC()
    const before = heapUsed()
    for (let i = 0; i < CALLS; i++) rings.update({ x: 0, z: 0 })
    for (let i = 0; i < CALLS; i++) rings.update({ x: i * 0.001, z: i * 0.001 })
    forceGC()
    const growth = heapUsed() - before
    expect(rings.rings.size).toBe(CHUNK_COUNT * CHUNK_COUNT)
    expect(growth, `RING_UPDATE_ALLOCATES the heap grew ${growth} bytes over ${2 * CALLS} steady-state calls`).toBeLessThanOrEqual(MAX_GROWTH_BYTES)
    rings.dispose()
  })
})
