/**
 * @file perfHud.ts
 * @description The performance HUD panel (CITY-PERF-R007), loaded lazily when `F3` or `hud=perf` first opens it. It renders
 * a `PerfSample`, the same value `CityHandle.getPerf()` returns.
 */
// spec: CITY-PERF-R007
import type { PerfSample } from './types'

const fixed = (v: number, digits = 1): string => (Number.isFinite(v) ? v.toFixed(digits) : '-')

/** The panel's lines for one sample. */
export function perfLines(sample: PerfSample): string[] {
  return [
    `FPS: p50 ${fixed(sample.fpsP50)}, p1 ${fixed(sample.fpsP1)}`,
    `Frame time: ${fixed(sample.frameMs, 2)} ms`,
    `Draw calls: ${sample.drawCalls}`,
    `Triangles: ${sample.triangles}`,
    `Geometries: ${sample.geometries}`,
    `Textures: ${sample.textures}`,
    `JS heap: ${fixed(sample.jsHeapMiB)} MiB`,
    `Chunks: ${sample.chunks}`,
    `Tier: ${sample.tier}`,
    `Animation: ${fixed(sample.animationMs, 2)} ms, ${sample.skinnedVisible} skinned`,
    `Physics tick: ${fixed(sample.physicsTickMs, 2)} ms`,
    `Crowd tick: ${fixed(sample.crowdTickMs, 2)} ms, ${sample.crowdAgents} agents`,
    `Wasm memory: ${fixed(sample.wasmMemoryMiB)} MiB`,
    `Engines: ${sample.engineRefusals.length ? sample.engineRefusals.map((r) => `${r.id} ${r.reason}`).join(', ') : 'ok'}`,
  ]
}

/** Create the panel inside `parent`. */
export function createPerfSection(parent: HTMLElement): { update(sample: PerfSample): void; setOpen(open: boolean): void; dispose(): void } {
  const section = document.createElement('section')
  section.className = 'city-perf'
  section.dataset.hudSection = 'perf'
  section.setAttribute('aria-label', 'Performance')
  const pre = document.createElement('pre')
  section.append(pre)
  section.hidden = true
  parent.append(section)
  return {
    update(sample) {
      pre.textContent = perfLines(sample).join('\n')
    },
    setOpen(open) {
      section.hidden = !open
    },
    dispose() {
      section.remove()
    },
  }
}
