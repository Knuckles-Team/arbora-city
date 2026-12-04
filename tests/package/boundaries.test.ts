/**
 * @file boundaries.test.ts
 * @description CITY-ARCH-R013: module boundaries are lint errors.
 */
// spec: CITY-ARCH-R013
import { Linter } from 'eslint'
import tseslint from 'typescript-eslint'
import { describe, expect, it } from 'vitest'
import { boundaries, networkFree, simDeterminism } from '../../eslint.config'

const linter = new Linter({ configType: 'flat' })
const config: Linter.Config[] = [
  { files: ['src/**/*.ts'], languageOptions: { parser: tseslint.parser as Linter.Parser, sourceType: 'module' } },
  networkFree,
  ...boundaries,
  ...simDeterminism,
]
const errors = (source: string, filename: string): number =>
  linter.verify(source, config, { filename }).filter((m) => m.severity === 2).length

const three = "import * as THREE from 'three'\nexport const t = THREE\n"

describe('the boundaries block', () => {
  // spec: CITY-ARCH-R013
  it('each_boundary_refuses_a_forbidden_import', () => {
    expect(errors(three, 'src/game/combat/x.ts')).toBe(1)
    expect(errors(three, 'src/game/hud/x.ts')).toBe(0)
    expect(errors(three, 'src/game/ui/x.ts')).toBe(0)
    expect(errors(three, 'src/game/renderer/x.ts')).toBe(0)
    expect(errors(three, 'src/server/x.ts')).toBe(1)
    expect(errors('export const b = document.body\n', 'src/server/x.ts')).toBe(1)
    expect(errors('export const w = window\nexport const h = HTMLElement.prototype\n', 'src/game/combat/x.ts')).toBe(2)
    expect(errors("import { x } from '../../engine/render/backend'\nexport { x }\n", 'src/game/combat/x.ts')).toBe(1)
    expect(errors("import { x } from '../../source/index'\nexport { x }\n", 'src/game/npc/x.ts')).toBe(1)
    expect(errors("import { x } from '../source/index'\nexport { x }\n", 'src/engine/runtime/step.ts')).toBe(1)
    expect(errors("import { x } from '../source/index'\nexport { x }\n", 'src/engine/arch/x.ts')).toBe(1)
    // The vendored directory name is joined at run time so this fixture is not itself an import of it.
    const vendored = ['third', 'party'].join('_')
    const source = `import { x } from '../../${vendored}/nerthus/x'\nexport { x }\n`
    expect(errors(source, 'src/engine/core/x.ts')).toBe(1)
    expect(errors(source, 'src/game/npc/x.ts')).toBe(1)
    // The other direction is allowed.
    expect(errors("import { x } from '../source/index'\nexport { x }\n", 'src/engine/core/x.ts')).toBe(0)
    expect(errors(three, 'src/engine/render/x.ts')).toBe(0)
  })
})
