/**
 * @file wiring.test.ts
 * @description CITY-RUNTIME-R002.5: the worker logs every command and digests every 100 ticks.
 */
// spec: CITY-RUNTIME-R002.5
import { beforeAll, describe, expect, it } from 'vitest'
import type { SourceEvent } from '../../../src/engine/core/effects'
import type { SimMessage } from '../../../src/engine/runtime/messages'
import { createSimHost } from '../../../src/engine/runtime/sim.worker'
import { startJolt } from '../../support/jolt'
import { startRecast } from '../../support/recast'

beforeAll(async () => {
  await startRecast()
  await startJolt()
}, 60_000)

const event = (seq: number): SourceEvent => ({ seq, at: seq * 50, tick: 0, stream: 'events', kind: 'run', state: null, subject: null, attrs: {}, provenance: 'demo' })

describe('the worker wiring', () => {
  // spec: CITY-RUNTIME-R002.5
  it('worker_logs_every_command_and_posts_digests', async () => {
    const posted: SimMessage[] = []
    // The engines are already started by the support file; the worker host builds its physics world over them.
    const host = createSimHost((m) => posted.push(m), { loadEngines: async () => [] })
    await host.handle({ type: 'init', seed: 42, mode: 'demo', startTimeS: 8 * 3600, speed: 1 })
    expect(posted[0]).toEqual({ type: 'ready', refusals: [] })

    // Commands forwarded at known ticks: each is applied at the next tick after receipt.
    const forwarded = new Map<number, Array<() => Promise<void>>>([
      [10, [() => host.handle({ type: 'input', input: { type: 'dispatch' } })]],
      [50, [() => host.handle({ type: 'input', input: { type: 'onboard', connectorId: 'c1' } })]],
      [120, [() => host.handle({ type: 'events', events: [event(1), event(2)] })]],
      [200, [() => host.handle({ type: 'clock', event: { type: 'SetSpeed', speed: 2 } })]],
    ])
    host.wake(0)
    for (let tick = 1; tick <= 300; tick++) {
      for (const send of forwarded.get(tick - 1) ?? []) await send()
      host.wake(tick * 50)
    }

    expect(host.ticksRun).toBe(300)
    expect(posted.filter((m) => m.type === 'digest').map((m) => (m as { tick: number }).tick)).toEqual([100, 200, 300])
    const entries = host.log.entries()
    expect(entries.map((e) => [e.kind, e.tick])).toEqual([
      ['input', 11],
      ['input', 51],
      ['events', 121],
      ['clock', 201],
    ])
    // Every digest is a 16-digit hash.
    for (const m of posted) if (m.type === 'digest') expect(m.digest).toMatch(/^[0-9a-f]{16}$/)
  })
})
