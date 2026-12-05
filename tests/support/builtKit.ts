/**
 * A small kit built once per test process for suites that read built GLBs. Needs the pinned
 * Blender: set `KIT_BLENDER`, or run where the CI kit job (`CITY_KIT_REQUIRED=1`) downloads it.
 */
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { glbFiles, runKitBuild } from '../../scripts/kit-build.mjs'
import { kitRequired } from './kit'

export const kitAvailable = kitRequired || process.env.KIT_BLENDER !== undefined

/** The whole kit: every family meets its R004 budgets and R022 error bound. */
export const FAMILIES = 'all'

/** The kit paths of imported sources (CITY-KIT-R018) and of the generated civilian pack (CITY-WORLD-R049): files of the kit, but not families. */
const SOURCED = new Set(
  (JSON.parse(readFileSync(join(__dirname, '..', '..', 'kit', 'sources.json'), 'utf8')) as { sources: { kit?: string }[] }).sources.flatMap((s) => (s.kit ? [s.kit] : [])),
)

let built: Promise<{ dir: string; files: string[]; report: Awaited<ReturnType<typeof runKitBuild>> }> | undefined

export function builtKit() {
  built ??= (async () => {
    const dir = mkdtempSync(join(tmpdir(), 'kit-built-'))
    const report = await runKitBuild({ out: dir, families: FAMILIES, blender: process.env.KIT_BLENDER })
    const generated = new Set(((report as { generated?: { file: string }[] }).generated ?? []).map((g) => g.file))
    return { dir, files: glbFiles(dir).filter((f) => !SOURCED.has(f) && !generated.has(f)), report }
  })()
  return built
}
