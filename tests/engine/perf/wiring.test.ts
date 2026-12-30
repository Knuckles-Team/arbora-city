// spec: CITY-PERF-R012.5
/**
 * @file wiring.test.ts
 * @description CITY-PERF-R012.5: a chunk crossing the load radius moves
 * from the full set to the ring and impostor sets — the queue prunes, the
 * rings and the impostors take the far field — and no chunk is generated
 * on the main thread: generation goes through the queue alone.
 */
import { describe, expect, it } from 'vitest'
import { updateChunks, type ChunkHold, type ChunkStream, type ChunkWiring } from '../../../src/engine/core/chunks'
import { CHUNK_SIZE } from '../../../src/engine/core/terrain'
import { update as impostorUpdate, type FarBuilding, type ImpostorFrame } from '../../../src/engine/core/render3d/impostors'
import type { QualityTier } from '../../../src/engine/arch/profiles'

describe('chunk wiring', () => {
  // spec: CITY-PERF-R012.5
  it('chunks_move_between_near_and_far', () => {
    // The stream stub: the main-thread side only loads and unloads forms.
    const loads: Array<[number, number]> = []
    const unloads: Array<[number, number]> = []
    const stream: ChunkStream = {
      load: (cx, cz): ChunkHold => {
        loads.push([cx, cz])
        return { geometryCount: 1, dispose: () => {} }
      },
      unload: (cx, cz): void => {
        unloads.push([cx, cz])
      },
    }

    // The far-field seams: the queue records every request, the rings
    // record every camera they sync, and the impostors drive the real
    // frame update of R012.3 over one building.
    const requests: Array<[number, number]> = []
    let cancels = 0
    const ringCameras: Array<{ x: number; z: number }> = []
    const buildings: readonly FarBuilding[] = [{ class: 'house', x: 2.5 * CHUNK_SIZE, z: CHUNK_SIZE / 2 }]
    const baked = new Set<string>()
    const frames: ImpostorFrame[] = []
    const wiring: ChunkWiring = {
      genQueue: {
        request: (cx, cz): boolean => {
          requests.push([cx, cz])
          return true
        },
        cancelBeyondRadius: (): number => {
          cancels += 1
          return 1
        },
      },
      terrainRings: {
        update: (camera): void => {
          ringCameras.push({ x: camera.x, z: camera.z })
        },
      },
      impostors: (camera): void => {
        frames.push(impostorUpdate(camera, buildings, baked))
      },
    }

    // The camera stands at chunk (0, 0): tier medium fills the disk of
    // radius 3. Every chunk of the disk is requested through the queue —
    // generation goes to the worker, never the main thread — and built as
    // a full chunk.
    const near = { x: CHUNK_SIZE / 2, z: CHUNK_SIZE / 2 }
    const loaded = new Map<number, ChunkHold>()
    updateChunks(near, 'medium' as QualityTier, stream, loaded, wiring)
    expect(loads).toContainEqual([2, 0])
    expect(requests).toContainEqual([2, 0])
    // Every built chunk was requested through the queue: no chunk is
    // generated on the main thread — the queue is the only generation
    // seam the wiring drives, and the stream only loads and unloads forms.
    expect(requests.length).toBe(loads.length)
    // No chunk crossed yet: the far seams stand still.
    expect(cancels).toBe(0)
    expect(ringCameras).toHaveLength(0)

    // The camera flies 12 chunks away: chunk (2, 0) crosses the radius.
    const far = { x: 12.5 * CHUNK_SIZE, z: CHUNK_SIZE / 2 }
    updateChunks(far, 'medium' as QualityTier, stream, loaded, wiring)
    // It leaves the full set: its hold unloads and disposes...
    expect(unloads).toContainEqual([2, 0])
    // ...the queue prunes what fell beyond the radius plus one, and the
    // ring and impostor sets take the far field with the new camera.
    expect(cancels).toBe(1)
    expect(ringCameras).toContainEqual(far)
    // The crossed chunk's building draws as an impostor now, not geometry.
    expect(frames[0]?.draws).toEqual([{ class: 'house', instances: 1 }])

    // The camera returns: the chunk re-enters the disk, is requested
    // through the queue again and built as a full chunk again.
    loads.length = 0
    requests.length = 0
    updateChunks(near, 'medium' as QualityTier, stream, loaded, wiring)
    expect(loads).toContainEqual([2, 0])
    expect(requests).toContainEqual([2, 0])
  })
})
