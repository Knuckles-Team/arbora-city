/**
 * @file arbora.test.ts
 * @description CITY-SOURCE-R002: the Arbora source reads through the injected transport, bounds each call and adds no fact.
 */
// spec: CITY-SOURCE-R002
import { describe, expect, it, vi } from 'vitest'
import { createArboraSource, LAYOUT_ARCHETYPES, TransportError, type ArboraTransport } from '../../src/source'

/** One census row as Arbora serves it for `fleet.catalog.list` `{ summary: true }`. */
const server = (name: string, tools = 1, pack_status = 'served') => ({
  server: name,
  surfaces: { tools: { count: tools, status: tools ? 'served' : 'not served' }, skills: { count: 0, status: 'not served' } },
  surface_gap: ['prompts', 'skills', 'ontology'],
  pack_status,
})
const DOC = {
  version: 1 as const,
  moves: [{ buildingId: 'sql-mcp', plot: 4, rotation: 90 as const }],
  roads: [{ kind: 'remove' as const, segmentId: 's1' }],
  styles: [{ domain: 'data', archetype: LAYOUT_ARCHETYPES[0] }],
}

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
    expect(invoke.mock.calls[0]).toEqual(['fleet.catalog.list', { summary: true, limit: 100 }])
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
      Promise.resolve(
        _op === 'fleet.city.edit_layer.get' ? { version: 0, edits: [], actor: null }
        : params.execute ? { status: 'done', value: { version: 1, actor: 'a' } }
        : { status: 'preview', plan_ref: 'p1', summary: 'one move' },
      ),
    )
    const source = createArboraSource({ invoke })
    const doc = { version: 1 as const, moves: [], roads: [], styles: [] }
    await source.layout()
    expect(await source.saveEdits(doc)).toEqual({ status: 'preview', planRef: 'p1', summary: 'one move' })
    expect(await source.confirm('p1')).toEqual({ status: 'done', value: { version: 1, actor: 'a' } })
    await expect(source.confirm('p1')).rejects.toMatchObject({ code: 'REFUSED' })
  })

  // spec: CITY-SOURCE-R013
  it('the_census_gives_one_server_per_fleet_connector', async () => {
    const servers = [server('sql-mcp', 7), server('new-mcp', 0, 'registered_unpublished'), server('stray', 2, 'not_in_fleet')]
    const source = createArboraSource({ invoke: () => Promise.resolve({ items: [], servers, next_cursor: null }) })
    expect(await source.fleet()).toEqual([
      { server: 'sql-mcp', toolCount: 7, tools: [], packStatus: 'served' },
      { server: 'new-mcp', toolCount: 0, tools: [], packStatus: 'registered_unpublished' },
    ])
    // The item listing of the same operation is not a census.
    const items = createArboraSource({ invoke: () => Promise.resolve({ items: [{ id: 'x' }], next_cursor: null }) })
    await expect(items.fleet()).rejects.toMatchObject({ code: 'SCHEMA_MISMATCH', op: 'fleet.catalog.list' })
  })

  // spec: CITY-SOURCE-R013
  it('a_layout_round_trips_through_the_edit_layer_and_keeps_other_edits', async () => {
    const other = { pin: 'building:two', cell: '3:3' }
    let layer: { version: number; edits: Record<string, unknown>[]; actor: string | null } = { version: 0, edits: [], actor: null }
    // Arbora's own rules: at least one edit, one claim for each cell and pin, and the version the caller read.
    const invoke = (op: string, params: Record<string, unknown>): Promise<unknown> => {
      if (op === 'fleet.city.edit_layer.get') return Promise.resolve({ value: structuredClone(layer) })
      if (!params.execute) return Promise.resolve({ status: 'preview', plan_ref: 'p', summary: 's' })
      const edits = JSON.parse(JSON.stringify(params.edits)) as Record<string, unknown>[]
      expect(edits.length).toBeGreaterThan(0)
      const cells = edits.map((edit) => edit.cell)
      expect(cells).not.toContain(undefined)
      expect(new Set(cells).size).toBe(cells.length)
      if (params.base_version !== layer.version) return Promise.reject(new TransportError('REFUSED', 'stale', 'REVISION_CONFLICT'))
      layer = { version: layer.version + 1, edits, actor: 'me' }
      return Promise.resolve({ status: 'done', value: { version: layer.version, actor: 'me' } })
    }
    const source = createArboraSource({ invoke })
    expect(await source.layout()).toBeNull()

    layer = { version: 3, edits: [other], actor: 'you' }
    expect(await source.layout()).toBeNull()
    const save = async (doc: Parameters<typeof source.saveEdits>[0]): Promise<unknown> => {
      await source.saveEdits(doc)
      return source.confirm('p')
    }
    await save(DOC)
    expect(await createArboraSource({ invoke }).layout()).toEqual(DOC)
    expect(layer.edits).toContainEqual(other)

    // A second save follows the first without a read; an emptied layout is still a stored one.
    const empty = { version: 1 as const, moves: [], roads: [], styles: [] }
    await save(empty)
    expect(layer.version).toBe(5)
    expect(await source.layout()).toEqual(empty)

    // Somebody else stored a layer meanwhile: the save is refused, again and again, until the layout is read.
    layer = { ...layer, version: 6 }
    await expect(save(DOC)).rejects.toMatchObject({ refusal: 'REVISION_CONFLICT' })
    await expect(save(DOC)).rejects.toMatchObject({ refusal: 'REVISION_CONFLICT' })
    await source.layout()
    await save(DOC)
    expect(layer.version).toBe(7)
  })

  // spec: CITY-SOURCE-R013
  it('a_save_without_a_read_layout_is_refused_and_an_edit_stored_in_between_survives', async () => {
    const theirs = { kind: 'move', cell: 'plot:9', pin: 'theirs', plot: 9, rotation: 0 }
    let layer: { version: number; edits: unknown[] } = { version: 0, edits: [] }
    let named = true
    const invoke = (op: string, params: Record<string, unknown>): Promise<unknown> => {
      if (op === 'fleet.city.edit_layer.get') return Promise.resolve(structuredClone(layer))
      if (!params.execute) return Promise.resolve({ status: 'preview', plan_ref: 'p', summary: 's' })
      if (params.base_version !== layer.version) return Promise.reject(new TransportError('REFUSED', 'stale', 'REVISION_CONFLICT'))
      layer = { version: layer.version + 1, edits: params.edits as unknown[] }
      return Promise.resolve({ status: 'done', value: named ? { version: layer.version } : {} })
    }
    const source = createArboraSource({ invoke })
    // Never read: refused. A tenant with no stored layer saves its first layout after a read.
    await expect(source.saveEdits(DOC)).rejects.toMatchObject({ code: 'LAYOUT_NOT_READ' })
    expect(await source.layout()).toBeNull()
    named = false
    await source.saveEdits(DOC)
    await source.confirm('p')
    expect(layer.version).toBe(1)

    // That reply named no version, and somebody else stores an edit.
    layer = { version: 2, edits: [...layer.edits, theirs] }
    await expect(source.saveEdits(DOC)).rejects.toMatchObject({ code: 'LAYOUT_NOT_READ' })
    await expect(source.saveEdits(DOC)).rejects.toMatchObject({ code: 'LAYOUT_NOT_READ' })
    expect(layer.edits).toContainEqual(theirs)

    // The read shows the edit, so a save on top of it keeps it.
    const seen = await source.layout()
    expect(seen?.moves).toContainEqual({ buildingId: 'theirs', plot: 9, rotation: 0 })
    await source.saveEdits(seen!)
    await source.confirm('p')
    expect(layer.version).toBe(3)
    expect(layer.edits).toContainEqual(theirs)
  })
})
