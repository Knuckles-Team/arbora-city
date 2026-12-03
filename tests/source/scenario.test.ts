/**
 * @file scenario.test.ts
 * @description CITY-SOURCE-R011.1: a scenario is a JSON document of timed steps.
 */
// spec: CITY-SOURCE-R011.1
import { describe, expect, it } from 'vitest'
import { ScenarioError } from '../../src/source/errors'
import { parseScenario, ScenarioSchema } from '../../src/source/scenario'

const alert = (at_s: number) => ({
  at_s,
  stream: 'events.list',
  entry: { kind: 'alert', subject: { role: 'warehouse-factory' }, state: 'firing', attrs: { severity: 'critical' } },
})

const valid = () => ({
  version: 1,
  id: 'one-fire',
  title: 'One fire (CITY-MAPPING-R002.10)',
  duration_s: 10,
  steps: [alert(0), alert(2.5), { at_s: 5, stream: 'fleet.status', entry: { subject: { role: 'bank' }, breaker: 'open', restarts: 1 } }],
})

/** The refusal of `doc`, which must be a ScenarioError. */
function refusal(doc: unknown): ScenarioError {
  try {
    parseScenario(doc)
  } catch (err) {
    expect(err).toBeInstanceOf(ScenarioError)
    return err as ScenarioError
  }
  throw new Error('the document parsed')
}

describe('the scenario format', () => {
  // spec: CITY-SOURCE-R011.1
  it('format_parses_and_every_fault_names_its_path', () => {
    const doc = parseScenario(valid())
    expect(doc.steps).toHaveLength(3)
    expect(ScenarioSchema.safeParse(valid()).success).toBe(true)

    const unknownStream = valid()
    ;(unknownStream.steps[0] as { stream: string }).stream = 'secrets.list'
    expect(refusal(unknownStream)).toMatchObject({ code: 'SCENARIO_INVALID', path: '$.steps[0].stream' })

    const token = valid()
    ;(token.steps[1].entry as { attrs: Record<string, unknown> }).attrs.token = 'x'
    expect(refusal(token)).toMatchObject({ code: 'SCENARIO_INVALID', path: '$.steps[1].entry.attrs.token' })

    const unsorted = valid()
    unsorted.steps = [alert(2), alert(1)]
    expect(refusal(unsorted)).toMatchObject({ code: 'SCENARIO_INVALID', path: '$.steps[1].at_s' })

    const tooMany = { ...valid(), duration_s: 3600, steps: Array.from({ length: 2001 }, () => alert(0)) }
    expect(refusal(tooMany)).toMatchObject({ code: 'SCENARIO_INVALID', path: '$.steps' })
    expect(() => parseScenario({ ...tooMany, steps: tooMany.steps.slice(0, 2000) })).not.toThrow()

    const unknownRole = valid()
    ;(unknownRole.steps[0].entry as { subject: { role: string } }).subject.role = 'no-such-role'
    expect(refusal(unknownRole)).toMatchObject({ code: 'SCENARIO_INVALID', path: '$.steps[0].entry.subject.role' })

    // An unknown key names itself; a step off the 0.05 s grid refuses.
    expect(refusal({ ...valid(), extra: 1 })).toMatchObject({ path: '$.extra' })
    const offGrid = valid()
    offGrid.steps[0].at_s = 0.03
    expect(refusal(offGrid)).toMatchObject({ path: '$.steps[0].at_s' })
  })
})
