/**
 * Shared helpers for the package suites: build once per test process and read
 * the built tree.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { REPO_ROOT } from './kit'

let built = false

const sleep = (ms: number): void => {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
}

/**
 * Run `pnpm run build` once per test run. Worker processes share one run id
 * (set by `tests/support/buildRun.ts`); the first to take the lock builds and
 * stamps `dist/` with the id, and the others wait and reuse it.
 */
export function ensureBuilt(): string {
  const dist = join(REPO_ROOT, 'dist')
  if (!built) {
    const run = process.env.CITY_TEST_RUN_ID
    const stamp = join(REPO_ROOT, 'node_modules', '.cache', 'city-build-run')
    const lock = `${stamp}.lock`
    mkdirSync(join(REPO_ROOT, 'node_modules', '.cache'), { recursive: true })
    const fresh = (): boolean => run !== undefined && existsSync(stamp) && readFileSync(stamp, 'utf8') === run
    const deadline = Date.now() + 600_000
    while (!fresh()) {
      try {
        mkdirSync(lock)
      } catch {
        if (Date.now() > deadline) throw new Error('timed out waiting for another worker to build the package')
        sleep(500)
        continue
      }
      try {
        if (!fresh()) {
          // The suite runs with NODE_ENV=test; a release build is a production build.
          execFileSync('pnpm', ['run', 'build'], { cwd: REPO_ROOT, stdio: 'pipe', env: { ...process.env, NODE_ENV: 'production' } })
          if (run === undefined) break
          writeFileSync(stamp, run)
        }
      } finally {
        rmSync(lock, { recursive: true, force: true })
      }
    }
    built = true
  }
  if (!existsSync(join(dist, 'engine', 'index.js'))) throw new Error('the build produced no dist/engine/index.js')
  return dist
}

/** Every file under `dir`, as paths relative to it. */
export function walk(dir: string, base = dir): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path, base) : [path.slice(base.length + 1)]
  })
}
