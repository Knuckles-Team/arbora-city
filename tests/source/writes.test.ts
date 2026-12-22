/**
 * @file writes.test.ts
 * @description CITY-SOURCE-R008: writes preview first and confirm through
 * the handle. The first call carries no `execute`; the confirm carries
 * `execute: true` and the plan reference; an expired plan rejects with
 * `PLAN_EXPIRED`, a consumed plan with `PLAN_CONSUMED` — both as a
 * `SourceError` of the same code. The heartbeat passes `execute: true` on
 * its first call, because the presence write admits no plan.
 */
// spec: CITY-SOURCE-R008
import { describe, expect, it } from 'vitest'
import { createArboraSource } from '../../src/source/arbora'
import { SourceError } from '../../src/source/errors'
import { TransportError, type ArboraTransport } from '../../src/source/transport'
import type { AvatarHeartbeat } from '../../src/engine/core/types'

/**
 * A stub transport that answers the calls in order; an `Error` answer
 * rejects. Every call is recorded with its op and params.
 */
function stubTransport(answers: readonly unknown[]): {
  transport: ArboraTransport
  calls: { op: string; params: Record<string, unknown> }[]
} {
  const calls: { op: string; params: Record<string, unknown> }[] = []
  let index = 0
  const transport: ArboraTransport = {
    invoke: (op, params) => {
      calls.push({ op, params })
      const answer = answers[index++]
      return answer instanceof Error ? Promise.reject(answer) : Promise.resolve(answer)
    },
  }
  return { transport, calls }
}

const DOC = { version: 1 as const, moves: [], roads: [], styles: [] }

const HEARTBEAT: AvatarHeartbeat = {
  avatarId: 'writes-test-avatar',
  position: { x: 3, z: 4 },
  heading: 0.25,
  activity: 'walking',
  timestamp: 1000,
  zone: 'writes-test-zone',
}

describe('the two-step writes', () => {
  // spec: CITY-SOURCE-R008
  it('preview_then_confirm_and_expired_plan', async () => {
    const { transport, calls } = stubTransport([
      { version: 4, edits: [] },
      { status: 'preview', plan_ref: 'plan-1', summary: 'one edit' },
      { status: 'done', value: { version: 5 } },
      { status: 'preview', plan_ref: 'plan-2', summary: 'another edit' },
      new TransportError('REFUSED', 'plan plan-2 expired', 'PLAN_EXPIRED'),
      { status: 'preview', plan_ref: 'plan-3', summary: 'a third edit' },
      new TransportError('REFUSED', 'plan plan-3 consumed', 'PLAN_CONSUMED'),
    ])
    const source = createArboraSource(transport)

    // The save is based on the layer the source read; the first write call carries no `execute`.
    await source.layout()
    calls.shift()
    expect(await source.saveEdits(DOC)).toEqual({ status: 'preview', planRef: 'plan-1', summary: 'one edit' })
    expect(calls[0].op).toBe('fleet.city.edit_layer.put')
    expect(calls[0].params).not.toHaveProperty('execute')
    expect(calls[0].params).not.toHaveProperty('plan_ref')

    // The confirm carries `execute: true` and the plan reference.
    expect(await source.confirm('plan-1')).toEqual({ status: 'done', value: { version: 5 } })
    expect(calls[1].op).toBe('fleet.city.edit_layer.put')
    expect(calls[1].params).toMatchObject({ execute: true, plan_ref: 'plan-1' })

    // The expired plan rejects with PLAN_EXPIRED as a SourceError.
    expect(await source.saveEdits(DOC)).toEqual({ status: 'preview', planRef: 'plan-2', summary: 'another edit' })
    const expired = await source.confirm('plan-2').then(
      () => null,
      (err: unknown) => err,
    )
    expect(expired).toBeInstanceOf(SourceError)
    expect((expired as SourceError).code).toBe('PLAN_EXPIRED')
    expect((expired as SourceError).op).toBe('fleet.city.edit_layer.put')

    // The consumed plan rejects with a SourceError of the same code.
    expect(await source.saveEdits(DOC)).toEqual({ status: 'preview', planRef: 'plan-3', summary: 'a third edit' })
    const consumed = await source.confirm('plan-3').then(
      () => null,
      (err: unknown) => err,
    )
    expect(consumed).toBeInstanceOf(SourceError)
    expect((consumed as SourceError).code).toBe('PLAN_CONSUMED')

    // Six calls in all: three previews and three confirms.
    expect(calls).toHaveLength(6)
  })

  // spec: CITY-SOURCE-R008
  it('plan_run_previews_and_the_heartbeat_executes_at_once', async () => {
    const { transport, calls } = stubTransport([
      { status: 'preview', plan_ref: 'plan-9', summary: 'the goal' },
      { status: 'done', value: { run_id: 'run-9' } },
      { accepted: true, revision: 7 },
    ])
    const source = createArboraSource(transport)

    // planRun previews like saveEdits: the first call carries no `execute`.
    expect(await source.planRun('build a bridge')).toEqual({ status: 'preview', planRef: 'plan-9', summary: 'the goal' })
    expect(calls[0].op).toBe('agents.plan_run')
    expect(calls[0].params).toMatchObject({ goal: 'build a bridge' })
    expect(calls[0].params).not.toHaveProperty('execute')

    expect(await source.confirm('plan-9')).toEqual({ status: 'done', value: { run_id: 'run-9' } })
    expect(calls[1].params).toMatchObject({ execute: true, plan_ref: 'plan-9' })

    // The heartbeat passes `execute: true` on its first call: the presence
    // write admits no plan, so there is no preview step.
    expect(await source.heartbeat(HEARTBEAT)).toEqual({ accepted: true, revision: 7 })
    expect(calls[2].op).toBe('fleet.city.presence.heartbeat')
    expect(calls[2].params).toMatchObject({ execute: true, avatarId: 'writes-test-avatar', activity: 'walking' })
    expect(calls).toHaveLength(3)
  })
})
