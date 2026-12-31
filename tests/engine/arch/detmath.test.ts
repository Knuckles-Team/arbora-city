/**
 * @file detmath.test.ts
 * @description CITY-ARCH-R015: the polynomials match a stored reference table
 * within 1e-12, give the same bits on two runs, and lint refuses Math trig and `**`.
 */
// spec: CITY-ARCH-R015
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Linter } from 'eslint'
import tseslint from 'typescript-eslint'
import { describe, expect, it } from 'vitest'
import { boundaries, networkFree, simDeterminism } from '../../../eslint.config'
import { datan2, dcos, dexp, dlog, dpow, dsin } from '../../../src/engine/arch/detmath'
import { REPO_ROOT } from '../../support/kit'

const N = 10000
const ORDER = ['dsin', 'dcos', 'datan2', 'dexp', 'dlog', 'dpow'] as const
type Name = (typeof ORDER)[number]

/** The generator of `kit/detmath_reference.py`: multiplication and addition only. */
const stream = (seed: number): (() => number) => {
  let s = seed
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const argsOf = (index: number, name: Name): number[][] => {
  const u = stream(12345 + index)
  const out: number[][] = []
  for (let i = 0; i < N; i++) {
    if (name === 'datan2') out.push([-100 + u() * 200, -100 + u() * 200])
    else if (name === 'dlog') {
      const t = u()
      out.push([1e-6 + t * t * t * (1e6 - 1e-6)])
    } else if (name === 'dpow') out.push([0.1 + u() * (10 - 0.1), 0 + u() * 2.5])
    else if (name === 'dexp') out.push([-30 + u() * 37])
    else out.push([-1000 + u() * 2000])
  }
  return out
}

const fns: Record<Name, (a: number[]) => number> = {
  dsin: (a) => dsin(a[0]!),
  dcos: (a) => dcos(a[0]!),
  datan2: (a) => datan2(a[0]!, a[1]!),
  dexp: (a) => dexp(a[0]!),
  dlog: (a) => dlog(a[0]!),
  dpow: (a) => dpow(a[0]!, a[1]!),
}

const linter = new Linter({ configType: 'flat' })
const config: Linter.Config[] = [
  { files: ['src/**/*.ts'], languageOptions: { parser: tseslint.parser as Linter.Parser, sourceType: 'module' } },
  networkFree,
  ...boundaries,
  ...simDeterminism,
]
const errors = (source: string, filename: string): number =>
  linter.verify(source, config, { filename }).filter((m) => m.severity === 2).length

describe('detmath', () => {
  // spec: CITY-ARCH-R015
  it('polynomials_match_reference_and_lint_refuses_math_trig', () => {
    const bytes = readFileSync(join(REPO_ROOT, 'tests/fixtures/detmath-reference.f64'))
    const table = new Float64Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 8)
    expect(table.length).toBe(ORDER.length * N)
    ORDER.forEach((name, index) => {
      const args = argsOf(index, name)
      const first = args.map(fns[name])
      const second = args.map(fns[name])
      let worst = 0
      for (let i = 0; i < N; i++) {
        expect(Object.is(first[i], second[i])).toBe(true)
        worst = Math.max(worst, Math.abs((first[i] as number) - (table[index * N + i] as number)))
      }
      expect(worst, `${name} worst absolute error`).toBeLessThanOrEqual(1e-12)
    })

    // Lint: trig and the power operator are refused in simulation files and not in the renderer.
    for (const file of ['src/engine/arch/x.ts', 'src/engine/physics/x.ts', 'src/engine/nav/x.ts', 'src/engine/runtime/step.ts']) {
      expect(errors('export const a = (x: number) => Math.sin(x)\n', file), file).toBe(1)
      expect(errors('export const b = (x: number) => x ** 2\n', file), file).toBe(1)
    }
    expect(errors('export const a = (x: number) => Math.sin(x) + x ** 2\n', 'src/engine/render/x.ts')).toBe(0)
  })
})

describe('the math refusal does not cover rendering, presentation and kit folders', () => {
  const linter = new Linter({ configType: 'flat' })
  const config: Linter.Config[] = [
    { files: ['src/**/*.ts'], languageOptions: { parser: tseslint.parser as Linter.Parser, sourceType: 'module' } },
    ...simDeterminism,
  ]
  const count = (source: string, filename: string): number =>
    linter.verify(source, config, { filename }).filter((m) => m.severity === 2).length

  it('rendering, presentation and kit layers may use Math freely', () => {
    expect(count('export const x = Math.sin(1)\n', 'src/engine/render/foo.ts')).toBe(0)
    expect(count('export const y = Math.pow(2, 3)\n', 'src/engine/scene3d/foo.ts')).toBe(0)
    expect(count('export const z = Math.atan2(1, 1)\n', 'src/engine/kit/foo.ts')).toBe(0)
  })

  it('simulation physics are covered by the math refusals', () => {
    expect(count('export const x = Math.sin(1)\n', 'src/engine/physics/foo.ts')).toBe(1)
  })
})
