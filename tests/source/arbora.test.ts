/**
 * @file arbora.test.ts
 * @description CITY-SOURCE-R002: the Arbora source reads through the injected transport, bounds each call and adds no fact.
 */
// spec: CITY-SOURCE-R002
import { describe, expect, it, vi } from 'vitest'
import { createArboraSource, TransportError, type ArboraTransport } from '../../src/source'

const server = (name: string) => ({ server: name, toolCount: 1, tools: ['t'], packStatus: 'served' as const })

describe('createArboraSource', () => {
  // spec: CITY-SOURCE-R002
  it('reads_page_and_combine_without_inventing_facts', async () => {
    const invoke = vi.fn((_op: string, params: Record<string, unknown>) =>
      Promise.resolve(
        params.cursor === undefined
          ? { servers: [server('a')], next_cursor: 'c1' }
          : params.cursor === 'c1'
            ? { servers: [server('b')], next_cursor: 'c2' }
            : { servers: [server('c')] },
      ),
    )
    const source = createArboraSource({ invoke })
    expect((await source.fleet()).map((s) => s.server)).toEqual(['a', 'b', 'c'])
    expect(source.kind).toBe('arbora')
    expect(invoke).toHaveBeenCalledTimes(3)
    expect(invoke.mock.calls[0]).toEqual(['fleet.catalog.list', { limit: 100 }])
  })

  // spec: CITY-SOURCE-R002
  it('stops_at_the_page_cap', async () => {
    const invoke = vi.fn(() => Promise.resolve({ servers: [server('a')], next_cursor: 'more' }))
    expect(await createArboraSource({ invoke }, { pageCap: 2 }).fleet()).toHaveLength(2)
  })

  // spec: CITY-SOURCE-R002
  it('times_out_with_a_transport_error', async () => {
    vi.useFakeTimers()
    try {
      const transport: ArboraTransport = { invoke: () => new Promise(() => undefined) }
      const pending = createArboraSource(transport).fleet()
      const settled = expect(pending).rejects.toMatchObject({ code: 'TIMEOUT', name: 'TransportError' })
      await vi.advanceTimersByTimeAsync(5000)
      await settled
    } finally {
      vi.useRealTimers()
    }
  })

  // spec: CITY-SOURCE-R002
  it('wraps_a_failed_call_as_unavailable', async () => {
    const source = createArboraSource({ invoke: () => Promise.reject(new Error('down')) })
    await expect(source.layout()).rejects.toBeInstanceOf(TransportError)
    await expect(source.layout()).rejects.toMatchObject({ code: 'UNAVAILABLE' })
  })

  // spec: CITY-SOURCE-R002
  it('previews_a_write_and_executes_it_on_confirm', async () => {
    const invoke = vi.fn((_op: string, params: Record<string, unknown>) =>
      Promise.resolve(params.execute ? { status: 'done', value: 'stored' } : { status: 'preview', plan_ref: 'p1', summary: 'one move' }),
    )
    const source = createArboraSource({ invoke })
    const doc = { version: 1 as const, moves: [], roads: [], styles: [] }
    expect(await source.saveEdits(doc)).toEqual({ status: 'preview', planRef: 'p1', summary: 'one move' })
    expect(await source.confirm('p1')).toEqual({ status: 'done', value: 'stored' })
    await expect(source.confirm('p1')).rejects.toMatchObject({ code: 'REFUSED' })
  })
})
