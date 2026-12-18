/**
 * @file develop.test.ts
 * @description CITY-PACKAGE-R014.5: the development guide and the lane brief template stay true.
 * Every script the guide names exists, every path it names exists, and the brief keeps its sections.
 */
// spec: CITY-PACKAGE-R014.5
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = join(__dirname, '..', '..')
const read = (file: string): string => readFileSync(join(ROOT, file), 'utf8')
const scripts = (JSON.parse(read('package.json')) as { scripts: Record<string, string> }).scripts

describe('the development guide', () => {
  // spec: CITY-PACKAGE-R014.5
  it('guide_commands_exist_and_brief_has_every_section', () => {
    const guide = read('docs/develop.md')
    const named = [...guide.matchAll(/pnpm run ([a-z][a-z0-9:-]*)/g)].map((m) => m[1])
    expect(named.length).toBeGreaterThan(8)
    expect(named.filter((n) => !(n in scripts))).toEqual([])
    const pnpmShort = [...guide.matchAll(/`pnpm (test|dev)\b/g)].map((m) => m[1])
    expect(pnpmShort.filter((n) => !(n in scripts))).toEqual([])

    const paths = [...guide.matchAll(/`((?:scripts|e2e|docs|specs|src|tests|scenarios)\/[A-Za-z0-9_./-]+\.(?:mjs|ts|json|md|sh))`/g)].map((m) => m[1])
    expect(paths.length).toBeGreaterThan(8)
    expect(paths.filter((p) => !p.includes('...') && !p.includes('<') && !existsSync(join(ROOT, p)))).toEqual([])

    const brief = read('docs/lane-brief-template.md')
    for (const heading of ['## Setup', '## What to do', '## Row text', '## Acceptance', '## Visual check', '## Definition of done']) {
      expect(brief, heading).toContain(heading)
    }
    const agents = read('AGENTS.md')
    expect(agents).toContain('docs/develop.md')
    expect(agents).toContain('docs/lane-brief-template.md')
  })
})
