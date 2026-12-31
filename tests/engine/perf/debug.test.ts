/**
 * @file debug.test.ts
 * @description CITY-PERF-R011.6: the Debug section shows tick rate, worker lag,
 * the event tail and the selected mapping, and equals `getDebug()`.
 */
// spec: CITY-PERF-R011.6
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setPinFetcher } from '../../../src/engine/core/assets'
import { debugLines } from '../../../src/engine/core/debug'
import type { SourceEvent } from '../../../src/engine/core/effects'
import { eventTail, NumberRing, percentile, tickRate } from '../../../src/engine/core/perf'
import { mountCity } from '../../../src/engine/index'
import { createDemoSource } from '../../../src/source/demo/index'

const event = (seq: number): SourceEvent => ({
  seq,
  at: seq * 50,
  tick: seq,
  stream: 'events.list',
  kind: 'alert',
  state: 'firing',
  subject: { role: 'records-office', server: 'nextcloud-mcp' },
  attrs: { severity: `value-${seq}`, rule: 'service-down' },
  provenance: 'demo',
})

describe('the Debug section', () => {
  let container: HTMLElement
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext

  beforeEach(() => {
    container = document.createElement('div')
    document.body.append(container)
    vi.stubGlobal('requestAnimationFrame', () => 1)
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

  // spec: CITY-PERF-R011.6
  it('debug_sample_reports_rate_lag_tail_and_selected_mapping', async () => {
    // A 5 s run at 20 Hz reports 20 plus or minus 1 ticks per second.
    const ticks = new NumberRing(512)
    for (let t = 0; t <= 5000; t += 50) ticks.push(10_000 + t)
    expect(Math.abs(tickRate(ticks.values(), 15_000) - 20)).toBeLessThanOrEqual(1)
    // Old ticks fall out of the 5 s window.
    expect(tickRate(ticks.values(), 30_000)).toBe(0)
    expect(percentile([5, 1, 3, 2, 4], 50)).toBe(3)

    // 25 events leave the newest 20, newest first, with keys and no values.
    const tail = eventTail(Array.from({ length: 25 }, (_, i) => event(i + 1)))
    expect(tail).toHaveLength(20)
    expect(tail[0].seq).toBe(25)
    expect(tail.at(-1)?.seq).toBe(6)
    expect(tail[0].attrKeys).toEqual(['rule', 'severity'])
    expect(JSON.stringify(tail)).not.toContain('value-')

    // A selected building reports its class, role key and form id; the HUD shows `getDebug()`.
    const handle = mountCity(container, { source: createDemoSource(42), kitBaseUrl: '/city-kit', seed: 42 })
    await vi.waitFor(() => expect(handle.getState().status).toBe('ready'), { timeout: 60_000 })
    handle.dispatch({ type: 'setSelected', hit: { kind: 'building', id: 'nextcloud-mcp' } })
    const sample = handle.getDebug()
    expect(sample.selection).toMatchObject({
      id: 'nextcloud-mcp',
      kind: 'building',
      classIri: 'https://knuckles-team.github.io/ontology/core#Document',
      roleKey: 'records-office',
      formId: 'records-office',
      provenance: 'demo',
    })
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'F4' }))
    const section = await vi.waitFor(() => {
      const el = container.querySelector<HTMLElement>('[data-hud-section="debug"]')
      expect(el?.hidden).toBe(false)
      return el!
    })
    const selectionLine = debugLines(handle.getDebug()).find((line) => line.startsWith('Selection:'))!
    expect(section.textContent).toContain(selectionLine)
    expect(section.textContent).toContain('Tick rate:')
    expect(section.textContent).toContain('Worker lag:')
    // F4 again closes it.
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'F4' }))
    await vi.waitFor(() => expect(section.hidden).toBe(true))
    handle.dispose()
  })
})
