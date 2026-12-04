/**
 * @file upstreamSeams.test.ts
 * @description CITY-ARCH-R020.3: an upstream import or declaration outside its
 * adapter folder is one finding, `UPSTREAM_SEAM`.
 */
// spec: CITY-ARCH-R020.3
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Linter } from 'eslint'
import tseslint from 'typescript-eslint'
import { describe, expect, it } from 'vitest'
import { boundaries, networkFree, simDeterminism } from '../../eslint.config'
import { ensureBuilt, walk } from '../support/build'

const linter = new Linter({ configType: 'flat' })
const config: Linter.Config[] = [
  { files: ['src/**/*.ts'], languageOptions: { parser: tseslint.parser as Linter.Parser, sourceType: 'module' } },
  networkFree,
  ...boundaries,
  ...simDeterminism,
]

const messages = (source: string, filename: string): string[] =>
  linter
    .verify(source, config, { filename })
    .filter((m) => m.severity === 2)
    .map((m) => m.message)

const jolt = "import Jolt from 'jolt-physics'\nexport const j = Jolt\n"
const recast = "import { init } from 'recast-navigation'\nexport const r = init\n"

const seam = (list: string[]): number => list.filter((m) => m.includes('UPSTREAM_SEAM:')).length

describe('the upstream seams', () => {
  // spec: CITY-ARCH-R020.3
  it('imports_and_declarations_stay_in_adapters', () => {
    // Outside the adapters, in four folders.
    for (const dir of ['src/game/combat/x.ts', 'src/engine/core/x.ts', 'src/server/x.ts', 'src/source/x.ts']) {
      expect(seam(messages(jolt, dir)), dir).toBe(1)
      expect(seam(messages(recast, dir)), dir).toBe(1)
    }
    expect(seam(messages("import J from 'jolt-physics/wasm'\nexport const j = J\n", 'src/game/combat/x.ts'))).toBe(1)
    expect(seam(messages("import W from '@recast-navigation/wasm/wasm'\nexport const w = W\n", 'src/game/combat/x.ts'))).toBe(1)

    // Inside its own adapter an import is allowed; inside the other one it is refused.
    expect(messages(jolt, 'src/engine/physics/jolt/world.ts')).toEqual([])
    expect(messages(recast, 'src/engine/nav/recast/crowd.ts')).toEqual([])
    expect(messages(recast, 'src/engine/arch/wasm.ts')).toEqual([])
    expect(seam(messages(recast, 'src/engine/physics/jolt/world.ts'))).toBe(1)
    expect(seam(messages(jolt, 'src/engine/nav/recast/crowd.ts'))).toBe(1)
    expect(seam(messages(jolt, 'src/engine/arch/wasm.ts'))).toBe(1)

    // The adapters keep the network-free rules that the seam block repeats.
    expect(messages("import { readFileSync } from 'node:fs'\nexport const e = readFileSync\n", 'src/engine/physics/jolt/world.ts')).toHaveLength(1)
    expect(messages("import { readFileSync } from 'node:fs'\nexport const e = readFileSync\n", 'src/engine/core/x.ts')).toHaveLength(1)

    // No emitted declaration outside the adapters names an upstream package.
    const dist = ensureBuilt()
    const declarations = walk(join(dist, 'engine'))
      .filter((f) => f.endsWith('.d.ts'))
      .filter((f) => !f.startsWith('physics/jolt/') && !f.startsWith('nav/recast/'))
    expect(declarations).toEqual(expect.arrayContaining(['physics/types.d.ts', 'nav/types.d.ts', 'arch/upstream.d.ts']))
    for (const file of declarations) {
      const text = readFileSync(join(dist, 'engine', file), 'utf8')
      expect(text, file).not.toMatch(/jolt-physics|recast-navigation|@recast-navigation|\bJolt\./)
    }
  })
})
