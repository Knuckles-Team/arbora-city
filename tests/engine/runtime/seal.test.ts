/**
 * @file seal.test.ts
 * @description CITY-RUNTIME-R004.5: save text is compressed and may be
 * encrypted with a player passphrase. A 1 MiB save compresses below 300 KiB
 * and round-trips at every level; an encrypted save round-trips with the
 * passphrase and refuses a wrong one with `SAVE_DECRYPT_FAILED`, leaving the
 * save intact; two seals of one text differ.
 */
// spec: CITY-RUNTIME-R004.5
import { describe, expect, it } from 'vitest'
import { seal, unseal } from '../../../src/engine/runtime/seal'
import { saveCity, SaveRefusal, type SaveContext } from '../../../src/engine/runtime/save'
import { createSimState, type SimState } from '../../../src/engine/runtime/step'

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

/** The 1 MiB sample save. */
const SAMPLE = JSON.stringify(saveCity(stateWithActors(16384), CTX))

describe('the save seal', () => {
  // spec: CITY-RUNTIME-R004.5
  it(
    'compress_levels_and_encrypt_round_trip',
    async () => {
      // The sample is a 1 MiB save.
      expect(SAMPLE.length).toBeGreaterThan(1024 * 1024)

      // It compresses below 300 KiB and round-trips at every level.
      for (const level of ['fast', 'balanced', 'small'] as const) {
        const sealed = await seal(SAMPLE, { level })
        expect(new TextEncoder().encode(sealed).length).toBeLessThan(300 * 1024)
        expect(await unseal(sealed)).toBe(SAMPLE)
      }

      // An encrypted save round-trips with the passphrase.
      const passphrase = 'correct horse battery staple'
      const sealedOnce = await seal(SAMPLE, { passphrase })
      expect(await unseal(sealedOnce, passphrase)).toBe(SAMPLE)

      // Two seals of one text differ: the salt and the nonce are random.
      const sealedTwice = await seal(SAMPLE, { passphrase })
      expect(sealedTwice).not.toBe(sealedOnce)

      // A wrong passphrase refuses SAVE_DECRYPT_FAILED and leaves the save intact.
      let refused: unknown = null
      try {
        await unseal(sealedOnce, 'wrong passphrase')
        throw new Error('the wrong passphrase was expected to refuse')
      } catch (err) {
        refused = err
      }
      expect(refused).toBeInstanceOf(SaveRefusal)
      expect((refused as SaveRefusal).code).toBe('SAVE_DECRYPT_FAILED')
      // The sealed text is intact: it still opens with the right passphrase.
      expect(await unseal(sealedOnce, passphrase)).toBe(SAMPLE)

      // A plain save text passes through unsealed.
      expect(await unseal(SAMPLE)).toBe(SAMPLE)
      expect(await unseal('not json')).toBe('not json')
    },
    120_000,
  )
})