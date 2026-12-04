/**
 * @file determinismLint.test.ts
 * @description CITY-RUNTIME-R002.1: clock and unseeded random are refused in simulation files.
 */
// spec: CITY-RUNTIME-R002.1
import { Linter } from 'eslint'
import tseslint from 'typescript-eslint'
import { describe, expect, it } from 'vitest'
import { boundaries, networkFree, simDeterminism } from '../../../eslint.config'

const linter = new Linter({ configType: 'flat' })
const config: Linter.Config[] = [
  { files: ['src/**/*.ts'], languageOptions: { parser: tseslint.parser as Linter.Parser, sourceType: 'module' } },
  networkFree,
  ...boundaries,
  ...simDeterminism,
]
const errors = (source: string, filename: string): number =>
  linter.verify(source, config, { filename }).filter((m) => m.severity === 2).length

describe('the simDeterminism block', () => {
  // spec: CITY-RUNTIME-R002.1
  it('clock_and_random_are_refused_in_steps', () => {
    for (const source of ['export const a = Math.random()\n', 'export const b = Date.now()\n', 'export const c = new Date()\n']) {
      const expected = source.includes('Date.now()') ? 2 : 1
      expect(errors(source, 'src/engine/physics/x.ts'), source).toBe(expected)
      expect(errors(source, 'src/engine/runtime/sim.worker.ts'), source).toBe(0)
    }
    for (const source of ['export const d = performance.now()\n', 'export const e = () => setTimeout(() => 0, 1)\n', 'export const f = () => setInterval(() => 0, 1)\n']) {
      expect(errors(source, 'src/engine/nav/x.ts'), source).toBe(1)
    }
  })
})
