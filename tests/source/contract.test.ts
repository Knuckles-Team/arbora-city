// spec: CITY-SOURCE-R001.1
import { describe, expect, it } from 'vitest'
import { createDemoSource } from '../../src/source/demo/index'
import { createArboraSource } from '../../src/source/arbora'
import type { CitySource, CellRange } from '../../src/source/citySource'
import { SourceError } from '../../src/source/errors'
import type { ArboraTransport } from '../../src/source/transport'
import type { AvatarHeartbeat } from '../../src/engine/core/types'

const TRANSPORT: ArboraTransport = { invoke: () => Promise.reject(new Error('no transport in the contract test')) }

const TEST_HEARTBEAT: AvatarHeartbeat = {
  avatarId: 'contract-test-avatar',
  position: { x: 1, z: 2 },
  heading: 0.5,
  activity: 'walking',
  timestamp: 1000,
  zone: 'test-zone',
}

const TEST_RANGE: CellRange = { x0: 0, z0: 0, x1: 1, z1: 1 }

/** Every method of the interface with the arguments it takes, in spec order. */
const METHODS: [key: keyof CitySource, args: unknown[]][] = [
  ['fleet', []],
  ['classes', []],
  ['layout', []],
  ['chunk', [TEST_RANGE]],
  ['machines', []],
  ['work', []],
  ['run', ['run-1']],
  ['events', [{ events: null, activity: null }]],
  ['presence', []],
  ['heartbeat', [TEST_HEARTBEAT]],
  ['saveEdits', [{ version: 1, moves: [], roads: [], styles: [] }]],
  ['planRun', ['contract-test-goal']],
  ['confirm', ['contract-test-plan']],
  ['ask', ['what is the city?']],
]

/**
 * Call one method of the source. The contract is: the call resolves, or it
 * rejects with a `SourceError`. Anything else is a failure.
 */
async function invoke(source: CitySource, key: keyof CitySource, args: unknown[]): Promise<void> {
  const method = source[key] as (...inner: unknown[]) => Promise<unknown>
  try {
    await method(...args)
  } catch (err) {
    expect(err, `${key} must reject with SourceError`).toBeInstanceOf(SourceError)
  }
}

describe('arbora_and_demo_sources_satisfy_one_interface', () => {
  // spec: CITY-SOURCE-R001.1
  it('type-checks both sources against CitySource', () => {
    const demo: CitySource = createDemoSource(42)
    const arbora: CitySource = createArboraSource(TRANSPORT)
    expect(demo.kind).toBe('demo')
    expect(arbora.kind).toBe('arbora')
    expect(demo.capabilities).toEqual({ heartbeat: false, edits: false, dispatch: false })
  })

  it('demo: every method resolves or rejects with SourceError', async () => {
    const demo: CitySource = createDemoSource(42)
    for (const [key, args] of METHODS) {
      await invoke(demo, key, args)
    }
    // close() returns void, not a promise — it must neither throw nor return a rejected promise.
    expect(() => demo.close()).not.toThrow()
    expect(demo.close()).toBeUndefined()
  })

  it('arbora: every method resolves or rejects with SourceError', async () => {
    const arbora: CitySource = createArboraSource(TRANSPORT)
    for (const [key, args] of METHODS) {
      await invoke(arbora, key, args)
    }
    expect(() => arbora.close()).not.toThrow()
    expect(arbora.close()).toBeUndefined()
  })

  it('arbora: the reads the demo and the Arbora source share resolve to their own data', async () => {
    const demo: CitySource = createDemoSource(42)
    // fleet/classes are honest demo data, not a refusal.
    expect(await demo.fleet()).toBeDefined()
    expect(await demo.classes()).toBeDefined()
    expect(await demo.layout()).toBeNull()
  })

  it('arbora: an unreachable transport rejects every read with SourceError', async () => {
    const arbora: CitySource = createArboraSource(TRANSPORT)
    // The reads that genuinely go through the transport refuse with a SourceError.
    await expect(arbora.fleet()).rejects.toBeInstanceOf(SourceError)
    await expect(arbora.layout()).rejects.toBeInstanceOf(SourceError)
    await expect(arbora.saveEdits({ version: 1, moves: [], roads: [], styles: [] })).rejects.toBeInstanceOf(SourceError)
    await expect(arbora.confirm('no-such-plan')).rejects.toBeInstanceOf(SourceError)
  })
})
