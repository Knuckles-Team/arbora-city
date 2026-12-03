// @vitest-environment jsdom
// spec: CITY-CONTROL-R006
import { describe, expect, it } from 'vitest'
import { DEV_TOOLS } from '../../../src/embed/devTools'
import { describeActions } from '../../../src/engine/control/descriptors'
import { verbNames } from '../../../src/engine/control/playerCommands'
import { CITY_ACTION_TYPES } from '../../../src/engine/core/actions'
import { PARITY } from '../../../src/engine/core/parity'
import { CITY_QUERY_TYPES } from '../../../src/engine/core/queries'
import { HANDLE_METHODS } from '../../../src/engine/core/runtime'

const actions = new Set<string>(CITY_ACTION_TYPES)
const methods = new Set<string>(HANDLE_METHODS)
const queries = new Set<string>(CITY_QUERY_TYPES)

describe('one capability set for the host (CITY-CONTROL-R006)', () => {
  it('every_host_capability_reaches_the_handle_and_every_tool_names_a_method', () => {
    // Every handle target resolves to an action, a handle method or a query.
    for (const entry of PARITY) {
      const target = entry.handle
      const resolves = target.startsWith('query:') ? queries.has(target.slice(6)) : actions.has(target) || methods.has(target)
      expect(resolves, `${entry.action} -> ${target}`).toBe(true)
    }

    // The dispatch actions named by the table equal the action union: none missing, none extra.
    const named = new Set(PARITY.map((p) => p.handle).filter((h) => actions.has(h)))
    expect([...named].sort()).toEqual([...actions].sort())
    // Every query is offered too.
    const offeredQueries = new Set(PARITY.map((p) => p.handle).filter((h) => h.startsWith('query:')).map((h) => h.slice(6)))
    expect([...offeredQueries].sort()).toEqual([...queries].sort())
    // Action names are unique.
    expect(new Set(PARITY.map((p) => p.action)).size).toBe(PARITY.length)

    // Every dev tool calls a handle method.
    for (const tool of DEV_TOOLS) expect(methods.has(tool.method), `${tool.name} -> ${tool.method}`).toBe(true)

    // The descriptors are exactly the accepted verbs plus observe and inputBatch.
    expect(describeActions().map((d) => d.name).sort()).toEqual([...verbNames(), 'observe', 'inputBatch'].sort())
  })
})
