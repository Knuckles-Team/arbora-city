import { describe, expect, it } from 'vitest'
import { classify } from '../../../src/engine/ship/scaleClass.js'

describe('CITY-SHIPBUILD-R003 scale classes', () => {
  it('scout_limits', () => {
    const base = { lengthM: 10, engines: 2, cockpits: 1, weaponPods: 0, cargoBays: 0 }
    expect(classify(base)).toMatchObject({ ok: true, cls: { name: 'scout' } })
    const over = classify({ ...base, engines: 4 })
    expect(over.ok).toBe(false)
    expect(over.violations).toContain('engines')
  })
  it('corvette_limits', () => {
    const ship = { lengthM: 75, engines: 4, cockpits: 1, weaponPods: 3, cargoBays: 2, rooms: ['livingQuarter'] as const }
    expect(classify(ship)).toMatchObject({ ok: true, cls: { name: 'corvette' } })
    expect(classify({ ...ship, rooms: [] }).violations).toContain('room:livingQuarter')
  })
  it('frigate_limits', () => {
    const ship = { lengthM: 300, engines: 6, cockpits: 1, weaponPods: 5, cargoBays: 5, rooms: ['livingQuarter', 'medicalBay'] as const }
    expect(classify(ship)).toMatchObject({ ok: true, cls: { name: 'frigate' } })
  })
  it('mothership_limits', () => {
    const ship = { lengthM: 2000, engines: 12, cockpits: 3, weaponPods: 10, cargoBays: 12, rooms: ['livingQuarter', 'medicalBay', 'commandCentre'] as const }
    expect(classify(ship)).toMatchObject({ ok: true, cls: { name: 'mothership' } })
    expect(classify({ ...ship, lengthM: 700 })).toMatchObject({ ok: false, cls: undefined })
  })
})
