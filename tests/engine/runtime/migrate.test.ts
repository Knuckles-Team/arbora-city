/**
 * @file migrate.test.ts
 * @description CITY-RUNTIME-R004.2: a save is verified, version-checked and
 * upgraded on load. A version 1 fixture loads to the current version with a
 * valid digest; a legacy fixture without a version upgrades through the
 * v0->v1 step; version 99 refuses `SAVE_VERSION_NEWER` and names both
 * numbers; an injected failing step restores the pre-migration copy and
 * refuses `SAVE_MIGRATION_FAILED`; an edited digest refuses
 * `SAVE_DIGEST_MISMATCH`.
 */
// spec: CITY-RUNTIME-R004.2
import { describe, expect, it } from 'vitest'
import { createSlot, listSlots, loadSlot, type SlotFactory } from '../../../src/engine/runtime/slots'
import { CURRENT_SAVE_VERSION, MIGRATION_STEPS, migrateSave, type MigrationStep } from '../../../src/engine/runtime/migrate'
import { saveCity, SaveRefusal, type SaveContext } from '../../../src/engine/runtime/save'
import { createSimState, deserializeSimState } from '../../../src/engine/runtime/step'
import { simStateDigest } from '../../../src/engine/runtime/digest'
import { FakeIndexedDB } from './slotsFixtures'

const CTX: SaveContext = {
  mode: 'demo',
  seed: 42,
  clockState: 'Running',
  avatar: { mode: 'Street', position: [1, 2, 3], heading: 0.5, vehicleKind: null, interiorId: null },
  camera: { mode: 'Orbit', position: [4, 5, 6], target: [1, 2, 3] },
  mission: null,
}

/** The version 1 fixture: a real demo save of the running version. */
const SAVE_V1 = JSON.stringify(saveCity(createSimState(42), CTX))

/** The legacy fixture: the same save without a version field, so version 0. */
const SAVE_V0 = (() => {
  const data = JSON.parse(SAVE_V1) as Record<string, unknown>
  delete data['version']
  return JSON.stringify(data)
})()

/** One slot input carrying the given save text. */
function slotInput(name: string, save: string): { kind: 'manual'; name: string; playTimeS: number; tick: number; bodyId: string; thumbnail: string; save: string } {
  return { kind: 'manual', name, playTimeS: 60, tick: 120, bodyId: 'body-1', thumbnail: 'data:image/png;base64,iVBORw0KGgo=', save }
}

/** The refusal code `run` raises, failing the test when it does not raise. */
async function refusalCode(run: () => Promise<unknown>): Promise<string> {
  try {
    await run()
  } catch (err) {
    expect(err).toBeInstanceOf(SaveRefusal)
    return (err as SaveRefusal).code
  }
  throw new Error('the call was expected to refuse')
}

/** The slot id of the slot with `name`. */
async function idOf(factory: SlotFactory, name: string): Promise<string> {
  const records = await listSlots({ factory })
  const record = records.find((r) => r.name === name)
  if (!record) throw new Error(`the slot ${name} is missing`)
  return record.id
}

describe('the save migration', () => {
  // spec: CITY-RUNTIME-R004.2
  it('verify_newer_older_and_failed_step', async () => {
    expect(CURRENT_SAVE_VERSION).toBe(1)
    expect(MIGRATION_STEPS.map((step) => [step.from, step.to])).toEqual([[0, 1]])

    // The hand-written step is a pure function with its fixture.
    const step = MIGRATION_STEPS[0]
    expect(step).toBeDefined()
    if (!step) throw new Error('the v0->v1 step is missing')
    expect(step.migrate(step.fixture.before)).toBe(step.fixture.after)
    expect(JSON.parse(step.migrate(SAVE_V0))).toEqual(JSON.parse(SAVE_V1))

    // The chain keeps the original text as the pre-migration copy.
    const upgraded = migrateSave(SAVE_V0)
    expect(upgraded.migrated).toBe(true)
    expect(upgraded.fromVersion).toBe(0)
    expect(upgraded.toVersion).toBe(CURRENT_SAVE_VERSION)
    expect(upgraded.preMigrationCopy).toBe(SAVE_V0)
    expect(JSON.parse(upgraded.json)).toEqual(JSON.parse(SAVE_V1))
    expect(migrateSave(SAVE_V1).migrated).toBe(false)

    const db = new FakeIndexedDB()
    const factory: SlotFactory = db.factory()

    // A version 1 fixture loads to the current version with a valid digest.
    await createSlot(slotInput('Current', SAVE_V1), { factory })
    const loaded = await loadSlot(await idOf(factory, 'Current'), { factory })
    expect(loaded.save.version).toBe(CURRENT_SAVE_VERSION)
    expect(loaded.migrated).toBe(false)
    expect(loaded.preMigrationCopy).toBeNull()
    const v1 = JSON.parse(SAVE_V1) as { demo: { state: string; digest: string } }
    expect(loaded.digest).toBe(v1.demo.digest)
    expect(simStateDigest(deserializeSimState(v1.demo.state))).toBe(loaded.digest)

    // A legacy fixture upgrades through the chain and loads with a valid digest.
    await createSlot(slotInput('Legacy', SAVE_V0), { factory })
    const upgradedLoad = await loadSlot(await idOf(factory, 'Legacy'), { factory })
    expect(upgradedLoad.migrated).toBe(true)
    expect(upgradedLoad.preMigrationCopy).toBe(SAVE_V0)
    expect(upgradedLoad.save.version).toBe(1)
    expect(upgradedLoad.digest).toBe(loaded.digest)

    // Version 99 refuses SAVE_VERSION_NEWER and names both numbers.
    await createSlot(slotInput('Future', JSON.stringify({ ...v1, version: 99 })), { factory })
    const futureId = await idOf(factory, 'Future')
    expect(await refusalCode(() => loadSlot(futureId, { factory }))).toBe('SAVE_VERSION_NEWER')
    try {
      await loadSlot(futureId, { factory })
      throw new Error('the version 99 save was expected to refuse')
    } catch (err) {
      expect(err).toBeInstanceOf(SaveRefusal)
      expect((err as SaveRefusal).message).toContain('99')
      expect((err as SaveRefusal).message).toContain(String(CURRENT_SAVE_VERSION))
    }

    // An injected failing step restores the pre-migration copy and refuses.
    const failing: MigrationStep = {
      from: 0,
      to: 1,
      migrate: () => {
        throw new Error('the injected step fails')
      },
      fixture: { before: SAVE_V0, after: SAVE_V0 },
    }
    await createSlot(slotInput('Injected', SAVE_V0), { factory })
    const injectedId = await idOf(factory, 'Injected')
    expect(await refusalCode(() => loadSlot(injectedId, { factory, steps: [failing] }))).toBe('SAVE_MIGRATION_FAILED')
    // The pre-migration copy is intact: the slot still holds the original text.
    const kept = (await listSlots({ factory })).find((record) => record.id === injectedId)
    expect(kept?.save).toBe(SAVE_V0)

    // An edited digest refuses SAVE_DIGEST_MISMATCH.
    const edited = JSON.stringify({ ...v1, demo: { ...v1.demo, digest: 'tampered' } })
    await createSlot(slotInput('Edited', edited), { factory })
    const editedId = await idOf(factory, 'Edited')
    expect(await refusalCode(() => loadSlot(editedId, { factory }))).toBe('SAVE_DIGEST_MISMATCH')
  })
})