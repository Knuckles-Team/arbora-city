/**
 * @file mainGraph.test.ts
 * @description CITY-RUNTIME-R001.1, CITY-RUNTIME-R001.6: no code the main thread loads steps the simulation. The
 * only callers of `tickSim` and `step` are the simulation worker's own modules; the mount entries never reach them,
 * and the simulation worker's graph holds no `three` and no DOM.
 */
// spec: CITY-RUNTIME-R001.1, CITY-RUNTIME-R001.6
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const SRC = join(ROOT, 'src')

/** The files a module loads at run time: every import and re-export that is not type-only, and every dynamic import. */
function imports(file: string): string[] {
  const text = readFileSync(file, 'utf8')
  const out: string[] = []
  const statement = /(?:^|\n)\s*(import|export)\s+(type\s+)?([^'";]*?)\s*from\s*['"]([^'"]+)['"]|(?:^|\n)\s*import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g
  for (const m of text.matchAll(statement)) {
    const spec = m[4] ?? m[5] ?? m[6]
    if (!spec?.startsWith('.')) continue
    if (m[2]) continue
    const clause = m[3]
    // `import { type A, type B } from` loads nothing.
    if (clause && /^\{[^}]*\}$/.test(clause.trim()) && clause.replace(/[{}]/g, '').split(',').every((part) => part.trim() === '' || /^type\s/.test(part.trim()))) continue
    const base = resolve(dirname(file), spec)
    for (const candidate of [`${base}.ts`, join(base, 'index.ts'), base]) {
      if (existsSync(candidate) && statSync(candidate).isFile()) {
        out.push(candidate)
        break
      }
    }
  }
  return out
}

function graph(entry: string): Set<string> {
  const seen = new Set<string>()
  const queue = [entry]
  while (queue.length > 0) {
    const file = queue.pop() as string
    if (seen.has(file)) continue
    seen.add(file)
    queue.push(...imports(file))
  }
  return seen
}

const rel = (files: Iterable<string>): string[] => [...files].map((f) => relative(ROOT, f)).sort()

describe('the main module graph', () => {
  // spec: CITY-RUNTIME-R001.1
  it('no_main_thread_module_steps_the_simulation', () => {
    const entries = [join(SRC, 'engine', 'index.ts'), join(SRC, 'embed', 'main.ts'), join(SRC, 'engine', 'core', 'runtime.ts')]
    const main = new Set<string>()
    for (const entry of entries) for (const file of graph(entry)) main.add(file)
    // The worker's modules are never loaded by the main thread.
    const workerOnly = ['engine/runtime/sim.worker.ts', 'engine/runtime/cityRun.ts', 'engine/runtime/step.ts', 'engine/core/replay.ts', 'source/demo/scenarioPlayer.ts', 'engine/runtime/render.worker.ts']
    for (const file of workerOnly) expect(rel(main), `${file} is in the main graph`).not.toContain(relative(ROOT, join(SRC, file)))
    // The only modules that call `tickSim` or `step` are the worker's own.
    const callers = rel(main).filter((file) => /\b(tickSim|stepCity)\(/.test(readFileSync(join(ROOT, file), 'utf8')) && file !== 'src/engine/core/sim.ts')
    expect(callers).toEqual([])
    // The runtime reaches the worker through `startSim` only.
    expect(rel(main)).toContain('src/engine/runtime/simClient.ts')
  })

  // spec: CITY-RUNTIME-R001.1
  it('only_the_worker_run_and_the_replay_helper_call_tick_sim', () => {
    const found: string[] = []
    const walk = (dir: string): void => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name)
        if (statSync(path).isDirectory()) walk(path)
        else if (/\.tsx?$/.test(name) && /\btickSim\(/.test(readFileSync(path, 'utf8'))) found.push(relative(ROOT, path))
      }
    }
    walk(SRC)
    // `sim.ts` defines it; `cityRun.ts` is the one caller; `core/replay.ts` is the offline replay helper in the worker graph.
    expect(found.sort()).toEqual(['src/engine/core/replay.ts', 'src/engine/core/sim.ts', 'src/engine/runtime/cityRun.ts'].filter((f) => found.includes(f)))
    expect(found).toContain('src/engine/runtime/cityRun.ts')
    expect(found.filter((f) => f !== 'src/engine/core/sim.ts' && f !== 'src/engine/runtime/cityRun.ts' && f !== 'src/engine/core/replay.ts')).toEqual([])
  })

  // spec: CITY-RUNTIME-R001.1
  it('the_simulation_worker_graph_holds_no_three_and_no_dom', () => {
    const files = graph(join(SRC, 'engine', 'runtime', 'sim.worker.ts'))
    const offenders: string[] = []
    for (const file of files) {
      const text = readFileSync(file, 'utf8')
      const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
      if (/from\s+['"]three(\/[^'"]*)?['"]/.test(code)) offenders.push(`${relative(ROOT, file)} imports three`)
      // A guarded `typeof window` read is fine; a bare DOM global is not.
      for (const name of ['document\\s*\\.', 'localStorage', 'sessionStorage', 'requestAnimationFrame', 'HTMLElement', 'HTMLCanvasElement']) {
        if (new RegExp(`(?<![\\w.'"])${name}`).test(code.replace(/typeof\s+\w+/g, ''))) offenders.push(`${relative(ROOT, file)} reads ${name}`)
      }
    }
    expect(offenders).toEqual([])
  })
})
