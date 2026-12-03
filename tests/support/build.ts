/**
 * Shared helpers for the package suites: build once per test process and read
 * the built tree.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { REPO_ROOT } from './kit'

let built = false

/** Run `pnpm run build` once per process. */
export function ensureBuilt(): string {
  const dist = join(REPO_ROOT, 'dist')
  if (!built) {
    // The suite runs with NODE_ENV=test; a release build is a production build.
    execFileSync('pnpm', ['run', 'build'], { cwd: REPO_ROOT, stdio: 'pipe', env: { ...process.env, NODE_ENV: 'production' } })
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
