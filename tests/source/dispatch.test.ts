/**
 * @file dispatch.test.ts
 * @description CITY-SOURCE-R009: dispatch from the city starts a real run.
 * The city action `dispatchTask { goal }` calls `source.planRun(goal)`,
 * which calls `agents.plan_run` with `{ goal }`; after confirm the run
 * executes in the platform run loop. The city shows the run only when its
 * first `runs.events` or `events.list` entry arrives: no bus route exists
 * before the event, and the route appears on the event.
 */
// spec: CITY-SOURCE-R009
import { describe, expect, it } from 'vitest'
import { createArboraSource } from '../../src/source/arbora'
import type { ArboraTransport } from '../../src/source/transport'
import { applyEvent, resetEffects, sceneEffects } from '../../src/engine/core/effects'
import { CITY_ACTION_TYPES } from '../../src/engine/core/actions'

/**
 * A stub transport that answers the calls in order; every call is recorded
 * with its op and params.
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

describe('the dispatched run', () => {
  // spec: CITY-SOURCE-R009
  it('dispatch_previews_and_shows_the_run_only_from_events', async () => {
    // The city carries the dispatchTask action with its goal.
    expect(CITY_ACTION_TYPES).toContain('dispatchTask')

    const { transport, calls } = stubTransport([
      { status: 'preview', plan_ref: 'plan-1', summary: 'the run' },
      { status: 'done', value: { run_id: 'run-1' } },
    ])
    const source = createArboraSource(transport)

    // The plan previews: `agents.plan_run` with `{ goal }`, no execute.
    expect(await source.planRun('paint the bridge')).toEqual({ status: 'preview', planRef: 'plan-1', summary: 'the run' })
    expect(calls[0].op).toBe('agents.plan_run')
    expect(calls[0].params).toEqual({ goal: 'paint the bridge' })

    // After confirm the run executes in the platform run loop.
    expect(await source.confirm('plan-1')).toEqual({ status: 'done', value: { run_id: 'run-1' } })
    expect(calls[1].op).toBe('agents.plan_run')
    expect(calls[1].params).toMatchObject({ goal: 'paint the bridge', plan_ref: 'plan-1', execute: true })

    // No bus route exists before the event: the city shows nothing yet.
    resetEffects()
    expect(Object.keys(sceneEffects.forms.buses)).toHaveLength(0)

    // One run event 3 s later (tick 60 at 20 ticks per second): the route
    // appears on the event.
    applyEvent({
      seq: 1,
      at: 3000,
      tick: 60,
      stream: 'runs.events',
      kind: 'runs.events',
      state: 'start',
      subject: null,
      attrs: { run: 'run-1', agents: ['agent-1', 'agent-2'] },
      provenance: 'live',
    })
    const bus = sceneEffects.forms.buses['run-1']
    expect(bus).toBeDefined()
    expect(bus?.stops).toEqual([])
    expect(bus?.riders).toBe(2)
    expect(bus?.retireAt).toBeNull()
    expect(Object.keys(sceneEffects.forms.buses)).toEqual(['run-1'])
  })
})