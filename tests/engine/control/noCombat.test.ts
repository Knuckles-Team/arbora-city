/**
 * @file noCombat.test.ts
 * @description CITY-CONTROL-R001.3: no action harms an entity. No
 * `CityAction` type, catalog form or kit family id matches `weapon`,
 * `attack`, `shoot`, `kill` or `health`; the city carries no combat.
 */
// spec: CITY-CONTROL-R001.3
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CITY_ACTION_TYPES } from '../../../src/engine/core/actions'
import catalog from '../../../src/engine/mapping/catalog.json'

/** The forbidden words a combat-bearing name would carry. */
const FORBIDDEN = ['weapon', 'attack', 'shoot', 'kill', 'health'] as const

/** The forbidden words one name matches; empty when the name is clean. */
function matches(value: string): string[] {
  const lower = value.toLowerCase()
  return FORBIDDEN.filter((word) => lower.includes(word))
}

describe('the city carries no combat', () => {
  // spec: CITY-CONTROL-R001.3
  it('no_action_harms_an_entity', () => {
    // The `CityAction` union: the runtime mirror lists every type, and the
    // type checker keeps it exhaustive.
    for (const type of CITY_ACTION_TYPES) {
      expect(matches(type), `CityAction type ${type}`).toEqual([])
    }
    // The catalog forms: every role form is clean.
    for (const role of catalog.roles) {
      expect(matches(role.form), `catalog form ${role.form}`).toEqual([])
    }
    // The kit family ids: the planned `kit/families.json` is scanned when it
    // exists (test-spec T-004 names it a planned file).
    const familiesPath = resolve(process.cwd(), 'kit/families.json')
    if (existsSync(familiesPath)) {
      const families: unknown = JSON.parse(readFileSync(familiesPath, 'utf8'))
      const ids: string[] = Array.isArray(families)
        ? families.map((entry) => String((entry as { id?: unknown }).id ?? ''))
        : Object.keys(families as Record<string, unknown>)
      for (const id of ids) {
        expect(matches(id), `kit family ${id}`).toEqual([])
      }
    }
  })
})
