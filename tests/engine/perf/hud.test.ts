// spec: CITY-PERF-R007
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountCity } from '../../../src/engine/index'
import { setPinFetcher } from '../../../src/engine/core/assets'
import { samplePerf, perfLines, PERF_HUD_FRAMES } from '../../../src/engine/core/perf'
import { createDemoSource } from '../../../src/source/index'

function fixtureSample() {
  // 120 frames at 15/16/17 ms — the p50 is 16 ms, p1 is the worst (17 ms).
  const frameTimesMs = Array.from({ length: PERF_HUD_FRAMES }, (_, i) => 15 + (i % 3))
  const sample = samplePerf({
    frameTimesMs,
    diagnostics: {
      tier: 'auto',
      drawCalls: 42,
      triangles: 1_500_000,
      geometries: 12,
      textures: 9,
      programs: 3,
      avgFps: 58,
      floorFps: 41,
      slowFrames: 4,
    },
    view: '3d',
    backend: 'webgl2',
    heapMB: 123.4,
    loadedChunks: 2,
  })
  return sample
}

describe('hud_and_handle_report_the_same_sample', () => {
  it('samplePerf derives fps p50/p1, frame time and the diagnostics into one sample', () => {
    const sample = fixtureSample()
    expect(sample.tier).toBe('auto')
    expect(sample.drawCalls).toBe(42)
    expect(sample.triangles).toBe(1_500_000)
    expect(sample.geometries).toBe(12)
    expect(sample.textures).toBe(9)
    expect(sample.view).toBe('3d')
    expect(sample.backend).toBe('webgl2')
    expect(sample.heapMB).toBe(123.4)
    expect(sample.loadedChunks).toBe(2)
    expect(sample.frameTimeMs).toBeGreaterThan(0)
    expect(sample.fpsP50).toBeGreaterThan(0)
    expect(sample.fpsP1).toBeGreaterThan(0)
    // Frame times are p50 of the frame times, not fps — a slower frame lowers p1fps.
    expect(sample.fpsP1).toBeLessThanOrEqual(sample.fpsP50)
  })

  it('perfLines renders the exact sample the HUD and the handle share', () => {
    const sample = fixtureSample()
    const lines = perfLines(sample)
    expect(lines.join('\n')).toContain(`FPS: ${sample.fpsP50.toFixed(1)} (p1 ${sample.fpsP1.toFixed(1)})`)
    expect(lines.join('\n')).toContain(`Frame time: ${sample.frameTimeMs.toFixed(1)} ms (p50)`)
    expect(lines.join('\n')).toContain('Draw calls: 42')
    expect(lines.join('\n')).toContain('Triangles: 1500000')
    expect(lines.join('\n')).toContain('Geometries: 12')
    expect(lines.join('\n')).toContain('Textures: 9')
    expect(lines.join('\n')).toContain('JS heap: 123.4 MB')
    expect(lines.join('\n')).toContain('Loaded chunks: 2')
    expect(lines.join('\n')).toContain('Tier: auto')
    expect(lines.join('\n')).toContain('Backend: webgl2')
  })

  it('a missing heap reports n/a instead of 0', () => {
    const sample = fixtureSample()
    const lines = perfLines({ ...sample, heapMB: null })
    expect(lines.join('\n')).toContain('JS heap: n/a')
  })

  // The mounted integration check: F3 opens the HUD and the HUD carries the
  // same sample getPerf() returns for the same frame.
  let container: HTMLElement
  const pending = new Set<number>()
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext

  beforeEach(() => {
    container = document.createElement('div')
    document.body.append(container)
    pending.clear()
    let next = 1
    vi.stubGlobal('requestAnimationFrame', (_cb: FrameRequestCallback) => {
      const id = next++
      pending.add(id)
      return id
    })
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      pending.delete(id)
    })
    originalGetContext = HTMLCanvasElement.prototype.getContext
    // The unit suite has no kit: every read fails at once, never through a socket.
    setPinFetcher(() => Promise.reject(new Error('no kit in the unit suite')))
  })

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext
    vi.unstubAllGlobals()
    container.remove()
  })

  it('F3 opens the HUD and the HUD values equal getPerf() for the same frame', async () => {
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, contextId: string, ...rest: unknown[]) {
      if (contextId !== '2d') return null
      return (originalGetContext as (id: string, ...a: unknown[]) => RenderingContext | null).call(this, contextId, ...rest)
    } as typeof HTMLCanvasElement.prototype.getContext

    const handle = mountCity(container, { source: createDemoSource(7), kitBaseUrl: '/city-assets-test', seed: 7 })
    await vi.waitFor(() => expect(handle.getState().status).toBe('ready'))

    expect(container.querySelector('.city-perf')).toBeNull()

    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'F3' }))

    const hud = container.querySelector('.city-perf') as HTMLElement
    expect(hud).not.toBeNull()
    expect(hud.hidden).toBe(false)

    const sample = handle.getPerf()
    // The HUD text is exactly the lines perfLines renders from the same sample.
    expect((hud.querySelector('pre') as HTMLElement).textContent).toBe(perfLines(sample).join('\n'))

    handle.dispose()
    expect(container.querySelector('.city-perf')).toBeNull()
  })
})
