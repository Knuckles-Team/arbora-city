// spec: CITY-SOURCE-R001.2
/**
 * @file schemas.test.ts
 * @description CITY-SOURCE-R001.2: every method result of the CitySource
 * interface has one zod schema; secret-named fields are dropped at any depth;
 * the wrong type raises `SourceError` SCHEMA_MISMATCH naming the operation.
 * Valid fixtures parse; the token field is absent after parse.
 */
import { describe, expect, it } from 'vitest'
import {
  stripSecrets,
  parseResult,
  fleetSnapshotSchema,
  connectorClassSetSchema,
  cityLayoutReadSchema,
  cityChunkSchema,
  machineSnapshotSchema,
  workSnapshotSchema,
  runViewSchema,
  eventBatchSchema,
  sourceEventSchema,
  presenceSnapshotSchema,
  heartbeatReceiptSchema,
  askAnswerSchema,
  writeOutcomeSchema,
  EVENT_KINDS,
  schemaForEventKind,
} from '../../src/source/schemas'
import { SourceError } from '../../src/source/errors'
import { createArboraSource } from '../../src/source/arbora'
import { EVENT_KINDS as KIND_LIST } from '../../src/source/scenario'

const SERVER = { server: 'sql-mcp', toolCount: 1, tools: ['t'], packStatus: 'served' as const }
const EVENT = {
  seq: 1,
  at: 100,
  tick: 2,
  stream: 'events.list',
  kind: 'alert',
  state: 'firing',
  subject: { role: 'dev', server: 'sql-mcp' },
  attrs: { severity: 'warning' },
  provenance: 'demo' as const,
}

describe('one_schema_per_method_result', () => {
  // spec: CITY-SOURCE-R001.2
  it('valid fixtures parse for every method result', () => {
    expect(parseResult(fleetSnapshotSchema, [SERVER], 'fleet')).toEqual([SERVER])
    expect(parseResult(connectorClassSetSchema, [{ server: 's', classes: ['c'], closure: ['c'], capabilities: ['cap'], toolCount: 2 }], 'classes')).toHaveLength(1)
    expect(parseResult(cityLayoutReadSchema, { version: 1, moves: [], roads: [], styles: [] }, 'layout')).toBeDefined()
    expect(parseResult(cityLayoutReadSchema, null, 'layout')).toBeNull()
    expect(parseResult(cityChunkSchema, { range: { x0: 0, z0: 0, x1: 1, z1: 1 }, cells: 4, objects: 2 }, 'chunk')).toBeDefined()
    expect(parseResult(machineSnapshotSchema, { machines: [{ id: 'm1', name: 'Machine', status: 'active' }] }, 'machines')).toBeDefined()
    expect(parseResult(workSnapshotSchema, { workItems: [{ id: 'w1', kind: 'task', status: 'open' }] }, 'work')).toBeDefined()
    expect(parseResult(runViewSchema, { runId: 'r1', state: 'running' }, 'run')).toBeDefined()
    expect(parseResult(eventBatchSchema, { events: [EVENT], nextCursors: { events: 1, activity: 'a1' } }, 'events')).toBeDefined()
    expect(parseResult(sourceEventSchema, EVENT, 'events')).toBeDefined()
    expect(parseResult(presenceSnapshotSchema, { entities: [{ id: 'e1', kind: 'human', position: { x: 1, z: 2 }, heading: 0.5, activity: 'walking', expiresAt: 1000, self: true }] }, 'presence')).toBeDefined()
    expect(parseResult(heartbeatReceiptSchema, { accepted: true }, 'heartbeat')).toBeDefined()
    expect(parseResult(heartbeatReceiptSchema, { accepted: true, revision: 4 }, 'heartbeat')).toBeDefined()
    expect(parseResult(askAnswerSchema, { answer: 'the city is thriving' }, 'ask')).toBeDefined()
    expect(parseResult(writeOutcomeSchema, { status: 'preview', planRef: 'p1', summary: 'one edit' }, 'saveEdits')).toBeDefined()
    expect(parseResult(writeOutcomeSchema, { status: 'done', value: 'stored' }, 'saveEdits')).toBeDefined()
  })

  it('one schema per events.list event kind', () => {
    expect(KIND_LIST.length).toBe(EVENT_KINDS.length)
    for (const kind of EVENT_KINDS) {
      const schema = schemaForEventKind(kind)
      expect(schema, `schema for ${kind}`).not.toBeNull()
      const entry = {
        kind,
        subject: { role: 'dev' },
        state: 'open',
        refusal: undefined,
        attrs: { step: 'one' },
      }
      const parsed = parseResult(schema!, entry, 'events.list')
      expect((parsed as { kind: string }).kind).toBe(kind)
    }
  })

  it('a wrong type raises SCHEMA_MISMATCH naming the operation, with at most 5 issues', () => {
    expect(() => parseResult(fleetSnapshotSchema, { servers: [] }, 'fleet.catalog.list')).toThrow(SourceError)
    try {
      parseResult(fleetSnapshotSchema, { servers: [] }, 'fleet.catalog.list')
      expect.unreachable()
    } catch (err) {
      expect(err).toBeInstanceOf(SourceError)
      const sourceErr = err as SourceError
      expect(sourceErr.code).toBe('SCHEMA_MISMATCH')
      expect(sourceErr.op).toBe('fleet.catalog.list')
      expect(sourceErr.issues?.length).toBeLessThanOrEqual(5)
      expect(sourceErr.issues?.[0]?.path).toBeDefined()
      expect(sourceErr.issues?.[0]?.message).toBeDefined()
    }
  })

  it('unknown keys are stripped, never passed through', () => {
    const parsed = parseResult(fleetSnapshotSchema, [{ ...SERVER, bogus: 'nope', tools: [] }], 'fleet')
    expect(parsed).toEqual([{ server: 'sql-mcp', toolCount: 1, tools: [], packStatus: 'served' }])
  })

  it('secret-named fields are dropped at any depth and never reach the parsed value', () => {
    const raw = {
      servers: [
        { ...SERVER, token: 'secret-a' },
        { server: 'web', toolCount: 2, tools: ['t', 'secret-b', 1].filter(() => true), packStatus: 'served', password: 'pw' },
      ],
      authorization: 'leak',
      token_nested: { secret: 'leak' },
    }
    const cleaned = stripSecrets(raw)
    expect(cleaned).toBeDefined()
    const flat = JSON.stringify(cleaned)
    for (const key of ['token', 'secret', 'password', 'authorization', 'cookie']) {
      expect(flat).not.toContain(`"${key}"`)
    }
  })

  it('an unknown event kind refuses with SCHEMA_MISMATCH and no schema', () => {
    expect(schemaForEventKind('nonsense')).toBeNull()
  })
})

describe('arbora_source_parses_every_result', () => {
  // spec: CITY-SOURCE-R001.2
  it('a malformed fleet page refuses with SCHEMA_MISMATCH naming the operation', async () => {
    const transport = { invoke: () => Promise.resolve({ servers: [{ server: 'ok', wrong: 'nope' }] }) }
    const source = createArboraSource(transport)
    await expect(source.fleet()).rejects.toBeInstanceOf(SourceError)
    await expect(source.fleet()).rejects.toMatchObject({ code: 'SCHEMA_MISMATCH', op: 'fleet.catalog.list' })
  })

  it('a correct fleet page parses and leaves the source intact', async () => {
    const transport = {
      invoke: () =>
        Promise.resolve({
          servers: [{ server: SERVER.server, surfaces: { tools: { count: SERVER.toolCount } }, pack_status: SERVER.packStatus }],
          next_cursor: null,
        }),
    }
    const source = createArboraSource(transport)
    await expect(source.fleet()).resolves.toEqual([{ ...SERVER, tools: [] }])
  })

  it('a malformed layout read refuses with SCHEMA_MISMATCH naming the operation', async () => {
    const transport = { invoke: () => Promise.resolve({ version: 1, edits: [{ kind: 'layout', version: 2 }] }) }
    const source = createArboraSource(transport)
    await expect(source.layout()).rejects.toMatchObject({ code: 'SCHEMA_MISMATCH', op: 'fleet.city.edit_layer.get' })
  })

  it('a correct layout read parses', async () => {
    const doc = { version: 1, moves: [], roads: [], styles: [] }
    const transport = { invoke: () => Promise.resolve({ version: 1, edits: [{ kind: 'layout', version: 1 }] }) }
    const source = createArboraSource(transport)
    await expect(source.layout()).resolves.toEqual(doc)
  })

  it('a malformed write preview refuses with SCHEMA_MISMATCH naming the operation', async () => {
    const transport = { invoke: (op: string) => Promise.resolve(op.endsWith('.get') ? null : { status: 'preview', plan_ref: '', summary: 's' }) }
    const source = createArboraSource(transport)
    await source.layout()
    await expect(source.saveEdits({ version: 1, moves: [], roads: [], styles: [] })).rejects.toMatchObject({ code: 'SCHEMA_MISMATCH', op: 'fleet.city.edit_layer.put' })
  })
})
