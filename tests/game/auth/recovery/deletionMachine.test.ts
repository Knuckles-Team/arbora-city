// spec: CITY-ONLINE-R001.4
/**
 * @file deletionMachine.test.ts
 * @description The explicit status machine of one account-deletion request:
 * `Pending -> Processing -> Completed`, with Cancel from Pending. The machine
 * walks the legal edges and refuses every other pair.
 */
import { describe, expect, it } from 'vitest'
import {
  ACCOUNT_DELETION_STATES,
  ACCOUNT_DELETION_EVENTS,
  IllegalAccountDeletionTransition,
  transitionAccountDeletion,
} from '../../../../src/game/auth/auth/recovery/deletionMachine'

describe('the account deletion machine', () => {
  it('exposes its states and events', () => {
    expect(ACCOUNT_DELETION_STATES).toEqual(['Pending', 'Processing', 'Completed'])
    expect(ACCOUNT_DELETION_EVENTS).toEqual(['Begin', 'Finalize', 'Cancel'])
  })

  it('walks the legal edges', () => {
    expect(transitionAccountDeletion('Pending', 'Begin')).toBe('Processing')
    expect(transitionAccountDeletion('Pending', 'Finalize')).toBe('Completed')
    expect(transitionAccountDeletion('Pending', 'Cancel')).toBe('Completed')
    expect(transitionAccountDeletion('Processing', 'Finalize')).toBe('Completed')
  })

  it('every other pair raises IllegalAccountDeletionTransition', () => {
    const illegal = [
      ['Processing', 'Begin'],
      ['Processing', 'Cancel'],
      ['Completed', 'Begin'],
      ['Completed', 'Finalize'],
      ['Completed', 'Cancel'],
    ] as const
    for (const [state, event] of illegal) {
      expect(() => transitionAccountDeletion(state, event)).toThrow(IllegalAccountDeletionTransition)
    }
  })
})
