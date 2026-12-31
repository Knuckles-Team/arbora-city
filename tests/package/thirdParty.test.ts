/**
 * @file thirdParty.test.ts
 * @description CITY-PACKAGE-R005: upstream references are documented, never
 * vendored — the `third_party/` tree is retired and no code imports it.
 */
// spec: CITY-PACKAGE-R005
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const SOURCE_FILE = /\.(ts|tsx|js|mjs|cjs|rs|toml)$/
const SCANNED_ROOTS = ['src', 'tests', 'e2e', 'planet-engine']
const IMPORTS_THIRD_PARTY = /(from|import|require\(|use|path\s*=)\s*['"(]?[^'"\n]*third_party\//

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

describe('the retired vendored upstream references', () => {
  // spec: CITY-PACKAGE-R005
  it('the_vendored_tree_is_retired_and_no_code_imports_it', () => {
    expect(existsSync(join(REPO_ROOT, 'third_party'))).toBe(false)

    const offenders = SCANNED_ROOTS.flatMap((root) => sourceFilesUnder(join(REPO_ROOT, root)))
      .filter((file) => !file.endsWith('thirdParty.test.ts'))
      .filter((file) => IMPORTS_THIRD_PARTY.test(readFileSync(file, 'utf8')))
    expect(offenders).toEqual([])

    // The archive record keeps the decision and the retired trees in it.
    const inventory = readFileSync(join(REPO_ROOT, 'docs/system-inventory.md'), 'utf8')
    expect(inventory).toContain('third_party')
    expect(inventory).toContain('src/game')
  })
})