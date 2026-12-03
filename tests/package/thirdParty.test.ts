/**
 * @file thirdParty.test.ts
 * @description CITY-PACKAGE-R005: upstream references are vendored whole under
 * `third_party/`, each pinned and licensed, and game code never imports them.
 */
// spec: CITY-PACKAGE-R005
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const THIRD_PARTY = join(REPO_ROOT, 'third_party')
const LICENSE_FILE = /^(licen[cs]e|copying|notice)(\.[a-z]+)?$/i
const SOURCE_FILE = /\.(ts|tsx|js|mjs|cjs|rs|toml)$/
const SCANNED_ROOTS = ['src', 'tests', 'e2e', 'planet-engine']
const IMPORTS_THIRD_PARTY = /(from|import|require\(|use|path\s*=)\s*['"(]?[^'"\n]*third_party\//

const vendored = (): string[] =>
  readdirSync(THIRD_PARTY).filter((name) => statSync(join(THIRD_PARTY, name)).isDirectory())

const sourceFilesUnder = (dir: string): string[] => {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'target' || entry.name === 'dist') continue
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...sourceFilesUnder(path))
    else if (SOURCE_FILE.test(entry.name)) out.push(path)
  }
  return out
}

describe('vendored upstream references', () => {
  // spec: CITY-PACKAGE-R005
  it('every_vendored_upstream_is_pinned_licensed_and_isolated', () => {
    const names = vendored()
    expect(names.length).toBeGreaterThan(0)
    const index = readFileSync(join(THIRD_PARTY, 'README.md'), 'utf8')

    for (const name of names) {
      const dir = join(THIRD_PARTY, name)
      const licenses = readdirSync(dir).filter((file) => LICENSE_FILE.test(file))
      expect(licenses, `${name} keeps its upstream license`).not.toHaveLength(0)
      const upstream = readFileSync(join(dir, 'UPSTREAM.md'), 'utf8')
      expect(upstream, `${name} pins a full revision`).toMatch(/revision `[0-9a-f]{40}`/)
      expect(upstream, `${name} names its license`).toMatch(/\*\*License:\*\* \S/)
      expect(index, `the index lists ${name}`).toContain(`](${name}/UPSTREAM.md)`)
    }

    const offenders = SCANNED_ROOTS.flatMap((root) => sourceFilesUnder(join(REPO_ROOT, root)))
      .filter((file) => !file.endsWith('thirdParty.test.ts'))
      .filter((file) => IMPORTS_THIRD_PARTY.test(readFileSync(file, 'utf8')))
      .map((file) => relative(REPO_ROOT, file))
    expect(offenders).toEqual([])
  })
})
