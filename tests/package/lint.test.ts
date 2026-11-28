/**
 * @file lint.test.ts
 * @description CITY-PACKAGE-R001.3: the engine and the source hold no network
 * code, and the rule leaves `src/bin/` and `src/embed/` alone.
 */
// spec: CITY-PACKAGE-R001.3
import { Linter } from 'eslint'
import tseslint from 'typescript-eslint'
import { describe, expect, it } from 'vitest'
import { networkFree } from '../../eslint.config'

const linter = new Linter({ configType: 'flat' })
const config: Linter.Config[] = [
  { files: ['src/**/*.ts'], languageOptions: { parser: tseslint.parser as Linter.Parser, sourceType: 'module' } },
  networkFree,
]

const fixtures = {
  fetch: "export const load = () => fetch('/x')\n",
  websocket: "export const open = () => new WebSocket('wss://x')\n",
  react: "import React from 'react'\nexport const x = React\n",
  clean: 'export const add = (a: number, b: number): number => a + b\n',
}

const count = (source: string, filename: string): number =>
  linter.verify(source, config, { filename }).filter((m) => m.severity === 2).length

describe('the network-free rule block', () => {
  // spec: CITY-PACKAGE-R001.3
  it('network_globals_are_refused_in_engine_and_source', () => {
    for (const dir of ['src/engine/core/x.ts', 'src/source/x.ts']) {
      expect(count(fixtures.fetch, dir)).toBe(1)
      expect(count(fixtures.websocket, dir)).toBe(1)
      expect(count(fixtures.react, dir)).toBe(1)
      expect(count(fixtures.clean, dir)).toBe(0)
    }
    expect(count(fixtures.fetch, 'src/bin/x.ts')).toBe(0)
    expect(count(fixtures.websocket, 'src/embed/x.ts')).toBe(0)
    expect(count(fixtures.react, 'src/bin/x.ts')).toBe(0)
  })

  it('also refuses the other globals, the beacon call and node built-ins', () => {
    const more = [
      "export const a = new EventSource('/s')\n",
      "export const b = new XMLHttpRequest()\n",
      "export const c = new Request('/r')\n",
      "export const d = () => navigator.sendBeacon('/b')\n",
      "import { readFileSync } from 'node:fs'\nexport const e = readFileSync\n",
      "import axios from 'axios'\nexport const f = axios\n",
    ]
    for (const source of more) expect(count(source, 'src/engine/x.ts'), source).toBe(1)
  })
})
