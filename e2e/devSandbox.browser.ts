/**
 * @file devSandbox.browser.ts
 * @description CITY-PACKAGE-R009: `pnpm dev:sandbox` launches the game on a
 * local micro Arbora and the page reaches a local connector through the dev
 * host. Needs the real `arbora-sandbox` CLI; the test never mocks it.
 */
// spec: CITY-PACKAGE-R009
import { spawn, spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const hasSandboxCli = spawnSync('arbora-sandbox', ['--help'], { stdio: 'ignore' }).error === undefined

// spec: CITY-PACKAGE-R009
test('sandbox_launch_reaches_a_local_connector', async ({ page }) => {
  test.skip(!hasSandboxCli, 'arbora-sandbox is not on PATH (install it with: uv tool install arbora); this suite never mocks the micro Arbora')
  test.setTimeout(300_000)
  const child = spawn(process.execPath, [join(ROOT, 'scripts/dev-sandbox.mjs'), '--no-open'], {
    cwd: ROOT,
    env: { ...process.env, CITY_DEV_PORT: '0', CITY_DEV_HOST_PORT: '0' },
  })
  try {
    const launch = await new Promise<{ page: string; arboraUrl: string; connectors: unknown[] }>((resolve, reject) => {
      let out = ''
      child.stdout.on('data', (chunk: Buffer) => {
        out += chunk.toString()
        const line = out.split('\n').find((l) => l.startsWith('{'))
        if (line) resolve(JSON.parse(line))
      })
      child.once('close', (code) => reject(new Error(`dev:sandbox exited ${code}`)))
    })
    expect(launch.connectors.length).toBeGreaterThan(0)
    await page.goto(launch.page)
    await page.waitForFunction(() => (window as any).arboraCityHandle?.getState().status === 'ready', undefined, { timeout: 120_000 })
    const state = await page.evaluate(() => (window as any).arboraCityHandle.getState())
    expect(state.source).toBe('arbora')
    await expect(page.getByText('LIVE', { exact: true })).toBeVisible()
  } finally {
    const closed = new Promise<number | null>((resolve) => child.once('close', resolve))
    child.kill('SIGTERM')
    expect(await closed).toBe(0)
  }
})
