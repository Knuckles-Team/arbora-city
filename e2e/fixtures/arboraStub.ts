/**
 * @file arboraStub.ts
 * @description CITY-SOURCE-R010.6: the recording stub transport the control
 * hot-path proof drives. It records every operation the page sends, answers
 * the two boot reads, and answers every control write twice in the shape the
 * two-step flow needs: a preview carrying `plan_ref` until the same op comes
 * back with `execute: true`, which it answers `done`.
 */
// spec: CITY-SOURCE-R010.6

/** The operations a control write travels over. */
export const CONTROL_OPS = ['fleet.call', 'approvals.decide', 'evolution.proposals.decide'] as const

/** One recorded transport call. */
export interface StubWrite {
  op: string
  params: Record<string, unknown>
}

/**
 * The init script that installs the stub: it records into `window.__writes`,
 * exposes the transport as `window.__stubTransport` and injects it as the
 * embed host, so the page mounts over the recording stub.
 */
export const STUB_INIT_SCRIPT = `
  const w = window
  w.__writes = []
  const transport = {
    invoke: async (op, params) => {
      w.__writes.push({ op, params })
      if (op === 'fleet.catalog.list') return { servers: [], next_cursor: null }
      if (op === 'fleet.city.edit_layer.get') return null
      if (${JSON.stringify(CONTROL_OPS)}.includes(op)) {
        return params.execute === true
          ? { status: 'done', value: { ok: true } }
          : { status: 'preview', plan_ref: 'plan-' + op, summary: 'preview of ' + op }
      }
      throw new Error('stub transport refused ' + op)
    },
  }
  w.__stubTransport = transport
  w.arboraCityHost = { kitBaseUrl: '/city-kit', transport }
`
