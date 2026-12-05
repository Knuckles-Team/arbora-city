/**
 * @file extraction.test.ts
 * @description CITY-PACKAGE-R002.1 and R002.2: the city paths moved from
 * overstory with their history, no GLB is tracked, and every import in the
 * moved code resolves inside the package.
 */
// spec: CITY-PACKAGE-R002, CITY-PACKAGE-R002.1, CITY-PACKAGE-R002.2
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'
import { walk } from '../support/build'

const git = (...args: string[]): string => execFileSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8' }).trim()
/** The merge of the `city` branch; history before it is published and is not rewritten. */
const BOUNDARY = '9695d54'
const shallow = git('rev-parse', '--is-shallow-repository') === 'true'

describe('the extraction from overstory', () => {
  // spec: CITY-PACKAGE-R002.4
  it('no_interactive_kit_driver_remains', () => {
    for (const gone of [
      'scripts/extract-from-overstory.sh',
      'kit/blendermcp_startup.py',
      'kit/run_batch.py',
      'kit/run_stage18.py',
    ]) {
      expect(git('ls-files', gone), gone).toBe('')
      expect(existsSync(join(REPO_ROOT, gone)), gone).toBe(false)
    }
    // The headless kit build of CITY-KIT-R008 replaces the drivers.
    expect(git('ls-files', 'kit/build.py')).toBe('kit/build.py')
    expect(existsSync(join(REPO_ROOT, 'kit/build.py'))).toBe(true)
  })

  // spec: CITY-PACKAGE-R002.1
  it('moved_files_exist_and_no_glb_is_tracked', () => {
    for (const path of [
      'src/engine/core/sim.ts',
      'src/engine/scene3d/roads.ts',
      'src/engine/city.css',
      'src/source/schemas.ts',
      'tests/engine/sim.test.ts',
      'tests/engine/scene3d/roads.test.ts',
      'kit/kitlib.py',
      'specs/world/requirements.md',
      'e2e/city-production-world.browser.ts',
    ]) {
      expect(existsSync(join(REPO_ROOT, path)), path).toBe(true)
    }
    for (const gone of ['src/apps', 'src/lib', 'scripts/asset-kit', 'specs/arbora-city']) {
      expect(git('ls-files', gone), gone).toBe('')
    }
    expect(git('ls-files', '*.glb')).toBe('')
  })

  // spec: CITY-PACKAGE-R002.1
  it.skipIf(shallow)('follows a moved file back to a commit made in overstory', () => {
    const log = git('log', '--follow', '--format=%H %ct', 'src/engine/core/sim.ts').split('\n')
    expect(log.length).toBeGreaterThan(2)
    const [oldest, oldestTime] = log[log.length - 1].split(' ')
    const importCommit = git('log', '--format=%H %ct', '--grep=^Import the city engine', '-1').split(' ')
    expect(importCommit).toHaveLength(2)
    expect(oldest).not.toBe(importCommit[0])
    expect(Number(oldestTime)).toBeLessThan(Number(importCommit[1]))
    expect(git('cat-file', '-t', oldest)).toBe('commit')
  })

  // spec: CITY-PACKAGE-R002.1
  it('adds_no_glb_after_the_boundary_commit', () => {
    if (shallow) return
    expect(git('log', `${BOUNDARY}..HEAD`, '--format=%h', '--diff-filter=A', '--', '*.glb')).toBe('')
  })
})

describe('imports inside the package', () => {
  /** The specifiers of import and export statements, and of `import('x')` calls. */
  const specifiers = (text: string): string[] =>
    [
      ...text.matchAll(/^\s*(?:import|export|\})[^'"\n]*?from\s*['"]([^'"]+)['"]/gm),
      ...text.matchAll(/^\s*import\s*['"]([^'"]+)['"]/gm),
      ...text.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g),
    ].map((m) => m[1])

  // spec: CITY-PACKAGE-R002.2
  it('engine_imports_resolve_inside_the_package', () => {
    const files = ['src', 'tests']
      .flatMap((root) => walk(join(REPO_ROOT, root)).map((f) => join(root, f)))
      .filter((f) => f.endsWith('.ts'))
    expect(files.length).toBeGreaterThan(100)
    for (const file of files) {
      for (const specifier of specifiers(readFileSync(join(REPO_ROOT, file), 'utf8'))) {
        expect(specifier.startsWith('@/'), `${file}: ${specifier}`).toBe(false)
        expect(/^react(-dom)?(\/|$)/.test(specifier), `${file}: ${specifier}`).toBe(false)
        expect(specifier.includes('arbora-api') || specifier.includes('webmcp'), `${file}: ${specifier}`).toBe(false)
        expect(/^@?\w.*\/components\//.test(specifier), `${file}: ${specifier}`).toBe(false)
        if (specifier.startsWith('.')) {
          const base = join(REPO_ROOT, file, '..', specifier)
          // A `.js` specifier names the compiled output of a `.ts` source file.
          const stem = base.endsWith('.js') ? base.slice(0, -3) : base
          const found =
            ['', '.ts', '.json', '.css', '/index.ts'].some((ext) => existsSync(base + ext)) ||
            existsSync(stem + '.ts')
          expect(found, `${file}: ${specifier}`).toBe(true)
        }
      }
    }
  })

  it('defines no @ alias in the test or build configuration', () => {
    for (const config of ['vitest.config.ts', 'tsconfig.json', 'vite.lib.config.ts', 'vite.embed.config.ts']) {
      expect(readFileSync(join(REPO_ROOT, config), 'utf8'), config).not.toMatch(/['"]@['"]\s*:|"@\/\*"|alias/)
    }
  })
})
