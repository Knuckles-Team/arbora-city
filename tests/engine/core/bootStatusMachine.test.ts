// spec: CITY-RUNTIME-R001.6
/**
 * @file bootStatusMachine.test.ts
 * @description The explicit boot status machine: `Booting -> Ready` or
 * `Booting -> Error`. Every other pair raises IllegalBootTransition.
 */
import { describe, expect, it } from 'vitest'
import {
  BOOT_STATES,
  BOOT_EVENTS,
  IllegalBootTransition,
  transitionBoot,
} from '../../../src/engine/core/bootStatusMachine'

describe('the boot status machine', () => {
  it('exposes its states and events', () => {
    expect(BOOT_STATES).toEqual(['Booting', 'Ready', 'Error'])
    expect(BOOT_EVENTS).toEqual(['Ready', 'Fail'])
  })

  it('walks the legal edges', () => {
    expect(transitionBoot('Booting', 'Ready')).toBe('Ready')
    expect(transitionBoot('Booting', 'Fail')).toBe('Error')
  })

  it('every other pair raises IllegalBootTransition', () => {
    const illegal = [
      ['Ready', 'Ready'],
      ['Ready', 'Fail'],
      ['Error', 'Ready'],
      ['Error', 'Fail'],
    ] as const
    for (const [state, event] of illegal) {
      expect(() => transitionBoot(state, event)).toThrow(IllegalBootTransition)
    }
  })
})
