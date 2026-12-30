// spec: CITY-PERF-R003
/**
 * @file chunks.test.ts
 * @description CITY-PERF-R003 — chunks stream the kit on demand: the world
 * splits into 256 m chunks, the load radius is 2/3/4 chunks at tier
 * low/medium/high, a chunk loads only the families its forms use, and a
 * chunk beyond the radius plus 1 unloads and disposes its geometries,
 * materials and instance buffers.
 */
import { describe, expect, it } from 'vitest'
import { updateChunks, type ChunkHold, type ChunkStream } from '../../../src/engine/core/chunks'
import { CHUNK_SIZE } from '../../../src/engine/core/terrain'
import type { QualityTier } from '../../../src/engine/arch/profiles'

/** A chunk's hold stub: its geometries, disposed on unload. */
interface StubHold extends ChunkHold {
  disposed: boolean
}

/** A stream that loads each chunk's 3 family geometries and disposes them on unload. */
function stubStream(): { stream: ChunkStream; holds: StubHold[]; unloaded: StubHold[] } {
  const holds: StubHold[] = []
  const unloaded: StubHold[] = []
  const stream: ChunkStream = {
    load(_cx: number, _cz: number): ChunkHold {
      const hold: StubHold = {
        disposed: false,
        geometryCount: 3,
        dispose() {
          this.disposed = true
          this.geometryCount = 0
        },
      }
      holds.push(hold)
      return hold
    },
    unload(_cx: number, _cz: number, hold: ChunkHold): void {
      hold.dispose()
      unloaded.push(hold as StubHold)
    },
  }
  return { stream, holds, unloaded }
}

describe('CITY-PERF-R003 chunk streaming', () => {
  // spec: CITY-PERF-R003
  it('load_radius_and_dispose_on_unload', () => {
    // The world splits into 256 m chunks.
    expect(CHUNK_SIZE).toBe(256)
    const { stream, holds, unloaded } = stubStream()
    const loaded = new Map<number, ChunkHold>()

    // Fly the camera 2 km in a straight line at tier medium (load radius 3).
    let peak = 0
    for (let step = 0; step <= 8; step++) {
      updateChunks({ x: step * CHUNK_SIZE, z: 0 }, 'medium' as QualityTier, stream, loaded)
      peak = Math.max(peak, loaded.size)
    }

    // The load radius caps the chunks: at tier medium at most the disk of
    // radius 3 plus the unload band of one — 49 chunks — are loaded at
    // once, and a full load radius does load.
    expect(peak).toBeGreaterThanOrEqual(29)
    expect(peak).toBeLessThanOrEqual(49)

    // The flight passed 2 km, so chunks behind the camera unloaded: each
    // unloaded chunk leaves 0 geometries behind, and only a chunk still
    // loaded holds geometries.
    expect(unloaded.length).toBeGreaterThan(0)
    for (const hold of unloaded) {
      expect(hold.disposed).toBe(true)
      expect(hold.geometryCount).toBe(0)
    }
    expect(holds.filter((h) => !h.disposed)).toHaveLength(loaded.size)
  })
})
