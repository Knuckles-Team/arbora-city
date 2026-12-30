/**
 * @file hud.test.ts
 * @description CITY-PERF-R007: the performance HUD and `CityHandle.getPerf()` report the same sample.
 */
// spec: CITY-PERF-R007
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setPinFetcher } from '../../../src/engine/core/assets'
import { loadedChunks, samplePerf } from '../../../src/engine/core/perf'
import { perfLines } from '../../../src/engine/core/perfHud'
import { mountCity } from '../../../src/engine/index'
import { createSimHost } from '../../../src/engine/runtime/sim.worker'
import type { SimMessage } from '../../../src/engine/runtime/messages'
import { createDemoSource } from '../../../src/source/demo/index'
import { startJolt } from '../../support/jolt'
import { startRecast } from '../../support/recast'

const diagnostics = { tier: 'high', backend: 'webgpu' as const, drawCalls: 41, triangles: 120_000, geometries: 33, textures: 12, programs: 9, avgFps: 60, floorFps: 50, slowFrames: 2, animationMs: 0.4, skinnedVisible: 12 }

beforeAll(async () => {
  await startRecast()
  await startJolt()
}, 60_000)

describe('the performance HUD', () => {
  let container: HTMLElement
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext
  let pending: FrameRequestCallback[] = []

  beforeEach(() => {
    container = document.createElement('div')
    document.body.append(container)
    pending = []
    // a frame pump the test drives, so the HUD runs for 3 s of frames without waiting
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => pending.push(cb))
    vi.stubGlobal('cancelAnimationFrame', () => undefined)
    originalGetContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, id: string, ...rest: unknown[]) {
      if (id !== '2d') return null
      return (originalGetContext as (i: string, ...a: unknown[]) => RenderingContext | null).call(this, id, ...rest)
    } as typeof HTMLCanvasElement.prototype.getContext
    setPinFetcher(() => Promise.reject(new Error('no kit in the unit suite')))
  })

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext
    vi.unstubAllGlobals()
    container.remove()
  })

  it('samples fps as p50 and p1 over 120 frames', () => {
    // 118 frames at 10 ms and two at 100 ms: the median is 100 fps and the slowest 1% is 10 fps
    const frames = [...Array.from({ length: 118 }, () => 10), 100, 100]
    const sample = samplePerf({ diagnostics, frameMs: frames, view: '3d', engineRefusals: [], buildings: [], snapshotTransport: 'transfer' })
    expect(sample.fpsP50).toBeCloseTo(100)
    expect(sample.fpsP1).toBeCloseTo(10)
    expect(sample.frameMs).toBe(100)
    // frames older than 120 do not count
    const old = samplePerf({ diagnostics, frameMs: [1000, ...frames], view: '3d', engineRefusals: [], buildings: [], snapshotTransport: 'transfer' })
    expect(old.fpsP1).toBeCloseTo(10)
    expect(samplePerf({ diagnostics, frameMs: [], view: '3d', engineRefusals: [], buildings: [], snapshotTransport: 'transfer' })).toMatchObject({ fpsP50: 0, fpsP1: 0, frameMs: 0 })
  })

  it('counts the chunks that hold buildings', () => {
    // a chunk is 8 cells of 10 m: 80 m
    expect(loadedChunks([{ x: 0, z: 0 }, { x: 79, z: 79 }, { x: 80, z: 0 }, { x: -1, z: 0 }])).toBe(3)
  })

  // spec: CITY-PERF-R007
  it('hud_and_handle_report_the_same_sample', async () => {
    const handle = mountCity(container, { source: createDemoSource(42), kitBaseUrl: '/city-kit', seed: 42, perfView: true })
    await vi.waitFor(() => expect(handle.getState().status).toBe('ready'), { timeout: 60_000 })
    // 3 s of 60 Hz frames through the frame pump
    let now = 1000
    for (let i = 0; i < 180; i++) {
      now += 1000 / 60
      const run = pending
      pending = []
      for (const cb of run) cb(now)
    }
    const section = await vi.waitFor(() => {
      const el = container.querySelector<HTMLElement>('[data-hud-section="perf"]')
      expect(el?.hidden).toBe(false)
      return el!
    })
    // refresh the HUD (4 Hz) and compare it with the handle for the same frame
    now += 300
    for (const cb of pending.splice(0)) cb(now)
    const sample = handle.getPerf()
    expect(sample.fpsP50).toBeGreaterThan(0)
    expect(sample.chunks).toBeGreaterThan(0)
    const lines = perfLines(sample)
    for (const line of lines) expect(section.textContent).toContain(line.split(':')[0])
    // the HUD's values are those of the handle: fps, draw calls, triangles, tier and chunks, compared as text
    for (const key of [`Draw calls: ${sample.drawCalls}`, `Triangles: ${sample.triangles}`, `Tier: ${sample.tier}`, `Chunks: ${sample.chunks}`, `Geometries: ${sample.geometries}`, `Textures: ${sample.textures}`]) {
      expect(section.textContent).toContain(key)
    }
    // F3 closes and opens it
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'F3' }))
    await vi.waitFor(() => expect(section.hidden).toBe(true))
    handle.dispose()
  })

  // spec: CITY-PERF-R014.4
  it('engine_numbers_reach_the_sample', async () => {
    // a clock that advances 2 ms per read: the three physics substeps of a tick take 6 ms and the crowd update 2 ms
    let clockMs = 0
    vi.spyOn(performance, 'now').mockImplementation(() => (clockMs += 2))
    const posted: SimMessage[] = []
    const host = createSimHost((m) => posted.push(m), { loadEngines: async () => [] })
    await host.handle({ type: 'init', seed: 42, mode: 'demo', startTimeS: 8 * 3600, speed: 1 })
    host.wake(0)
    host.wake(50)
    vi.restoreAllMocks()
    const snapshot = posted.filter((m): m is Extract<SimMessage, { type: 'snapshot' }> => m.type === 'snapshot').at(-1)!
    expect(snapshot.engine).toMatchObject({ physicsTickMs: 6, crowdTickMs: 2, crowdAgents: 0 })
    expect(snapshot.engine.wasmMemoryMiB).toBe(0)
    // the five fields reach the sample, and the HUD shows them
    const sample = samplePerf({ diagnostics, frameMs: [10], view: '3d', engineRefusals: [], buildings: [], engine: { ...snapshot.engine, wasmMemoryMiB: 192.5 }, snapshotTransport: 'transfer' })
    expect(sample).toMatchObject({ physicsTickMs: 6, crowdTickMs: 2, crowdAgents: 0, wasmMemoryMiB: 192.5, engineRefusals: [] })
    const text = perfLines(sample).join('\n')
    expect(text).toContain('Physics tick: 6.00 ms')
    expect(text).toContain('Crowd tick: 2.00 ms, 0 agents')
    expect(text).toContain('Wasm memory: 192.5 MiB')
    expect(text).toContain('Engines: ok')
    // a refused engine shows its code
    const refused = samplePerf({ diagnostics, frameMs: [10], view: '3d', engineRefusals: [{ id: 'jolt', reason: 'memory', refuses: ['EnterVehicle'] }], buildings: [], snapshotTransport: 'transfer' })
    expect(perfLines(refused).join('\n')).toContain('Engines: jolt memory')
  })
})
