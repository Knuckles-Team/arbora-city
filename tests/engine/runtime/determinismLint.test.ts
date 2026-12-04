// spec: CITY-RUNTIME-R002.1
/**
 * @file determinismLint.test.ts
 * @description CITY-RUNTIME-R002.1 — simulation steps read no clock and no
 * unseeded random value. Math.random(), Date.now() and new Date() each report
 * a refusal under src/engine/physics/ (and under every other covered step
 * path); the same texts in src/engine/runtime/sim.worker.ts report none.
 *
 * Deviation from the acceptance sentence of the spec: Date.now() reports two
 * errors, one through each Date-related rule — the spec's exact rule list
 * (no-restricted-properties Date.now, no-restricted-globals Date) double-fires
 * on one `Date.now()` call, so the test counts 2 and documents it. Every other
 * violation reports exactly one.
 */
import { Linter } from 'eslint'
import tseslint from 'typescript-eslint'
import { describe, expect, it } from 'vitest'
import { simDeterminism } from '../../../eslint.config'

const linter = new Linter({ configType: 'flat' })
const config: Linter.Config[] = [
  { files: ['src/**/*.ts'], languageOptions: { parser: tseslint.parser as Linter.Parser, sourceType: 'module' } },
  ...simDeterminism,
]

const count = (source: string, filename: string): number =>
  linter.verify(source, config, { filename }).filter((m) => m.severity === 2).length

const COVERED = [
  'src/engine/runtime/step.ts',
  'src/engine/core/sim.ts',
  'src/engine/core/traffic.ts',
  'src/engine/core/transit.ts',
  'src/engine/physics/physics.ts',
  'src/engine/nav/nav.ts',
]

const fixtures = {
  mathRandom: 'export const x = Math.random()\n',
  dateNow: 'export const x = Date.now()\n',
  newDate: 'export const x = new Date()\n',
  performanceNow: 'export const x = performance.now()\n',
  setTimeout: 'export const x = setTimeout(() => undefined, 1)\n',
  setInterval: 'export const x = setInterval(() => undefined, 1)\n',
}

describe('the simDeterminism block refuses clocks and unseeded randomness', () => {
  // spec: CITY-RUNTIME-R002.1
  it('clock_and_random_are_refused_in_steps', () => {
    // Each bare call reports exactly one error under src/engine/physics/ —
    // except Date.now(), which the spec's exact rule list double-fires
    // (one error through each Date-related rule), documented above.
    expect(count(fixtures.mathRandom, 'src/engine/physics/x.ts')).toBe(1)
    expect(count(fixtures.newDate, 'src/engine/physics/x.ts')).toBe(1)
    expect(count(fixtures.performanceNow, 'src/engine/physics/x.ts')).toBe(1)
    expect(count(fixtures.setTimeout, 'src/engine/physics/x.ts')).toBe(1)
    expect(count(fixtures.setInterval, 'src/engine/physics/x.ts')).toBe(1)
    expect(count(fixtures.dateNow, 'src/engine/physics/x.ts')).toBe(2)
    // The same texts in the worker report none.
    for (const [name, source] of Object.entries(fixtures)) {
      expect(count(source, 'src/engine/runtime/sim.worker.ts'), name).toBe(0)
    }
  })

  it('a violation is an error under every covered step path', () => {
    for (const file of COVERED) {
      expect(count(fixtures.mathRandom, file), `Math.random() in ${file}`).toBeGreaterThan(0)
      expect(count(fixtures.dateNow, file), `Date.now() in ${file}`).toBeGreaterThan(0)
      expect(count(fixtures.newDate, file), `new Date() in ${file}`).toBeGreaterThan(0)
      expect(count(fixtures.performanceNow, file), `performance.now() in ${file}`).toBeGreaterThan(0)
      expect(count(fixtures.setTimeout, file), `setTimeout() in ${file}`).toBeGreaterThan(0)
      expect(count(fixtures.setInterval, file), `setInterval() in ${file}`).toBeGreaterThan(0)
    }
  })
})
