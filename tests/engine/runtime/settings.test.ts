/**
 * @file settings.test.ts
 * @description CITY-RUNTIME-R006: player settings persist and fall back to
 * defaults.
 */
// spec: CITY-RUNTIME-R006
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  PLAYER_SETTINGS_DEFAULTS,
  SETTINGS_KEY,
  loadSettings,
  saveSettings,
  type PlayerSettings,
} from '../../../src/engine/runtime/settings'

const VALID: PlayerSettings = { quality: 'high', speed: 2, clockFormat: '12h', volume: 40, handedness: 'left' }

describe('player settings', () => {
  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  // spec: CITY-RUNTIME-R006
  it('validate_default_and_override', () => {
    // A valid file loads.
    saveSettings(VALID)
    expect(loadSettings()).toEqual(VALID)

    // A file with volume 300 keeps the other four fields and sets volume 80.
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...VALID, volume: 300 }))
    expect(loadSettings()).toEqual({ ...VALID, volume: 80 })
    // The fallback is logged with the field.
    expect(warn.mock.calls.some((call) => call[0] === 'SETTINGS_DEFAULTED' && call[1] === 'volume')).toBe(true)

    // Invalid JSON gives all defaults.
    localStorage.setItem(SETTINGS_KEY, '{ not json')
    expect(loadSettings()).toEqual(PLAYER_SETTINGS_DEFAULTS)

    // A missing file gives all defaults too.
    localStorage.removeItem(SETTINGS_KEY)
    expect(loadSettings()).toEqual(PLAYER_SETTINGS_DEFAULTS)

    // An out-of-range clock format falls back to 24h and keeps the rest.
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...VALID, clockFormat: '99h' }))
    expect(loadSettings()).toEqual({ ...VALID, clockFormat: '24h' })

    // A URL parameter wins without writing. Every page query names its seed
    // (CITY-PACKAGE-R004.2); a seedless query refuses the page, and the
    // settings simply keep the stored values.
    saveSettings(VALID)
    const before = localStorage.getItem(SETTINGS_KEY)
    expect(loadSettings('?speed=4&quality=low').speed).toBe(VALID.speed)
    const overridden = loadSettings('?seed=1&speed=4&quality=low')
    expect(overridden.speed).toBe(4)
    expect(overridden.quality).toBe('low')
    // The stored fields the URL does not carry stay.
    expect(overridden.clockFormat).toBe('12h')
    expect(overridden.volume).toBe(40)
    expect(overridden.handedness).toBe('left')
    // Nothing was written: the stored value is untouched.
    expect(localStorage.getItem(SETTINGS_KEY)).toBe(before)
    // Without the query the stored values load.
    expect(loadSettings()).toEqual(VALID)
  })
})
