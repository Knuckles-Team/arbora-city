/**
 * @file slots.test.ts
 * @description CITY-RUNTIME-R004.1: the save slots in browser storage. Ten
 * manual slots fill and the 11th refuses `SLOT_FULL`; the quick and auto
 * slots are single; a write that fails midway leaves the old record equal by
 * digest; listing returns name, time, tick and thumbnail for each.
 */
// spec: CITY-RUNTIME-R004.1
import { describe, expect, it } from 'vitest'
import {
  createSlot,
  deleteSlot,
  listSlots,
  overwriteSlot,
  SLOT_DATABASE,
  SLOT_STORE,
  SlotRefusal,
  type SlotInput,
} from '../../../src/engine/runtime/slots'
import { FakeIndexedDB } from './slotsFixtures'
import { saveCity, type SaveContext } from '../../../src/engine/runtime/save'
import { createSimState } from '../../../src/engine/runtime/step'

const CTX: SaveContext = {
  mode: 'demo',
  seed: 42,
  clockState: 'Running',
  avatar: { mode: 'Street', position: [1, 2, 3], heading: 0.5, vehicleKind: null, interiorId: null },
  camera: { mode: 'Orbit', position: [4, 5, 6], target: [1, 2, 3] },
  mission: null,
}

/** The save text of one demo run: the `CitySave` JSON of CITY-RUNTIME-R003.1. */
const SAVE_TEXT = JSON.stringify(saveCity(createSimState(42), CTX))
/** A second save text, from another seed. */
const OTHER_SAVE_TEXT = JSON.stringify(saveCity(createSimState(43), CTX))
/** A small thumbnail stands in for the generated one. */
const THUMBNAIL = 'data:image/png;base64,iVBORw0KGgo='

/** One slot input, with the fields the test varies. */
function input(overrides: Partial<SlotInput> = {}): SlotInput {
  return {
    kind: 'manual',
    name: 'Slot',
    playTimeS: 0,
    tick: 0,
    bodyId: 'body-1',
    thumbnail: THUMBNAIL,
    save: SAVE_TEXT,
    ...overrides,
  }
}

describe('the save slots', () => {
  // spec: CITY-RUNTIME-R004.1
  it('ten_manual_slots_quick_auto_and_atomic_write', async () => {
    const db = new FakeIndexedDB()
    const deps = { factory: db.factory() }
    expect(SLOT_DATABASE).toBe('arbora-city')
    expect(SLOT_STORE).toBe('slots')

    // Ten manual slots fill the ring.
    for (let i = 0; i < 10; i += 1) {
      const record = await createSlot(input({ name: `Slot ${i + 1}`, playTimeS: i * 60, tick: i * 120, bodyId: `body-${i}` }), deps)
      expect(record.kind).toBe('manual')
    }

    // The 11th manual slot refuses SLOT_FULL.
    let refused: unknown = null
    try {
      await createSlot(input({ name: 'Slot 11' }), deps)
      throw new Error('the 11th manual slot was expected to refuse')
    } catch (err) {
      refused = err
    }
    expect(refused).toBeInstanceOf(SlotRefusal)
    expect((refused as SlotRefusal).code).toBe('SLOT_FULL')

    // The quick and auto slots are single: a second quick create overwrites the first.
    await createSlot(input({ kind: 'quick', name: 'Quick' }), deps)
    await createSlot(input({ kind: 'quick', name: 'Quick again', save: OTHER_SAVE_TEXT }), deps)
    await createSlot(input({ kind: 'auto', name: 'Auto' }), deps)
    const slots = await listSlots(deps)
    expect(slots.filter((record) => record.kind === 'manual')).toHaveLength(10)
    expect(slots.filter((record) => record.kind === 'quick')).toHaveLength(1)
    expect(slots.filter((record) => record.kind === 'auto')).toHaveLength(1)
    expect(slots.find((record) => record.kind === 'quick')?.save).toBe(OTHER_SAVE_TEXT)

    // A write that fails midway leaves the old record equal by digest.
    const first = slots.find((record) => record.kind === 'manual')
    expect(first).toBeDefined()
    if (!first) throw new Error('the first manual slot is missing')
    db.failWrites = true
    await expect(overwriteSlot(first.id, input({ name: 'Corrupted', save: OTHER_SAVE_TEXT }), deps)).rejects.toThrow()
    db.failWrites = false
    const kept = (await listSlots(deps)).find((record) => record.id === first.id)
    expect(kept?.save).toBe(first.save)
    expect(kept?.name).toBe(first.name)
    expect(kept?.tick).toBe(first.tick)

    // Listing returns name, time, tick and thumbnail for each record.
    for (const record of await listSlots(deps)) {
      expect(record.name.length).toBeGreaterThanOrEqual(1)
      expect(record.name.length).toBeLessThanOrEqual(32)
      expect(typeof record.playTimeS).toBe('number')
      expect(typeof record.tick).toBe('number')
      expect(typeof record.thumbnail).toBe('string')
      expect(record.thumbnail.length).toBeGreaterThan(0)
    }

    // The slot name and the thumbnail size are the record's contract.
    await expect(createSlot(input({ name: '' }), deps)).rejects.toThrow()
    await expect(createSlot(input({ name: 'x'.repeat(33) }), deps)).rejects.toThrow()
    await expect(createSlot(input({ thumbnail: 'x'.repeat(64 * 1024 + 1) }), deps)).rejects.toThrow()

    // A delete removes one slot; the undo of a delete lives in the backup of CITY-RUNTIME-R004.3.
    await deleteSlot(first.id, deps)
    expect((await listSlots(deps)).some((record) => record.id === first.id)).toBe(false)

    // Every open went to the one database, and the store the records live in is `slots`.
    expect(db.opened.every((name) => name === SLOT_DATABASE)).toBe(true)
    expect(db.opened.length).toBeGreaterThan(0)
    expect(db.hasStore(SLOT_STORE)).toBe(true)
  })
})
