/**
 * @file transport.test.ts
 * @description CITY-RUNTIME-R001.3: both transports deliver the same
 * snapshots. 200 ticks over `transfer` and over `shared` give equal snapshot
 * sequences; with all 3 buffers held the worker drops posts and counts them;
 * a non-isolated page selects `transfer`.
 */
// spec: CITY-RUNTIME-R001.3
import { describe, expect, it } from 'vitest'
import { TICK_MS } from '../../../src/engine/runtime/constants'
import type { SimMessage } from '../../../src/engine/runtime/messages'
import { HEADER, readSnapshot, SnapshotLayout } from '../../../src/engine/runtime/snapshot'
import { createSimHost, type SimWorkerHost } from '../../../src/engine/runtime/sim.worker'
import type { step as StepFn } from '../../../src/engine/runtime/step'
import { CONTROL_BYTES, createSharedSnapshotTransport, selectTransport, SNAPSHOT_POOL } from '../../../src/engine/runtime/transport'

const noEngines = { loadEngines: async () => [{ id: 'jolt' as const, reason: 'fetch' as const }, { id: 'recast' as const, reason: 'fetch' as const }] }

/** A step that moves one walker each tick, so the snapshots carry data worth comparing. */
const movingStep: typeof StepFn = (state) => ({
  ...state,
  tick: state.tick + 1,
  actors: [{ id: 7, kind: 'walker', position: [state.tick * 0.05, 0, 0], rotation: [0, 0, 0, 1], velocity: [1, 0, 0] }],
})

/** One posted snapshot as the data it carries. */
interface SnapshotRecord {
  tick: number
  count: number
  ids: number[]
  xs: number[]
}

type SnapshotMessage = Extract<SimMessage, { type: 'snapshot' }>

/** The data of one posted snapshot, read through the same function in both modes. */
const record = (message: SnapshotMessage): SnapshotRecord => {
  const view = message.slot === undefined ? readSnapshot(message.buffer) : readSnapshot(message.buffer, CONTROL_BYTES + message.slot * SnapshotLayout.bytes)
  const count = view.header[HEADER.entityCount]
  return { tick: message.tick, count, ids: Array.from(view.ids.slice(0, count)), xs: Array.from(view.pos.slice(0, count * 3)) }
}

/** Drives 200 ticks through one worker; `hold` keeps every buffer instead of handing it back. */
const run = async (init: { snapshotTransport?: 'auto' | 'transfer' } = {}, hold = false): Promise<{ host: SimWorkerHost; posted: SimMessage[]; records: SnapshotRecord[] }> => {
  const posted: SimMessage[] = []
  const records: SnapshotRecord[] = []
  const host = createSimHost(
    (message) => {
      posted.push(message)
      if (message.type !== 'snapshot') return
      records.push(record(message))
      // The render hands a transferred buffer back once it has read it; the shared slots stay.
      if (!hold && message.slot === undefined) void host.handle({ type: 'returnBuffer', buffer: message.buffer as ArrayBuffer })
    },
    { step: movingStep, makeHost: () => ({ actors: [], worlds: [] }), ...noEngines },
  )
  await host.handle({ type: 'init', seed: 42, mode: 'demo', startTimeS: 8 * 3600, speed: 1, ...init })
  for (let t = 0; t <= 200 * TICK_MS; t += 10) host.wake(t)
  return { host, posted, records }
}

const snapshotsOf = (posted: SimMessage[]): SnapshotMessage[] => posted.filter((m): m is SnapshotMessage => m.type === 'snapshot')

describe('the snapshot transports', () => {
  // spec: CITY-RUNTIME-R001.3
  it('both_transports_deliver_the_same_snapshots', async () => {
    expect(SNAPSHOT_POOL).toBe(3)
    expect(CONTROL_BYTES).toBe(8)

    // A non-isolated page selects transfer.
    expect(selectTransport()).toBe('transfer')
    const transfer = await run()
    expect(transfer.records.length).toBe(200)
    expect(transfer.host.snapshotsDropped).toBe(0)
    expect(snapshotsOf(transfer.posted).every((m) => m.slot === undefined)).toBe(true)

    // On an isolated page the same 200 ticks deliver the same snapshots over shared memory.
    Object.defineProperty(globalThis, 'crossOriginIsolated', { value: true, configurable: true, writable: true })
    try {
      expect(selectTransport()).toBe('shared')
      const shared = await run()
      expect(shared.records).toEqual(transfer.records)
      expect(shared.records.length).toBe(200)
      expect(snapshotsOf(shared.posted).every((m) => m.slot !== undefined)).toBe(true)

      // The host can force transfer even on an isolated page.
      const forced = await run({ snapshotTransport: 'transfer' })
      expect(forced.records).toEqual(transfer.records)
      expect(snapshotsOf(forced.posted).every((m) => m.slot === undefined)).toBe(true)
    } finally {
      delete (globalThis as { crossOriginIsolated?: boolean }).crossOriginIsolated
    }
    expect(selectTransport()).toBe('transfer')

    // The shared transport keeps its control pair: both words start at -1, and
    // a written slot is one that is neither latestSlot nor readingSlot.
    const sharedTransport = createSharedSnapshotTransport()
    expect(sharedTransport.buffer.byteLength).toBe(CONTROL_BYTES + SNAPSHOT_POOL * SnapshotLayout.bytes)
    expect(sharedTransport.latest()).toBe(-1)
    expect(sharedTransport.reading()).toBe(-1)
    expect(sharedTransport.pickSlot()).toBe(0)
    sharedTransport.publish(0)
    expect(sharedTransport.latest()).toBe(0)
    expect(sharedTransport.pickSlot()).toBe(1)
    sharedTransport.markReading(1)
    expect(sharedTransport.reading()).toBe(1)
    expect(sharedTransport.pickSlot()).toBe(2)

    // With all 3 buffers held the worker drops posts and counts them.
    const held = await run({}, true)
    expect(held.records.length).toBe(SNAPSHOT_POOL)
    expect(held.host.snapshotsDropped).toBe(200 - SNAPSHOT_POOL)
    // Handing one buffer back lets the next posts through again.
    const first = snapshotsOf(held.posted)[0]
    await held.host.handle({ type: 'returnBuffer', buffer: first.buffer as ArrayBuffer })
    held.host.wake(200 * TICK_MS + 2 * TICK_MS)
    expect(held.records.length).toBe(SNAPSHOT_POOL + 1)
    expect(held.host.snapshotsDropped).toBe(200 - SNAPSHOT_POOL + 1)
  })
})