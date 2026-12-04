// spec: CITY-ARCH-R015
/**
 * @file detmath.test.ts
 * @description CITY-ARCH-R015 — simulation math gives the same bits on every
 * engine.
 *
 * 10000 seeded arguments (drawn from streamFor(20261115, 'detmath-ref'), the
 * same stream the stored reference table was generated with) agree with the
 * stored reference values within 1e-12 and give identical bits on two runs;
 * `Math.sin(x)` and `x ** 2` under src/game/ each report one lint error while
 * the same texts under src/engine/render/ report none, and the detmath kernels
 * themselves are legal everywhere they are imported.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Linter } from 'eslint'
import tseslint from 'typescript-eslint'
import { describe, expect, it } from 'vitest'
import { dsin, dcos, datan2, dexp, dlog, dpow } from '../../../src/engine/arch/detmath'
import { streamFor } from '../../../src/engine/arch/streams'
import { simDeterminism } from '../../../eslint.config'

const RECIPE_SEED = 20261115
const IDENTIFIER = 'detmath-ref'

const fixture: {
  version: number
  note: string
  recipeSeed: number
  identifier: string
  functions: Record<string, number[]>
} = JSON.parse(readFileSync(join(process.cwd(), 'tests', 'fixtures', 'detmath', 'reference.json'), 'utf8'))

/** The seeded argument sequence, mirroring the generator of the fixture. */
function seededArgs(count: number) {
  const stream = streamFor(RECIPE_SEED, IDENTIFIER)
  const sinX: number[] = []
  const atan2Y: number[] = []
  const atan2X: number[] = []
  const expZ: number[] = []
  const logM: number[] = []
  const powX: number[] = []
  const powY: number[] = []
  for (let i = 0; i < count; i++) {
    sinX.push(-2 * Math.PI + 4 * Math.PI * stream())
    atan2Y.push(-10 + 20 * stream())
    atan2X.push(-10 + 20 * stream())
    expZ.push(-2 + 4 * stream())
    logM.push(0.1 + 9.9 * stream())
    powX.push(0.5 + 1.5 * stream())
    powY.push(-1 + 2 * stream())
  }
  return { sinX, atan2Y, atan2X, expZ, logM, powX, powY }
}

const args = seededArgs(10000)
const reference = fixture.functions

describe('detmath polynomials match the seeded reference table', () => {
  it('dsin and dcos agree with the stored values within 1e-12', () => {
    for (let i = 0; i < 10000; i++) {
      const x = args.sinX[i]
      expect(Math.abs(dsin(x) - reference.dsin[i])).toBeLessThanOrEqual(1e-12)
      expect(Math.abs(dcos(x) - reference.dcos[i])).toBeLessThanOrEqual(1e-12)
    }
  })

  it('datan2 agrees with the stored values within 1e-12', () => {
    for (let i = 0; i < 10000; i++) {
      expect(Math.abs(datan2(args.atan2Y[i], args.atan2X[i]) - reference.datan2[i])).toBeLessThanOrEqual(1e-12)
    }
  })

  it('dexp agrees with the stored values within 1e-12', () => {
    for (let i = 0; i < 10000; i++) {
      expect(Math.abs(dexp(args.expZ[i]) - reference.dexp[i])).toBeLessThanOrEqual(1e-12)
    }
  })

  it('dlog agrees with the stored values within 1e-12', () => {
    for (let i = 0; i < 10000; i++) {
      expect(Math.abs(dlog(args.logM[i]) - reference.dlog[i])).toBeLessThanOrEqual(1e-12)
    }
  })

  it('dpow agrees with the stored values within 1e-12', () => {
    for (let i = 0; i < 10000; i++) {
      expect(Math.abs(dpow(args.powX[i], args.powY[i]) - reference.dpow[i])).toBeLessThanOrEqual(1e-12)
    }
  })

  it('gives identical bits on two runs', () => {
    // Pure functions with no I/O: the same seeded sequence must produce
    // identical bit patterns on two independent evaluations.
    const run = () => ({
      sin: args.sinX.map(dsin),
      cos: args.sinX.map(dcos),
      atan2: args.atan2Y.map((y, i) => datan2(y, args.atan2X[i])),
      exp: args.expZ.map(dexp),
      log: args.logM.map(dlog),
      pow: args.powX.map((x, i) => dpow(x, args.powY[i])),
    })
    const a = run()
    const b = run()
    expect(a.sin).toEqual(b.sin)
    expect(a.cos).toEqual(b.cos)
    expect(a.atan2).toEqual(b.atan2)
    expect(a.exp).toEqual(b.exp)
    expect(a.log).toEqual(b.log)
    expect(a.pow).toEqual(b.pow)
  })

  it('reference table is self-consistent (recipe seed and identifier)', () => {
    expect(fixture.version).toBe(1)
    expect(fixture.recipeSeed).toBe(RECIPE_SEED)
    expect(fixture.identifier).toBe(IDENTIFIER)
    for (const values of Object.values(reference)) {
      expect(values.length).toBe(10000)
    }
  })
})

describe('the simDeterminism block refuses Math trigonometry and the ** operator', () => {
  const linter = new Linter({ configType: 'flat' })
  const config: Linter.Config[] = [
    { files: ['src/**/*.ts'], languageOptions: { parser: tseslint.parser as Linter.Parser, sourceType: 'module' } },
    ...simDeterminism,
  ]
  const count = (source: string, filename: string): number =>
    linter.verify(source, config, { filename }).filter((m) => m.severity === 2).length

  it('Math.sin(x) under src/game/ reports exactly one lint error', () => {
    expect(count('export const x = Math.sin(1)\n', 'src/game/foo.ts')).toBe(1)
  })

  it('x ** 2 under src/game/ reports exactly one lint error', () => {
    expect(count('export const x = 2 ** 4\n', 'src/game/foo.ts')).toBe(1)
  })

  it('the same texts under src/engine/render/ report none', () => {
    expect(count('export const x = Math.sin(1)\n', 'src/engine/render/foo.ts')).toBe(0)
    expect(count('export const x = 2 ** 4\n', 'src/engine/render/foo.ts')).toBe(0)
  })

  it('detmath kernels are legal under src/game/ — one call fires exactly one rule', () => {
    // The kernels import detmath from src/engine/arch/: the call itself must
    // not be refused in game code. (A known legal restriction test also
    // covers the docs: Math.sin gets exactly one error, dsin gets none.)
    expect(count('export const x = dsin(1)\n', 'src/game/foo.ts')).toBe(0)
    expect(count('export const y = dpow(1, 1)\n', 'src/game/foo.ts')).toBe(0)
  })

  it('rendering, audio and the DOM layers may use Math freely', () => {
    // src/game/rendering/ may hold a full Math.sin table call.
    expect(count('export const x = Math.sin(1)\n', 'src/game/rendering/foo.ts')).toBe(0)
    expect(count('export const y = Math.pow(2, 3)\n', 'src/game/audio/foo.ts')).toBe(0)
    expect(count('export const z = Math.atan2(1, 1)\n', 'src/game/ui/foo.ts')).toBe(0)
  })
})
