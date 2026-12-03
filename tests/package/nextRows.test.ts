/**
 * @file nextRows.test.ts
 * @description CITY-PACKAGE-R008: the row picker lists ready rows in milestone
 * and dependency order, and the repository's row graph stays closed.
 */
// spec: CITY-PACKAGE-R008
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
// @ts-expect-error -- plain ES module script without type declarations
import { check, parseRows, readMilestones, readStates, readyRows } from '../../scripts/next-rows.mjs'
import { REPO_ROOT } from '../support/kit'

type Row = { id: string; owner: string; depends: string[] }

const table = (rows: string[]): string =>
  ['| ID | Requirement | Acceptance |', '|---|---|---|', ...rows].join('\n') + '\n'

const row = (id: string, depends: string[], test = 'tests/x.test.ts::x'): string =>
  `| \`${id}\` | **Row ${id}.** Shape: \`src/x.ts\`. Depends: ${depends.join(', ') || 'none'}. | \`${test}\`: holds. |`

const status = (ids: Record<string, string>): string =>
  JSON.stringify({ requirements: Object.entries(ids).map(([id, delivery_state]) => ({ id, delivery_state })) })

const fixture = mkdtempSync(join(tmpdir(), 'next-rows-'))
afterAll(() => rmSync(fixture, { recursive: true, force: true }))

const write = (dir: string, name: string, body: string): void => {
  mkdirSync(join(fixture, dir), { recursive: true })
  writeFileSync(join(fixture, dir, name), body)
}

describe('CITY-PACKAGE-R008 row picker', () => {
  it('ready_rows_follow_dependencies_and_milestones', () => {
    write('alpha', 'requirements.md', table([
      row('CITY-ALPHA-R001', []),
      row('CITY-ALPHA-R002', ['CITY-ALPHA-R001']),
      row('CITY-ALPHA-R003', ['CITY-ALPHA-R003.1', 'CITY-ALPHA-R003.2']),
      row('CITY-ALPHA-R003.1', []),
      row('CITY-ALPHA-R003.2', []),
    ]))
    write('beta', 'requirements.md', table([row('CITY-BETA-R001', [])]))
    write('alpha', 'status.json', status({ 'CITY-ALPHA-R001': 'SPECIFIED', 'CITY-ALPHA-R003.1': 'VERIFIED' }))
    write('beta', 'status.json', status({}))
    const milestones = readMilestones('## Milestone owners\n\n| Milestone | Owner directories |\n| --- | --- |\n| 0 | beta |\n| 2 | alpha |\n')

    const rows = parseRows(fixture)
    const ids = (states: Map<string, string>): string[] =>
      readyRows(rows, states, milestones).map((r: Row) => r.id)

    // R002 waits on R001; the rollup R003 is never listed; milestone 0 comes first.
    expect(ids(readStates(fixture))).toEqual(['CITY-BETA-R001', 'CITY-ALPHA-R001', 'CITY-ALPHA-R003.2'])

    write('alpha', 'status.json', status({ 'CITY-ALPHA-R001': 'VERIFIED', 'CITY-ALPHA-R003.1': 'VERIFIED' }))
    expect(ids(readStates(fixture))).toContain('CITY-ALPHA-R002')

    // A rollup is done only when both children are: R004 waits on R003.
    rows.set('CITY-ALPHA-R004', { id: 'CITY-ALPHA-R004', owner: 'alpha', title: '', depends: ['CITY-ALPHA-R003'], test: 't::t', files: [] })
    expect(ids(readStates(fixture))).not.toContain('CITY-ALPHA-R004')
    write('alpha', 'status.json', status({ 'CITY-ALPHA-R001': 'VERIFIED', 'CITY-ALPHA-R003.1': 'VERIFIED', 'CITY-ALPHA-R003.2': 'LANDED' }))
    expect(ids(readStates(fixture))).toContain('CITY-ALPHA-R004')

    // A dangling dependency and a two-row cycle are each reported.
    write('gamma', 'requirements.md', table([
      row('CITY-GAMMA-R001', ['CITY-GAMMA-R002']),
      row('CITY-GAMMA-R002', ['CITY-GAMMA-R001']),
      row('CITY-GAMMA-R003', ['CITY-GAMMA-R009']),
    ]))
    const problems: string[] = check(parseRows(fixture))
    expect(problems.filter((p) => p.startsWith('cycle:'))).toHaveLength(1)
    expect(problems).toContain('CITY-GAMMA-R003: depends on missing CITY-GAMMA-R009')

    // The repository's own specs stay closed.
    expect(check(parseRows(join(REPO_ROOT, 'specs')))).toEqual([])
  })
})
