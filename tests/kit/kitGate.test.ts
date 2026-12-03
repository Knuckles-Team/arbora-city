// spec: CITY-KIT-R020
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const empty = mkdtempSync(join(tmpdir(), 'kit-gate-'))
const support = join(REPO_ROOT, 'tests', 'support', 'kit.ts')

/** Load the support module in a fresh process with the given environment. */
function load(env: Record<string, string>): { status: number | null; out: string } {
  const code = `const n = await import(${JSON.stringify(support)}); const m = n.kitRequired === undefined ? n.default : n; console.log(JSON.stringify({ built: m.kitBuilt, required: m.kitRequired }))`
  const r = spawnSync('node', ['--import', 'jiti/register', '--input-type=module', '-e', code], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    env: { ...process.env, CITY_KIT_REQUIRED: '', ...env },
  })
  return { status: r.status, out: `${r.stdout}${r.stderr}` }
}

/** The data cases that read only tracked files: they must not be gated on a built kit. */
const DATA_CASES: [string, string][] = [
  ['tests/engine/assets.test.ts', "describe('lockfile schema (R013)'"],
  ['tests/engine/catalog.test.ts', "describe('the runtime catalog (R063)"],
  ['tests/engine/scene3d/assets.test.ts', "it('style_guide_conformance"],
  ['tests/engine/scene3d/generators.test.ts', "it('seeded_generators_within_budget"],
]

describe('kit suites and the required kit (CITY-KIT-R020)', () => {
  afterAll(() => rmSync(empty, { recursive: true, force: true }))

  it('a_required_missing_kit_fails_and_data_cases_run_without_a_kit', () => {
    const required = load({ CITY_KIT_REQUIRED: '1', CITY_KIT_PUBLIC_DIR: empty })
    expect(required.status).not.toBe(0)
    expect(required.out).toContain('KIT_MISSING')
    expect(required.out).toContain(join(empty, 'city-assets', 'assets.lock.json'))

    const optional = load({ CITY_KIT_PUBLIC_DIR: empty })
    expect(optional.status).toBe(0)
    expect(JSON.parse(optional.out.trim())).toEqual({ built: false, required: false })

    for (const [file, opener] of DATA_CASES) {
      const text = readFileSync(join(REPO_ROOT, file), 'utf8')
      expect(text, `${file} holds the data case`).toContain(opener)
    }
  })
})
