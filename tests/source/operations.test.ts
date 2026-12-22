/**
 * @file operations.test.ts
 * @description CITY-SOURCE-R001.3: the closed operation list. The source may
 * call only the ops `operations.json` lists; an absent op is refused before
 * the transport. CITY-SOURCE-R010.5: the host gateway allowlist carries the
 * control operations.
 */
// spec: CITY-SOURCE-R001.3, CITY-SOURCE-R010.5
import { describe, expect, it } from 'vitest'
import operations from '../../src/source/operations.json'
import { createArboraSource, invokeListed, SourceError, type ArboraTransport } from '../../src/source'

const LISTED: string[] = operations.map((entry) => entry.op)

describe('the control operations', () => {
  // spec: CITY-SOURCE-R010.5
  it('control_ops_are_listed', () => {
    const verbOf = (op: string): string | undefined => operations.find((entry) => entry.op === op)?.verb
    // The reads are `ask`; the writes are `write`.
    expect(verbOf('approvals.list')).toBe('ask')
    expect(verbOf('approvals.get')).toBe('ask')
    expect(verbOf('fleet.call')).toBe('write')
    expect(verbOf('approvals.decide')).toBe('write')
    expect(verbOf('evolution.proposals.decide')).toBe('write')
    // Only the heartbeat runs without a plan, so a host refuses to run any other write unconfirmed.
    expect(operations.filter((entry) => 'plan' in entry)).toEqual([{ op: 'fleet.city.presence.heartbeat', verb: 'write', plan: false }])
    // No op is listed twice.
    expect(new Set(LISTED).size).toBe(LISTED.length)
  })
})

describe('the closed operation list', () => {
  // spec: CITY-SOURCE-R001.3
  it('every_op_the_source_calls_is_listed_and_no_other', async () => {
    // A recording transport.
    const recorded: string[] = []
    const transport: ArboraTransport = {
      invoke: (op) => {
        recorded.push(op)
        return Promise.resolve(undefined)
      },
    }

    // Every listed op crosses the gate and is recorded: the set of recorded
    // operation ids equals the set in operations.json.
    for (const op of LISTED) {
      await invokeListed(op, {}, transport)
    }
    expect(new Set(recorded)).toEqual(new Set(LISTED))
    expect(recorded).toHaveLength(LISTED.length)

    // A call to an unlisted id raises SourceError OP_NOT_LISTED before the
    // transport.
    const before = recorded.length
    let raised: unknown
    try {
      await invokeListed('city.not_listed', {}, transport)
    } catch (err) {
      raised = err
    }
    expect(raised).toBeInstanceOf(SourceError)
    expect((raised as SourceError).code).toBe('OP_NOT_LISTED')
    expect(recorded).toHaveLength(before) // the transport was never reached

    // Driving every CitySource method once records no op outside the list.
    const sourceCalls: string[] = []
    const source = createArboraSource({
      invoke: (op) => {
        sourceCalls.push(op)
        return Promise.resolve(undefined)
      },
    })
    const doc = { version: 1 as const, moves: [], roads: [], styles: [] }
    const calls: Array<[string, () => Promise<unknown>]> = [
      ['fleet', () => source.fleet()],
      ['classes', () => source.classes()],
      ['layout', () => source.layout()],
      ['chunk', () => source.chunk({ x0: 0, z0: 0, x1: 1, z1: 1 })],
      ['machines', () => source.machines()],
      ['work', () => source.work()],
      ['run', () => source.run('run-1')],
      ['events', () => source.events({ events: null, activity: null })],
      ['presence', () => source.presence()],
      [
        'heartbeat',
        () => source.heartbeat({ avatarId: 'a', position: { x: 0, z: 0 }, heading: 0, activity: 'idle', timestamp: 0, zone: 'z' }),
      ],
      ['saveEdits', () => source.saveEdits(doc)],
      ['planRun', () => source.planRun('goal')],
      ['confirm', () => source.confirm('no-preview')],
      ['ask', () => source.ask('question')],
      ['tools', () => source.tools('srv')],
      ['callTool', () => source.callTool('srv', 'tool', {})],
      ['approvals', () => source.approvals()],
      ['approval', () => source.approval('ap-1')],
      ['decideApproval', () => source.decideApproval('ap-1', { decision: 'granted', planDigest: 'd', reason: 'r' })],
      ['proposals', () => source.proposals()],
      ['decideProposal', () => source.decideProposal('pr-1', { decision: 'approve', proposalDigest: 'd', reason: 'r' })],
    ]
    for (const [, call] of calls) {
      try {
        await call()
      } catch {
        // The source refuses honestly; what matters is which ops reached the
        // transport, and none of them is outside the list.
      }
    }
    for (const op of sourceCalls) {
      expect(LISTED, `the source called the unlisted op ${op}`).toContain(op)
    }
    source.close()
  })
})
