/**
 * @file specs.test.ts
 * @description CITY-PACKAGE-R002.3: superseded overstory rows alias to an
 * owner, and the world spec states the current state only.
 */
// spec: CITY-PACKAGE-R002.3
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const read = (path: string): string => readFileSync(join(REPO_ROOT, path), 'utf8')
const rowIds = (): Set<string> =>
  new Set(
    readdirSync(join(REPO_ROOT, 'specs'))
      .filter((dir) => existsSync(join(REPO_ROOT, 'specs', dir, 'requirements.md')))
      .flatMap((dir) => [...read(`specs/${dir}/requirements.md`).matchAll(/^\| `([A-Z][A-Z0-9-]*-R\d{3}(?:\.\d+)*)`/gm)].map((m) => m[1])),
  )

const hookAvailable = spawnSync('pipelines-hook', ['--help']).error === undefined

describe('the world spec move', () => {
  // spec: CITY-PACKAGE-R002.3
  it('superseded_overstory_rows_alias_to_their_owner', () => {
    const aliases = Object.fromEntries(
      [...read('.config/spec-aliases.toml').matchAll(/^"([^"]+)" = "([^"]+)"$/gm)].map((m) => [m[1], m[2]]),
    )
    expect(aliases['OVERSTORY-CITY-']).toBe('CITY-WORLD-')
    const plan = read('specs/package/plan.md')
    const table = [...plan.matchAll(/^\| (`OVERSTORY-CITY-R\d{3}`(?:, `R\d{3}`)*) \| `([^`]+)` \|/gm)]
    const superseded = table
      .filter((m) => !m[2].startsWith('host'))
      .flatMap((m) => [...m[1].matchAll(/R(\d{3})/g)].map((r) => [`OVERSTORY-CITY-R${r[1]}`, m[2]]))
    expect(superseded.length).toBeGreaterThan(20)
    const ids = rowIds()
    for (const [id, owner] of superseded) {
      expect(aliases[id], id).toBe(owner)
      expect(ids.has(owner), `${id} -> ${owner}`).toBe(true)
    }
  })

  // spec: CITY-PACKAGE-R002.3
  it.skipIf(!hookAvailable)('passes the spec standard gate', () => {
    // The row asks for exit 0. The hook caches pass verdicts in the Git common
    // dir: a cold run prints `clean`, a warm run replays `REUSED`, which only
    // ever replays trusted green results. Both verdicts are a pass.
    expect(execFileSync('pipelines-hook', ['spec-standard', '--root', REPO_ROOT], { encoding: 'utf8' })).toMatch(/clean|REUSED/)
  })

  // spec: CITY-PACKAGE-R002.3
  it('keeps no dated amendment note or follow-on label in the world spec', () => {
    const text = readdirSync(join(REPO_ROOT, 'specs/world'))
      .filter((f) => f === 'requirements.md' || f === 'spec.md')
      .map((f) => read(`specs/world/${f}`))
      .join('\n')
    expect(text).not.toMatch(/\((?:amended|Amended)[^)]*\)/)
    expect(text).not.toMatch(/\*\*Follow-on:/)
  })
})
