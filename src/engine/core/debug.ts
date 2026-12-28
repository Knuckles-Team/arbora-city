/**
 * @file debug.ts
 * @description The Debug section of the HUD (CITY-PERF-R011.6), loaded lazily
 * when `F4` or `hud=debug` first opens it. It renders a `DebugSample`, the same
 * value `CityHandle.getDebug()` returns, and shows attribute keys only.
 */
// spec: CITY-PERF-R011.6
import type { DebugSample } from './types'

const fixed = (v: number, digits = 1): string => (Number.isFinite(v) ? v.toFixed(digits) : '-')

/** The section's lines for one sample. */
export function debugLines(sample: DebugSample): string[] {
  const lines = [
    `Frame time p50: ${fixed(sample.frameP50Ms)} ms`,
    `Draw calls: ${sample.drawCalls}`,
    `Triangles: ${sample.triangles}`,
    `Tick rate: ${fixed(sample.tickRate)} /s`,
    `Worker lag: p50 ${fixed(sample.workerLag.p50)} ms, p95 ${fixed(sample.workerLag.p95)} ms`,
    // spec: CITY-PACKAGE-R007.5 -- the mods and the merged items the inventory shows.
    'Mods:',
    ...sample.mods.entries.map((m) => `  ${m.id} ${m.status}${m.refusal ? ` (${m.refusal})` : ''}`),
    `Merged items: ${sample.mods.items.join(', ') || 'none'}`,
    'Event log:',
  ]
  for (const e of sample.eventLog) {
    lines.push(`  #${e.seq} ${e.kind} ${e.state ?? '-'} ${e.role ?? '-'} @${e.at} ms [${e.attrKeys.join(', ')}]`)
  }
  const s = sample.selection
  lines.push(
    s
      ? `Selection: ${s.id} (${s.kind}) class ${s.classIri ?? 'none'}, role ${s.roleKey ?? 'none'}, form ${s.formId ?? 'none'}, catalog ${s.catalogKey ?? 'none'}, ${s.provenance}, streams ${s.driverStreams.join(', ') || 'none'}`
      : 'Selection: none',
  )
  return lines
}

/** Create the section element inside `parent`. */
export function createDebugSection(parent: HTMLElement): { update(sample: DebugSample): void; setOpen(open: boolean): void; dispose(): void } {
  const section = document.createElement('section')
  section.className = 'city-debug'
  section.dataset.hudSection = 'debug'
  section.setAttribute('aria-label', 'Debug')
  const pre = document.createElement('pre')
  section.append(pre)
  section.hidden = true
  parent.append(section)
  return {
    update(sample) {
      pre.textContent = debugLines(sample).join('\n')
    },
    setOpen(open) {
      section.hidden = !open
    },
    dispose() {
      section.remove()
    },
  }
}
