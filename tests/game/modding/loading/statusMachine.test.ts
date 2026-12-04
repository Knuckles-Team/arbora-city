// spec: CITY-PACKAGE-R007.2
/**
 * @file statusMachine.test.ts
 * @description The explicit status machine of the game loading tracker. The
 * table walks Discovered -> Loading -> Loaded | Failed | Disabled |
 * Uninstalled; every other pair raises IllegalModLoadTransition. The tracker
 * itself drives the machine through startLoading/markLoaded/markFailed/
 * markDisabled/markUninstalled.
 */
import { describe, expect, it } from 'vitest'
import {
  MOD_LOAD_STATES,
  MOD_LOAD_EVENTS,
  IllegalModLoadTransition,
  transitionModLoadStatus,
} from '../../../../src/game/modding/loading/statusMachine'
import { LoadTracker, ModStatus } from '../../../../src/game/modding/loading/status'

describe('the load status machine', () => {
  it('exposes its states and events', () => {
    expect(MOD_LOAD_STATES).toEqual(['Discovered', 'Loading', 'Loaded', 'Failed', 'Disabled', 'Uninstalled'])
    expect(MOD_LOAD_EVENTS).toEqual(['Start', 'Loaded', 'Fail', 'Disable', 'Uninstall'])
  })

  it('walks the legal edges', () => {
    expect(transitionModLoadStatus('Discovered', 'Start')).toBe('Loading')
    expect(transitionModLoadStatus('Discovered', 'Disable')).toBe('Disabled')
    expect(transitionModLoadStatus('Discovered', 'Uninstall')).toBe('Uninstalled')
    expect(transitionModLoadStatus('Loading', 'Start')).toBe('Loading')
    expect(transitionModLoadStatus('Loading', 'Loaded')).toBe('Loaded')
    expect(transitionModLoadStatus('Loading', 'Fail')).toBe('Failed')
    expect(transitionModLoadStatus('Loading', 'Disable')).toBe('Disabled')
    expect(transitionModLoadStatus('Loading', 'Uninstall')).toBe('Uninstalled')
  })

  it('every other pair raises IllegalModLoadTransition', () => {
    // Loaded/Failed/Disabled/Uninstalled are terminal; Discovered has no
    // Loaded/Fail edges; the Loading re-start is legal by design (no-op).
    const illegal = [
      ['Discovered', 'Loaded'],
      ['Discovered', 'Fail'],
      ['Loaded', 'Start'],
      ['Loaded', 'Loaded'],
      ['Loaded', 'Fail'],
      ['Loaded', 'Disable'],
      ['Loaded', 'Uninstall'],
      ['Failed', 'Start'],
      ['Failed', 'Loaded'],
      ['Failed', 'Fail'],
      ['Failed', 'Disable'],
      ['Failed', 'Uninstall'],
      ['Disabled', 'Start'],
      ['Disabled', 'Loaded'],
      ['Uninstalled', 'Start'],
      ['Uninstalled', 'Loaded'],
    ] as const
    for (const [state, event] of illegal) {
      expect(() => transitionModLoadStatus(state, event)).toThrow(IllegalModLoadTransition)
    }
  })

  it('the tracker drives the machine: birth, load, fail, disable', () => {
    const tracker = new LoadTracker()
    tracker.startLoading('alpha')
    expect(tracker.getStatus('alpha')).toBe(ModStatus.Loading)
    tracker.markLoaded('alpha')
    expect(tracker.getStatus('alpha')).toBe(ModStatus.Loaded)

    tracker.startLoading('beta')
    tracker.markFailed('beta', 'MOD_BAD_FORMAT')
    expect(tracker.getStatus('beta')).toBe(ModStatus.Failed)

    tracker.startLoading('gamma')
    tracker.markDisabled('gamma')
    expect(tracker.getStatus('gamma')).toBe(ModStatus.Disabled)

    tracker.startLoading('delta')
    tracker.markUninstalled('delta')
    expect(tracker.getStatus('delta')).toBe(ModStatus.Uninstalled)
  })

  it('the tracker refuses a transition the table refuses', () => {
    const tracker = new LoadTracker()
    tracker.startLoading('alpha')
    tracker.markLoaded('alpha')
    expect(() => tracker.markFailed('alpha', 'late')).toThrow(IllegalModLoadTransition)
  })
})
