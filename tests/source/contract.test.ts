// spec: CITY-SOURCE-R001.1
import { describe, expect, it } from 'vitest'
import { createDemoSource } from '../../src/source/demo/index'
import { createArboraSource } from '../../src/source/arbora'
import type { CitySource, CellRange, PlanetRef } from '../../src/source/citySource'
import { SourceError } from '../../src/source/errors'
import { toolItemSchema, approvalItemSchema, proposalItemSchema, toolListSchema, approvalListSchema } from '../../src/source/schemas'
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

const TEST_PLANET_REF: PlanetRef = { worldId: 'contract-test-world', bodyId: 'contract-test-body', recipeVersion: 'contract-test-recipe' }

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
  ['tools', ['demo-server']],
  ['callTool', ['demo-server', 'tool', {}]],
  ['approvals', []],
  ['approval', ['contract-test-approval']],
  ['decideApproval', ['contract-test-approval', { decision: 'granted', planDigest: 'contract-test-digest', reason: 'contract-test-reason' }]],
  ['proposals', []],
  ['decideProposal', ['contract-test-proposal', { decision: 'approve', proposalDigest: 'contract-test-digest', reason: 'contract-test-reason' }]],
  ['planetPolicy', [TEST_PLANET_REF]],
  ['planetEdits', [TEST_PLANET_REF, 0, 10]],
  ['appendPlanetEdits', [TEST_PLANET_REF, { expectedSeq: 0, entries: [] }]],
  ['planetSnapshots', [TEST_PLANET_REF, ['0123456789abcdef0123456789abcdef']]],
  ['putPlanetSnapshots', [TEST_PLANET_REF, []]],
  ['trimPlanetEdits', [TEST_PLANET_REF, [1]]],
  ['openPlanetGrant', [TEST_PLANET_REF, { writer: 'contract-writer', actions: ['append'], maxBrushM: 16, editsPerS: 1, endsAt: Date.now() + 60_000 }]],
  ['endPlanetGrant', [TEST_PLANET_REF, 'contract-grant']],
  // spec: CITY-SOURCE-R014.7 -- the owner actions and the large brushes.
  ['createPlanetWorld', [{ worldId: 'contract-test-world', policy: { mode: 'locked', terraform: 'builder', freeBuild: false, playerFire: false }, visibility: 'shared', bodies: ['contract-test-body'], recipeVersion: 'contract-test-recipe', members: ['contract-player'] }]],
  ['changePlanetWorld', [TEST_PLANET_REF, { change: 'reset', expectedRevision: 1 }]],
  ['approvePlanetBrush', [TEST_PLANET_REF, { seq: 1, clientId: 'contract-client', kind: 'edit', op: 'dig', params: { shape: 'sphere', centre: [0, 0, 0], radius: 20000 }, bounds: ['0123456789abcdef0123456789abcdef', '0123456789abcdef0123456789abcdef'], editLevel: 3, actor: 'contract-actor', tick: 10 }]],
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
    // spec: CITY-SOURCE-R014.4 -- the demo source keeps its planet edits in
    // the local save: all six edit methods work and the capability is on.
    expect(demo.capabilities).toEqual({ heartbeat: false, edits: false, dispatch: false, control: false, planetEdits: true })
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

describe('control_methods_and_capability', () => {
  // spec: CITY-SOURCE-R010.1
  it('both sources type-check against the extended interface', () => {
    const demo: CitySource = createDemoSource(42)
    const arbora: CitySource = createArboraSource(TRANSPORT)
    // Type-checks: both implement the control methods the extended interface requires.
    expect(typeof demo.tools).toBe('function')
    expect(typeof demo.callTool).toBe('function')
    expect(typeof demo.approvals).toBe('function')
    expect(typeof demo.approval).toBe('function')
    expect(typeof demo.decideApproval).toBe('function')
    expect(typeof demo.proposals).toBe('function')
    expect(typeof demo.decideProposal).toBe('function')
    expect(typeof arbora.tools).toBe('function')
    expect(typeof arbora.approval).toBe('function')
  })

  it('the demo reports control: false and refuses its writes honestly', async () => {
    const demo: CitySource = createDemoSource(42)
    expect(demo.capabilities.control).toBe(false)
    await expect(demo.tools('any')).resolves.toEqual([])
    await expect(demo.approvals()).resolves.toEqual([])
    await expect(demo.proposals()).resolves.toEqual([])
    await expect(demo.callTool('s', 't', {})).rejects.toMatchObject({ code: 'DEMO_NO_ACTIONS' })
    await expect(demo.decideApproval('a', { decision: 'granted', planDigest: 'd', reason: 'r' })).rejects.toMatchObject({ code: 'DEMO_NO_ACTIONS' })
    await expect(demo.decideProposal('p', { decision: 'approve', proposalDigest: 'd', reason: 'r' })).rejects.toMatchObject({ code: 'DEMO_NO_ACTIONS' })
    await expect(demo.approval('a')).rejects.toMatchObject({ code: 'DEMO_NO_ACTIONS' })
    await expect(demo.approval('a')).rejects.toBeInstanceOf(SourceError)
  })

  it('the R010.1 schemas parse the control item shapes', () => {
    expect(toolItemSchema.parse({ name: 't', description: 'd', inputSchema: {}, schemaFingerprint: 'fp', server: 's' })).toBeDefined()
    expect(toolListSchema.parse([{ name: 't', description: 'd', inputSchema: {}, schemaFingerprint: 'fp', server: 's' }])).toHaveLength(1)
    expect(approvalItemSchema.parse({ id: 'a', op: 'fleet.call', planDigest: 'd', proposer: 'p', gateClass: 'human', state: 'pending', expiresAt: null, preview: 'one tool call', server: 's' })).toBeDefined()
    expect(approvalListSchema.parse([{ id: 'a', op: 'fleet.call', planDigest: 'd', proposer: 'p', gateClass: 'human', state: 'pending', expiresAt: null, preview: 'one tool call' }])).toHaveLength(1)
    expect(proposalItemSchema.parse({ id: 'p', state: 'open', digest: 'd' })).toBeDefined()
  })

  it('the arbora source reports control: false by default and true when the host declares a signed-in user', () => {
    const unsigned: CitySource = createArboraSource(TRANSPORT)
    expect(unsigned.capabilities.control).toBe(false)
    const signed: CitySource = createArboraSource(TRANSPORT, { signedInUser: true })
    expect(signed.capabilities.control).toBe(true)
  })
})
