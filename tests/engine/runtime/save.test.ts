/**
 * @file save.test.ts
 * @description CITY-RUNTIME-R003.1: one versioned save schema. A save
 * round-trips with an equal digest; a state with 16384 moving entities saves
 * under the 2000000-character cap and loads to the same digest; a
 * 2000001-character state refuses `SAVE_TOO_LARGE` by name; version 2 refuses
 * `SAVE_VERSION_UNSUPPORTED`; a live save with a `demo` block refuses
 * `SAVE_INVALID`.
 *
 * CITY-RUNTIME-R003.2: a demo city at tick 1200 saves to a `localStorage`
 * stub and loads to the same digest at the same tick; an edited digest
 * refuses `SAVE_DIGEST_MISMATCH` and the running tick continues; a full
 * storage refuses `SAVE_STORAGE_FULL`; the recording transport sees no call.
 *
 * CITY-WORLD-R122: the spine's world records live in one save store keyed by
 * world identity — one save per body and instance; a refused write reports
 * false and a refused read reports no save.
 */
// spec: CITY-RUNTIME-R003.1
import { describe, expect, it } from 'vitest'
import {
  CitySaveSchema,
  loadCity,
  loadDemoSave,
  loadSave,
  readDemoSave,
  readWorldRecord,
  SAVE_STORAGE_KEY,
  saveCity,
  SaveRefusal,
  SAVE_MAX_STATE_CHARS,
  worldSaveKey,
  writeDemoSave,
  writeWorldRecord,
  type SaveContext,
  type SaveStorage,
} from '../../../src/engine/runtime/save'
import { createSimState, deserializeSimState, serializeSimState, type SimState } from '../../../src/engine/runtime/step'
import { simStateDigest } from '../../../src/engine/runtime/digest'
import { createSimHost } from '../../../src/engine/runtime/sim.worker'
import type { SimMessage } from '../../../src/engine/runtime/messages'
import { createArboraSource, type ArboraTransport } from '../../../src/source'

const CTX: SaveContext = {
  mode: 'demo',
  seed: 42,
  clockState: 'Running',
  avatar: { mode: 'Street', position: [1, 2, 3], heading: 0.5, vehicleKind: null, interiorId: null },
  camera: { mode: 'Orbit', position: [4, 5, 6], target: [1, 2, 3] },
  mission: null,
}

/** A state with `n` moving actors at compact poses. */
function stateWithActors(n: number): SimState {
  const state = createSimState(42)
  state.tick = 120
  state.actors = Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    kind: 'walker' as const,
    position: [i % 100, 0, 0],
    rotation: [0, 0, 0, 1],
    velocity: [0, 0, 0],
  }))
  return state
}

/** The refusal code `run` raises, failing the test when it does not raise. */
function refusalCode(run: () => unknown): string {
  try {
    run()
  } catch (err) {
    expect(err).toBeInstanceOf(SaveRefusal)
    return (err as SaveRefusal).code
  }
  throw new Error('the call was expected to refuse')
}

describe('the versioned save', () => {
  // spec: CITY-RUNTIME-R003.1
  it('schema_round_trip_and_refusals', () => {
    // A valid save round-trips with an equal digest.
    const state = createSimState(42)
    state.tick = 120
    state.clockS = 8 * 3600 + 90
    const save = saveCity(state, CTX)
    expect(save.version).toBe(1)
    expect(save.mode).toBe('demo')
    expect(save.seed).toBe(42)
    expect(save.tick).toBe(120)
    // 08:01:30 is minute 481 of the day.
    expect(save.clock).toEqual({ state: 'Running', speed: 1, timeOfDayMin: 481 })
    expect(save.demo).not.toBeNull()
    expect(CitySaveSchema.safeParse(save).success).toBe(true)

    const loaded = loadCity(JSON.stringify(save))
    expect(loaded).toEqual(save)
    // The state behind demo.state digests to demo.digest: the round-trip keeps it.
    expect(loaded.demo?.digest).toBe(simStateDigest(state))
    expect(simStateDigest(deserializeSimState(loaded.demo?.state ?? ''))).toBe(loaded.demo?.digest)

    // A state with 16384 moving entities saves under the cap and loads to the same digest.
    const big = stateWithActors(16384)
    const bigJson = serializeSimState(big)
    expect(bigJson.length).toBeLessThanOrEqual(SAVE_MAX_STATE_CHARS)
    const bigSave = saveCity(big, CTX)
    const bigLoaded = loadCity(JSON.stringify(bigSave))
    expect(bigLoaded.demo?.digest).toBe(bigSave.demo?.digest)
    expect(simStateDigest(deserializeSimState(bigLoaded.demo?.state ?? ''))).toBe(bigLoaded.demo?.digest)

    // A 2000001-character state refuses SAVE_TOO_LARGE by name.
    expect(SAVE_MAX_STATE_CHARS).toBe(2000000)
    const oversized = { ...save, demo: { state: 'x'.repeat(SAVE_MAX_STATE_CHARS + 1), digest: save.demo?.digest ?? '' } }
    expect(refusalCode(() => loadSave(JSON.stringify(oversized)))).toBe('SAVE_TOO_LARGE')

    // version 2 refuses SAVE_VERSION_UNSUPPORTED.
    expect(refusalCode(() => loadSave(JSON.stringify({ ...save, version: 2 })))).toBe('SAVE_VERSION_UNSUPPORTED')

    // A live save with a demo block refuses SAVE_INVALID.
    const liveWithDemo = { ...save, mode: 'live', demo: { state: '{}', digest: 'x' } }
    expect(refusalCode(() => loadSave(JSON.stringify(liveWithDemo)))).toBe('SAVE_INVALID')

    // A live save without the demo block is valid.
    const liveClean = loadSave(JSON.stringify({ ...save, mode: 'live', demo: null }))
    expect(liveClean.mode).toBe('live')
    expect(liveClean.demo).toBeNull()

    // A broken JSON refuses SAVE_INVALID.
    expect(refusalCode(() => loadSave('{not json'))).toBe('SAVE_INVALID')
  })

  // spec: CITY-RUNTIME-R003.2
  it('demo_save_load_and_digest_check', async () => {
    expect(SAVE_STORAGE_KEY).toBe('arbora-city.save.demo')

    // A recording transport: the demo save writes nothing through the source.
    const recorded: string[] = []
    const transport: ArboraTransport = {
      invoke: (op) => {
        recorded.push(op)
        return Promise.resolve(undefined)
      },
    }
    const source = createArboraSource(transport)

    // A demo city at tick 1200: the worker host steps the real city there.
    const noEngines = {
      loadEngines: async () => [{ id: 'jolt' as const, reason: 'fetch' as const }, { id: 'recast' as const, reason: 'fetch' as const }],
    }
    const posted: SimMessage[] = []
    const host = createSimHost((m) => posted.push(m), { makeHost: () => ({ actors: [], worlds: [] }), ...noEngines })
    await host.handle({ type: 'init', seed: 42, mode: 'demo', startTimeS: 8 * 3600, speed: 1 })
    for (let t = 0; t <= 60_000; t += 250) host.wake(t)
    expect(host.state?.tick).toBe(1200)

    // Save: the worker answers the serialized state; the save stores it in the one demo slot.
    posted.length = 0
    await host.handle({ type: 'saveRequest' })
    const stateMsg = posted.find((m): m is Extract<SimMessage, { type: 'state' }> => m.type === 'state')
    expect(stateMsg).toBeDefined()
    if (!stateMsg) throw new Error('the worker did not answer the save request')
    expect(stateMsg.tick).toBe(1200)
    expect(stateMsg.digest).toBe(simStateDigest(deserializeSimState(stateMsg.json)))
    const save = saveCity(deserializeSimState(stateMsg.json), { ...CTX, seed: 42 })
    expect(save.tick).toBe(1200)
    expect(save.demo?.digest).toBe(stateMsg.digest)

    // The stub storage holds one slot, replacing the previous one: the city
    // runs one tick more and saves again.
    posted.length = 0
    host.wake(60_050)
    expect(host.state?.tick).toBe(1201)
    await host.handle({ type: 'saveRequest' })
    const stateMsg2 = posted.find((m): m is Extract<SimMessage, { type: 'state' }> => m.type === 'state')
    expect(stateMsg2).toBeDefined()
    if (!stateMsg2) throw new Error('the worker did not answer the second save request')
    const save2 = saveCity(deserializeSimState(stateMsg2.json), { ...CTX, seed: 42 })
    expect(save2.tick).toBe(1201)

    const storage = new MapStorage()
    writeDemoSave(JSON.stringify(save), storage)
    writeDemoSave(JSON.stringify(save2), storage)
    expect(storage.size()).toBe(1)
    expect(readDemoSave(storage)).toBe(JSON.stringify(save2))

    // Load: the saved city loads to the same digest at the same tick.
    const loaded = loadDemoSave(readDemoSave(storage)!)
    expect(loaded.tick).toBe(1201)
    expect(loaded.demo?.digest).toBe(save2.demo?.digest)
    expect(simStateDigest(deserializeSimState(loaded.demo?.state ?? ''))).toBe(loaded.demo?.digest)

    // The worker restores the state through the init command with the restored state.
    const hostB = createSimHost(() => {}, { makeHost: () => ({ actors: [], worlds: [] }), ...noEngines })
    await hostB.handle({
      type: 'init',
      seed: 42,
      mode: 'demo',
      startTimeS: loaded.clock.timeOfDayMin * 60,
      speed: 1,
      state: loaded.demo?.state,
    })
    expect(hostB.state?.tick).toBe(1201)
    expect(simStateDigest(hostB.state!)).toBe(loaded.demo?.digest)

    // An edited digest refuses SAVE_DIGEST_MISMATCH and the running tick continues.
    const edited = JSON.stringify({ ...save2, demo: { state: save2.demo?.state ?? '', digest: 'tampered' } })
    expect(refusalCode(() => loadDemoSave(edited))).toBe('SAVE_DIGEST_MISMATCH')
    hostB.wake(0)
    hostB.wake(100)
    expect((hostB.state?.tick ?? 0)).toBe(1203)

    // A full localStorage refuses SAVE_STORAGE_FULL.
    const full: SaveStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    }
    expect(refusalCode(() => writeDemoSave('{}', full))).toBe('SAVE_STORAGE_FULL')

    // The demo save writes nothing through the source: the recording transport saw no call.
    expect(source.kind).toBe('arbora')
    expect(recorded).toEqual([])
  })

  it('the_spine_world_records_live_in_one_store', () => {
    // One save per body and instance: the key carries the instance, the world
    // identity and the record kind when there is one.
    expect(worldSaveKey('playtest', 'starter-v1/42/system/0/planet/1')).toBe('arbora-city.world:playtest:starter-v1/42/system/0/planet/1')
    expect(worldSaveKey('playtest', 'starter-v1/42/system/0/planet/1/settlement/0', 'walk')).toBe('arbora-city.world:playtest:starter-v1/42/system/0/planet/1/settlement/0:walk')

    const storage = new MapStorage()
    const key = worldSaveKey('playtest', 'starter-v1/42/system/0/planet/1')
    expect(readWorldRecord(key, storage)).toBeNull()
    expect(writeWorldRecord(key, '{"day":1}', storage)).toBe(true)
    expect(readWorldRecord(key, storage)).toBe('{"day":1}')
    // A second instance is a different world: one save per body and instance.
    expect(readWorldRecord(worldSaveKey('other', 'starter-v1/42/system/0/planet/1'), storage)).toBeNull()

    // A refused write reports false; a refused read reports no save.
    const full: SaveStorage = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError') } }
    expect(writeWorldRecord(key, '{}', full)).toBe(false)
    const broken: SaveStorage = { getItem: () => { throw new Error('SecurityError') }, setItem: () => {} }
    expect(readWorldRecord(key, broken)).toBeNull()
  })
})

/** A `localStorage` stub: a Map behind the storage surface. */
class MapStorage implements SaveStorage {
  private map = new Map<string, string>()
  getItem(key: string): string | null {
    return this.map.get(key) ?? null
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value)
  }
  size(): number {
    return this.map.size
  }
}