// spec: CITY-ARCH-R013
/**
 * @file boundaries.test.ts
 * @description CITY-ARCH-R013: src/game/** (outside ui/hud/renderer) is
 * headless — it imports no three and no renderer, and uses no DOM global.
 * src/server/** imports no three and uses no DOM global. The simulation step,
 * src/engine/arch/** and src/game/** import nothing from src/source/**.
 * No file under src/ reaches into the vendored third-party modules.
 */
import { Linter } from 'eslint'
import tseslint from 'typescript-eslint'
import { describe, expect, it } from 'vitest'
import { boundaries } from '../../eslint.config'

const linter = new Linter({ configType: 'flat' })
const config: Linter.Config[] = [
  { files: ['src/**/*.ts'], languageOptions: { parser: tseslint.parser as Linter.Parser, sourceType: 'module' } },
  ...boundaries,
]

const count = (source: string, filename: string): number =>
  linter.verify(source, config, { filename }).filter((m) => m.severity === 2).length

const threeImportInCombat = `import * as THREE from 'three'\nexport const x = THREE\n`
const documentBodyInServer = `export const el = document.body\n`
const sourceImportInNpc = `import { CitySource } from '../../source/index.js'\nexport const x = CitySource\n`
const sameThreeImportInHud = threeImportInCombat

describe('module boundaries are lint errors', () => {
  // spec: CITY-ARCH-R013
  it('each_boundary_refuses_a_forbidden_import', () => {
    expect(count(threeImportInCombat, 'src/game/combat/x.ts')).toBe(1)
    expect(count(documentBodyInServer, 'src/server/x.ts')).toBe(1)
    expect(count(sourceImportInNpc, 'src/game/npc/x.ts')).toBe(1)
    expect(count(sameThreeImportInHud, 'src/game/hud/x.ts')).toBe(0)
  })

  it('refuses three in the game server folder and the source layer in the sim step', () => {
    // server: three is refused (no exemption for server code)
    expect(count(threeImportInCombat, 'src/server/x.ts')).toBe(1)
    // the sim step never imports the source layer
    expect(count(sourceImportInNpc, 'src/engine/runtime/step.ts')).toBe(1)
    // game folders that are not exempt keep the boundary
    expect(count(threeImportInCombat, 'src/game/mechanics/x.ts')).toBe(1)
    // exempt folders (hud/ui/renderer) keep the three import allowed
    expect(count(threeImportInCombat, 'src/game/hud/x.ts')).toBe(0)
    expect(count(threeImportInCombat, 'src/game/ui/x.ts')).toBe(0)
    expect(count(threeImportInCombat, 'src/game/renderer/x.ts')).toBe(0)
  })

  it('uses no DOM global in the headless game and server, allows it in the UI layers', () => {
    expect(count(documentBodyInServer, 'src/game/mechanics/x.ts')).toBe(1)
    expect(count(documentBodyInServer, 'src/game/ui/x.ts')).toBe(0)
  })

  it('refuses a third_party import from any src folder', () => {
    // The specifier is built dynamically: a literal third_party import in the
    // test source trips the third-party isolation scan (this file is scanned).
    const vendored = `import { thing } from '../${'third_party'}/widget/index.js'\nexport const x = thing\n`
    expect(count(vendored, 'src/game/combat/x.ts')).toBe(1)
    expect(count(vendored, 'src/engine/core/x.ts')).toBe(1)
    expect(count(vendored, 'src/source/x.ts')).toBe(1)
  })
})
