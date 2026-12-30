// spec: CITY-PERF-R009
/**
 * @file leaks.test.ts
 * @description CITY-PERF-R009 — leak monitoring: after each chunk unload,
 * `checkLeaks` compares `renderer.info.memory.geometries` and `.textures`
 * with the sum expected for the loaded chunks plus the fixed scene. A
 * difference emits the handle event `perf.leak` with the counts and logs
 * one warning. One geometry kept by a test hook outlives its chunk: one
 * `perf.leak` event with a geometry difference of 1.
 */
import { describe, expect, it, vi } from 'vitest'
import { updateChunks, type ChunkHold, type ChunkStream } from '../../../src/engine/core/chunks'
import { checkLeaks, type PerfLeakEvent } from '../../../src/engine/core/perf'
import { CHUNK_SIZE } from '../../../src/engine/core/terrain'

describe('CITY-PERF-R009 leak monitoring', () => {
  // spec: CITY-PERF-R009
  it('a_kept_geometry_raises_perf_leak', () => {
    // The renderer's memory counters: the fixed scene holds 5 geometries
    // and no textures.
    const info = { geometries: 5, textures: 0 }
    // The chunk stream: only chunk (0, 0) holds a geometry set — three
    // geometries, and the test hook keeps one of them alive: the hold
    // disposes two, and the third outlives the chunk. The stream records
    // which chunks unload.
    const unloaded: [number, number][] = []
    const stream: ChunkStream = {
      load(cx: number, cz: number): ChunkHold {
        if (cx !== 0 || cz !== 0) return { geometryCount: 0, dispose() {} }
        info.geometries += 3
        return { geometryCount: 3, dispose() { info.geometries -= 2 } }
      },
      unload(cx: number, cz: number, hold: ChunkHold): void {
        hold.dispose()
        unloaded.push([cx, cz])
      },
    }
    // Load a chunk at medium (load radius 3), then fly 40 chunks away: the
    // chunk unloads and its hold disposes, but the kept geometry stays.
    const loaded = new Map<number, ChunkHold>()
    updateChunks({ x: 0, z: 0 }, 'medium', stream, loaded)
    updateChunks({ x: 40 * CHUNK_SIZE, z: 0 }, 'medium', stream, loaded)
    expect(unloaded).toContainEqual([0, 0])
    expect(info.geometries).toBe(6)

    // The sum expected for the loaded chunks (none) plus the fixed scene:
    // 5 geometries, no textures. The renderer holds 6: one kept geometry.
    const events: { event: string; payload: PerfLeakEvent }[] = []
    const emit = (event: string, payload: PerfLeakEvent): void => {
      events.push({ event, payload })
    }
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    checkLeaks(info, { geometries: 5, textures: 0 }, emit)
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()

    // One perf.leak event names the kept geometry: the counts and the
    // difference of one geometry.
    expect(events).toHaveLength(1)
    expect(events[0].event).toBe('perf.leak')
    expect(events[0].payload.geometries).toBe(6)
    expect(events[0].payload.expectedGeometries).toBe(5)
    expect(events[0].payload.geometryDelta).toBe(1)
    expect(events[0].payload.textureDelta).toBe(0)

    // No difference: no event and no warning.
    events.length = 0
    const warn2 = vi.spyOn(console, 'warn').mockImplementation(() => {})
    checkLeaks({ geometries: 5, textures: 0 }, { geometries: 5, textures: 0 }, emit)
    expect(warn2).not.toHaveBeenCalled()
    warn2.mockRestore()
    expect(events).toHaveLength(0)
  })
})