/**
 * A small kit built once per test process for suites that read built GLBs. Needs the pinned
 * Blender: set `KIT_BLENDER`, or run where the CI kit job (`CITY_KIT_REQUIRED=1`) downloads it.
 */
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { glbFiles, runKitBuild } from '../../scripts/kit-build.mjs'
import { kitRequired } from './kit'

export const kitAvailable = kitRequired || process.env.KIT_BLENDER !== undefined

/** Families whose simplified levels fit the R004 budgets today. */
export const FITTING = 'interior.workbench,prop.yield-sign,road.end-cap,vehicle.bicycle,vehicle.motorcycle'

let built: Promise<{ dir: string; files: string[]; report: Awaited<ReturnType<typeof runKitBuild>> }> | undefined

export function builtKit() {
  built ??= (async () => {
    const dir = mkdtempSync(join(tmpdir(), 'kit-built-'))
    const report = await runKitBuild({ out: dir, families: FITTING, blender: process.env.KIT_BLENDER })
    return { dir, files: glbFiles(dir), report }
  })()
  return built
}
