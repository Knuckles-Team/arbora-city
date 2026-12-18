/**
 * @file devStop.test.ts
 * @description CITY-PACKAGE-R014.9: `pnpm run dev:stop` finds only this checkout's dev server.
 */
// spec: CITY-PACKAGE-R014.9
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { findDevServers, isDevServer } from '../../scripts/dev-stop.mjs'

describe('dev:stop', () => {
  // spec: CITY-PACKAGE-R014.9
  it('stops_only_this_checkouts_dev_server', () => {
    expect(isDevServer(['node', '/x/node_modules/.bin/../vite/bin/vite.js', '--config', 'vite.dev.config.ts'])).toBe(true)
    expect(isDevServer(['node', '/x/node_modules/vite/bin/vite.js', 'build', '-c', 'vite.lib.config.ts'])).toBe(false)
    expect(isDevServer(['node', 'server.js', '--config', 'vite.dev.config.ts'])).toBe(false)
    const empty = mkdtempSync(join(tmpdir(), 'dev-stop-'))
    try {
      expect(findDevServers(empty)).toEqual([])
    } finally {
      rmSync(empty, { recursive: true })
    }
    const pkg = JSON.parse(readFileSync(join(__dirname, '..', '..', 'package.json'), 'utf8')) as { scripts: Record<string, string> }
    expect(pkg.scripts['dev:stop']).toBe('node scripts/dev-stop.mjs')
  })
})
