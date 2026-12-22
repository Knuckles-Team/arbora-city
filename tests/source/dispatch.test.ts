/**
 * @file dispatch.test.ts
 * @description CITY-SOURCE-R009: a run is not planned from the city yet, so
 * `source.planRun(goal)` refuses and sends nothing. The city shows a run that
 * was started elsewhere only when its first `runs.events` or `events.list`
 * entry arrives: no bus route exists before the event.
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
  it('dispatch_sends_no_call_and_a_run_shows_only_from_events', async () => {
    // The city carries the dispatchTask action with its goal.
    expect(CITY_ACTION_TYPES).toContain('dispatchTask')

    // `agents.plan_run` takes a finished plan, not a goal, so the source sends no call that could only be refused.
    const { transport, calls } = stubTransport([])
    const source = createArboraSource(transport)
    await expect(source.planRun('paint the bridge')).rejects.toMatchObject({ code: 'PLAN_RUN_UNAVAILABLE', op: 'agents.plan_run' })
    expect(calls).toEqual([])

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
