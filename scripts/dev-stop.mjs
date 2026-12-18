#!/usr/bin/env node
/**
 * `pnpm run dev:stop`: stop every Vite dev server that runs from this checkout (CITY-PACKAGE-R014.9).
 * It reads `/proc`, so it needs no `pkill` or `pgrep`. It prints `stopped <n>` and exits 0, also when none ran.
 */
// spec: CITY-PACKAGE-R014.9
import { readdirSync, readFileSync, readlinkSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/**
 * Whether a command line is a dev server of `vite.dev.config.ts`.
 * @param {string[]} argv - The process arguments.
 * @returns {boolean}
 */
export function isDevServer(argv) {
  return argv.some((a) => /(^|\/)vite(\.js)?$/.test(a) || a.endsWith('vite/bin/vite.js')) && argv.includes('vite.dev.config.ts')
}

/**
 * The pids of the dev servers whose working directory is `root`.
 * @param {string} root - The checkout root.
 * @returns {number[]}
 */
export function findDevServers(root) {
  const found = []
  for (const name of readdirSync('/proc')) {
    if (!/^\d+$/.test(name) || Number(name) === process.pid) continue
    try {
      const argv = readFileSync(`/proc/${name}/cmdline`, 'utf8').split('\0').filter(Boolean)
      if (isDevServer(argv) && readlinkSync(`/proc/${name}/cwd`) === root) found.push(Number(name))
    } catch {
      // The process ended or belongs to another user.
    }
  }
  return found
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pids = findDevServers(ROOT)
  for (const pid of pids) process.kill(pid, 'SIGTERM')
  process.stdout.write(`stopped ${pids.length}\n`)
}
