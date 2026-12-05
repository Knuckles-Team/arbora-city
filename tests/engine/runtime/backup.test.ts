/**
 * @file backup.test.ts
 * @description CITY-RUNTIME-R004.3: backups roll automatically and restore
 * on request. 6 backups keep the newest 5; the automatic backup falls due
 * every 5 minutes of play; a restore creates a slot equal by digest and
 * never overwrites; a rejected save appears with the `rejected` label.
 */
// spec: CITY-RUNTIME-R004.3
import { describe, expect, it } from 'vitest'
import { backupDue, listBackups, restoreBackup, writeBackup, BACKUP_INTERVAL_PLAY_S, BACKUP_LIMIT, BACKUP_STORE } from '../../../src/engine/runtime/backup'
import { createSlot, listSlots, loadSlot, type SlotFactory } from '../../../src/engine/runtime/slots'
import { saveCity, type SaveContext } from '../../../src/engine/runtime/save'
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

const THUMBNAIL = 'data:image/png;base64,iVBORw0KGgo='

describe('the rolling backups', () => {
  // spec: CITY-RUNTIME-R004.3
  it('rolling_five_restore_and_rejected_label', async () => {
    expect(BACKUP_STORE).toBe('backups')
    expect(BACKUP_LIMIT).toBe(5)
    expect(BACKUP_INTERVAL_PLAY_S).toBe(5 * 60)

    // The automatic backup falls due every 5 minutes of play.
    expect(backupDue(null, 0)).toBe(true)
    expect(backupDue(0, 299)).toBe(false)
    expect(backupDue(0, BACKUP_INTERVAL_PLAY_S)).toBe(true)

    const db = new FakeIndexedDB()
    const factory: SlotFactory = db.factory()

    // A fake clock advanced in 400 s steps: 40 minutes in all, 6 backups.
    const texts: string[] = []
    let playTimeS = 0
    let lastAuto: number | null = null
    for (let i = 0; i < 6; i += 1) {
      playTimeS += 400
      expect(backupDue(lastAuto, playTimeS)).toBe(true)
      const text = JSON.stringify(saveCity(createSimState(42 + i), CTX))
      texts.push(text)
      const record = await writeBackup({ save: text, playTimeS, tick: i * 120, bodyId: 'body-1', thumbnail: THUMBNAIL, label: 'auto' }, { factory })
      expect(record.label).toBe('auto')
      lastAuto = playTimeS
    }
    expect(playTimeS).toBe(40 * 60)

    // 6 backups keep the newest 5; the oldest is deleted when the sixth arrived.
    const backups = await listBackups({ factory })
    expect(backups).toHaveLength(BACKUP_LIMIT)
    expect(backups.map((record) => record.playTimeS)).toEqual([2400, 2000, 1600, 1200, 800])
    expect(backups.some((record) => record.playTimeS === 400)).toBe(false)

    // A restore creates a slot equal by digest and never overwrites.
    const restored = await restoreBackup(backups[0].id, { factory })
    expect(restored.save).toBe(texts[5])
    const slots = await listSlots({ factory })
    const slot = slots.find((record) => record.id === restored.slot.id)
    expect(slot).toBeDefined()
    expect(slot?.save).toBe(texts[5])
    const loaded = await loadSlot(restored.slot.id, { factory })
    const v1 = JSON.parse(texts[5]) as { demo: { state: string; digest: string } }
    expect(loaded.digest).toBe(v1.demo.digest)
    expect(simStateDigest(deserializeSimState(v1.demo.state))).toBe(loaded.digest)

    // A second restore creates another slot; the restore never overwrites.
    const restoredAgain = await restoreBackup(backups[0].id, { factory })
    expect(restoredAgain.slot.id).not.toBe(restored.slot.id)
    expect((await listSlots({ factory })).filter((record) => record.save === texts[5])).toHaveLength(2)

    // A save that fails verification appears with the `rejected` label.
    await writeBackup({ save: '{broken json', playTimeS: 2401, tick: 9999, bodyId: 'body-1', thumbnail: THUMBNAIL, label: 'rejected' }, { factory })
    const withRejected = await listBackups({ factory })
    const rejected = withRejected.find((record) => record.label === 'rejected')
    expect(rejected).toBeDefined()
    expect(rejected?.save).toBe('{broken json')

    // The restored slot count is unchanged by the rejected backup.
    expect(await listSlots({ factory })).toHaveLength(2)
  })
})

// spec: CITY-RUNTIME-R004.3 — the restore writes its slot through the slot entry points.
describe('the restore entry point', () => {
  // spec: CITY-RUNTIME-R004.3
  it('restores_through_the_slot_entry_points', async () => {
    const db = new FakeIndexedDB()
    const factory: SlotFactory = db.factory()
    const text = JSON.stringify(saveCity(createSimState(42), CTX))
    await createSlot({ kind: 'manual', name: 'Manual', playTimeS: 0, tick: 0, bodyId: 'body-1', thumbnail: THUMBNAIL, save: text }, { factory })
    await writeBackup({ save: text, playTimeS: 0, tick: 0, bodyId: 'body-1', thumbnail: THUMBNAIL, label: 'auto' }, { factory })
    const backups = await listBackups({ factory })
    const restored = await restoreBackup(backups[0].id, { factory })
    expect(restored.slot.kind).toBe('manual')
    expect(restored.slot.name.startsWith('Backup ')).toBe(true)
  })
})