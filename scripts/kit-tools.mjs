/**
 * Shared helpers for the scripts that download pinned authoring tools (CITY-KIT-R008, R023).
 */
// spec: CITY-KIT-R008
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/** The cache directory for downloaded authoring tools (outside the repository). */
export function cacheDir() {
  return process.env.KIT_TOOLS_CACHE ?? join(process.env.XDG_CACHE_HOME ?? join(homedir(), '.cache'), 'arbora-city-kit')
}

export const sha256Of = (buf) => createHash('sha256').update(buf).digest('hex')

/**
 * Download `lock.url` into the cache, check `lock.sha256`, and return the archive path.
 * Refuses `TOOL_DIGEST` { url, expected, actual } when the digest differs.
 */
export async function fetchPinned(lock, name, fetchImpl = fetch) {
  const dir = join(cacheDir(), name)
  mkdirSync(dir, { recursive: true })
  const file = join(dir, lock.url.split('/').pop())
  if (!existsSync(file)) {
    const res = await fetchImpl(lock.url)
    if (!res.ok) throw new Error(`TOOL_DOWNLOAD: ${lock.url} answered ${res.status}`)
    writeFileSync(file, Buffer.from(await res.arrayBuffer()))
  }
  const actual = sha256Of(readFileSync(file))
  if (actual !== lock.sha256) {
    rmSync(file)
    throw Object.assign(new Error(`TOOL_DIGEST: ${lock.url} expected ${lock.sha256} got ${actual}`), { code: 'TOOL_DIGEST' })
  }
  return file
}

