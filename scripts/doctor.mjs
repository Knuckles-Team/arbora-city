#!/usr/bin/env node
/**
 * `pnpm run doctor`: check the tools a browser suite needs and print the host record (CITY-PACKAGE-R014.3).
 * One line per check, `ok` or `FAIL`, then one JSON line with the host. Exit 0 when every check is ok, else 1.
 * The checks: the Node major version, the pnpm version, the installed Chromium, and a WebGL2 context under the
 * software flags of `scripts/software-gl.mjs`.
 */
// spec: CITY-PACKAGE-R014.3
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { hostRecord } from './host-record.mjs'
import { SOFTWARE_GL_ARGS } from './software-gl.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/**
 * Check the running Node against the `engines.node` floor, for example `>=22`.
 * @param {string} version - `process.versions.node`.
 * @param {string} range - The `engines.node` value.
 * @returns {{ ok: boolean, detail: string }}
 */
export function checkNode(version, range) {
  const floor = Number(/>=\s*(\d+)/.exec(range)?.[1] ?? Number.NaN)
  const major = Number(version.split('.')[0])
  return { ok: Number.isFinite(floor) && major >= floor, detail: `node ${version} (needs ${range})` }
}

/**
 * Check the running pnpm against the `packageManager` field, for example `pnpm@10.29.3`.
 * @param {string} version - The output of `pnpm -v`.
 * @param {string} packageManager - The `packageManager` value.
 * @returns {{ ok: boolean, detail: string }}
 */
export function checkPnpm(version, packageManager) {
  const want = packageManager.replace(/^pnpm@/, '')
  return { ok: version.trim() === want, detail: `pnpm ${version.trim()} (needs ${want})` }
}

async function browserCheck() {
  const executable = chromium.executablePath()
  if (!existsSync(executable)) return { ok: false, detail: 'chromium missing: run `pnpm exec playwright install chromium`', renderer: 'unknown' }
  const browser = await chromium.launch({ args: SOFTWARE_GL_ARGS })
  try {
    const page = await browser.newPage()
    const renderer = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2')
      if (!gl) return 'no-webgl'
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      return String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
    })
    return { ok: renderer !== 'no-webgl', detail: `webgl2 renderer: ${renderer}`, renderer }
  } finally {
    await browser.close()
  }
}

async function main() {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  const { execFileSync } = await import('node:child_process')
  const pnpmVersion = execFileSync('pnpm', ['-v'], { encoding: 'utf8' })
  const checks = [checkNode(process.versions.node, pkg.engines.node), checkPnpm(pnpmVersion, pkg.packageManager)]
  let renderer = 'unknown'
  try {
    const browser = await browserCheck()
    renderer = browser.renderer
    checks.push(browser)
  } catch (error) {
    checks.push({ ok: false, detail: `chromium failed to launch: ${String(error).split('\n')[0]}` })
  }
  for (const c of checks) console.log(`${c.ok ? 'ok  ' : 'FAIL'} ${c.detail}`)
  console.log(JSON.stringify(hostRecord(renderer)))
  if (checks.some((c) => !c.ok)) process.exitCode = 1
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
