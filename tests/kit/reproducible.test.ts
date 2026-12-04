/**
 * @file reproducible.test.ts
 * @description CITY-KIT-R008: the kit builds headless with the pinned Blender, byte for byte.
 */
// spec: CITY-KIT-R008
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { blenderBinary, exportFamilies, glbFiles, runKitBuild } from '../../scripts/kit-build.mjs'
import { canonicalize } from '../../kit/canonical.mjs'
import { kitRequired } from '../support/kit'

const blender = process.env.KIT_BLENDER
const canRun = kitRequired || process.env.KIT_BLENDER !== undefined
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex')

/** Families whose simplified levels fit the R004 budgets today. */
const FITTING = 'interior.workbench,prop.yield-sign,road.end-cap,vehicle.bicycle,vehicle.motorcycle'

describe.skipIf(!canRun)('CITY-KIT-R008 headless build', () => {
  it('two_builds_are_byte_identical', async () => {
    const bin = await blenderBinary(blender)
    const digests: Record<string, string>[] = []
    for (let run = 0; run < 2; run++) {
      const out = mkdtempSync(join(tmpdir(), 'kit-repro-'))
      exportFamilies(bin, out, 'all')
      const d: Record<string, string> = {}
      for (const f of glbFiles(out)) d[f] = sha(await canonicalize(readFileSync(join(out, f))))
      digests.push(d)
    }
    expect(Object.keys(digests[0]).length).toBeGreaterThan(200)
    expect(digests[1]).toEqual(digests[0])
  }, 300_000)

  it('report_state_is_passed_and_failed_builds_are_recorded', async () => {
    const out = mkdtempSync(join(tmpdir(), 'kit-report-'))
    const a = await runKitBuild({ out, families: FITTING, blender })
    expect(a.state).toBe('Passed')
    expect(JSON.parse(readFileSync(join(out, 'build-report.json'), 'utf8')).state).toBe('Passed')
    const bad = mkdtempSync(join(tmpdir(), 'kit-report-'))
    await expect(runKitBuild({ out: bad, families: 'no.such.family', blender })).rejects.toThrow(/KIT_EXPORT_FAILED/)
    expect(JSON.parse(readFileSync(join(bad, 'build-report.json'), 'utf8')).state).toBe('Failed')
  }, 300_000)
})
