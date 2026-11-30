/**
 * Shared helpers for the package suites: build once per test process and read
 * the built tree.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { REPO_ROOT } from './kit'

let built = false

/** Run `pnpm run build` once per process. Returns `null` when the build fails. */
export function ensureBuilt(): string | null {
  const dist = join(REPO_ROOT, 'dist')
  if (!built) {
    try {
      execFileSync('pnpm', ['run', 'build'], { cwd: REPO_ROOT, stdio: 'pipe' })
      built = true
    } catch {
      built = false
    }
  }
  if (!existsSync(join(dist, 'engine', 'index.js'))) {
    built = false
    return null
  }
  return dist
}

/** Every file under `dir`, as paths relative to it. */
export function walk(dir: string, base = dir): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path, base) : [path.slice(base.length + 1)]
  })
}
