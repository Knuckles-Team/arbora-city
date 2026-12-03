/**
 * @file replay.test.ts
 * @description CITY-RUNTIME-R002.2: a seed and a tick-stamped input log
 * reproduce every state digest.
 */
// spec: CITY-RUNTIME-R002, CITY-RUNTIME-R002.2
import { describe, expect, it } from 'vitest'
import { applyEvent, type SourceEvent } from '../../../src/engine/core/effects'
import { stateDigest } from '../../../src/engine/runtime/digest'
import { InputLog, type InputLogEntry, type SimInput } from '../../../src/engine/runtime/inputLog'
import { applySimInput, bootWorld, createSimTicker, replay, type DigestRecord } from '../../../src/engine/runtime/replay'

const BOOT = { timeOfDayS: 8 * 3600, speed: 1 }

/** A live pass: inputs and event batches applied at their ticks, logged, digested every 100 ticks. */
function livePass(
  ticks: number,
  inputs: ReadonlyMap<number, SimInput>,
  batches: ReadonlyMap<number, SourceEvent[]>,
): { log: readonly InputLogEntry[]; digests: DigestRecord[] } {
  bootWorld(42, null, BOOT)
  const log = new InputLog({ maxTicks: Infinity })
  const digests: DigestRecord[] = []
  const ticker = createSimTicker((tick) => {
    const events = batches.get(tick)
    if (events) {
      log.append({ tick, kind: 'events', payload: { substep: ticker.substeps, events } })
      for (const e of events) applyEvent(e)
    }
    if (tick % 100 === 0) digests.push({ tick, digest: stateDigest() })
  })
  while (ticker.tick < ticks) {
    const action = inputs.get(ticker.tick)
    if (action && !log.entries().some((e) => e.kind === 'input' && e.tick === ticker.tick + 1)) {
      log.append({ tick: ticker.tick + 1, kind: 'input', payload: { substep: ticker.substeps, action } })
      applySimInput(action)
    }
    ticker.substep(1)
  }
  return { log: log.entries(), digests }
}

const alert = (seq: number, tick: number, state: string): SourceEvent => ({
  seq,
  at: tick * 50,
  tick,
  stream: 'events.list',
  kind: 'alert',
  state,
  subject: { role: 'records-office', server: 'nextcloud-mcp' },
  attrs: { severity: 'critical' },
  provenance: 'live',
})

describe('replay', () => {
  // spec: CITY-RUNTIME-R002.2
  it('seed_and_log_reproduce_every_digest', () => {
    // A 6000-tick demo run at seed 42 with 300 recorded inputs.
    const inputs = new Map<number, SimInput>()
    for (let i = 0; i < 300; i++) inputs.set(i * 20 + 5, i % 50 === 25 ? { type: 'setActivity', mode: i % 100 === 25 ? 'demo' : 'quiet' } : { type: 'dispatch' })
    const live = livePass(6000, inputs, new Map())
    expect(live.log.filter((e) => e.kind === 'input')).toHaveLength(300)
    expect(live.digests).toHaveLength(60)
    const replayed = replay(42, null, live.log, 6000, BOOT)
    expect(replayed).toEqual(live.digests)

    // One changed input changes every later digest.
    const changed = live.log.map((e) => e)
    const at = changed.findIndex((e) => e.kind === 'input' && e.tick > 3000 && e.payload.action.type === 'dispatch')
    const entry = changed[at] as Extract<InputLogEntry, { kind: 'input' }>
    changed[at] = { ...entry, payload: { ...entry.payload, action: { type: 'setActivity', mode: 'quiet' } } }
    const diverged = replay(42, null, changed, 6000, BOOT)
    const boundary = Math.ceil(entry.tick / 100) * 100
    diverged.forEach((d, i) => {
      if (d.tick < boundary) expect(d).toEqual(live.digests[i])
      else expect(d.digest).not.toBe(live.digests[i].digest)
    })

    // The live fixture of 3 event batches replays to the recorded digests.
    const batches = new Map([
      [120, [alert(1, 120, 'firing')]],
      [260, [alert(2, 260, 'firing'), alert(3, 260, 'firing')]],
      [410, [alert(4, 410, 'resolved')]],
    ])
    const fixture = livePass(600, new Map(), batches)
    expect(fixture.log.filter((e) => e.kind === 'events')).toHaveLength(3)
    expect(replay(42, null, fixture.log, 600, BOOT)).toEqual(fixture.digests)
  }, 300_000)
})
