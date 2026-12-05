/**
 * @file save.test.ts
 * @description CITY-RUNTIME-R003.1: one versioned save schema. A save
 * round-trips with an equal digest; a state with 16384 moving entities saves
 * under the 2000000-character cap and loads to the same digest; a
 * 2000001-character state refuses `SAVE_TOO_LARGE` by name; version 2 refuses
 * `SAVE_VERSION_UNSUPPORTED`; a live save with a `demo` block refuses
 * `SAVE_INVALID`.
 */
// spec: CITY-RUNTIME-R003.1
import { describe, expect, it } from 'vitest'
import {
  CitySaveSchema,
  loadCity,
  loadSave,
  saveCity,
  SaveRefusal,
  SAVE_MAX_STATE_CHARS,
  type SaveContext,
} from '../../../src/engine/runtime/save'
import { createSimState, deserializeSimState, serializeSimState, type SimState } from '../../../src/engine/runtime/step'
import { simStateDigest } from '../../../src/engine/runtime/digest'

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
})