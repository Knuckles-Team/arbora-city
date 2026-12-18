/**
 * @file play.browser.ts
 * @description CITY-PACKAGE-R009.4: the play command drives a running game
 * against `pnpm dev`: observe, state, capture, console and stop.
 */
// spec: CITY-PACKAGE-R009.4
// spec: CITY-PACKAGE-R014.7
import { execFile } from 'node:child_process'
import { mkdtempSync, rmSync, statSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { startPlayServer } from '../scripts/play.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

const freePort = (): Promise<number> =>
  new Promise((resolve) => {
    const probe = createServer()
    probe.listen(0, '127.0.0.1', () => {
      const port = (probe.address() as { port: number }).port
      probe.close(() => resolve(port))
    })
  })

/** Run `node scripts/play.mjs <args>` and parse its one JSON line. */
function play(port: number, ...args: string[]): Promise<{ code: number; answer: any; stderr: string }> {
  return new Promise((resolve) => {
    execFile(process.execPath, [join(ROOT, 'scripts/play.mjs'), ...args], { env: { ...process.env, CITY_PLAY_PORT: String(port) } }, (err, stdout, stderr) => {
      const code = err ? Number((err as { code?: number }).code ?? 1) : 0
      resolve({ code, answer: stdout.trim() ? JSON.parse(stdout.trim()) : null, stderr })
    })
  })
}

// spec: CITY-PACKAGE-R009.4
test('play_command_observes_commands_and_captures', async ({ baseURL }) => {
  const port = await freePort()
  // A verb sent with no server exits 3.
  const down = await play(port, 'state')
  expect(down.code).toBe(3)
  expect(down.stderr).toContain('PLAY_SERVER_DOWN')

  const server = await startPlayServer({ url: `${baseURL}/?seed=7`, port })
  const dir = mkdtempSync(join(tmpdir(), 'city-play-'))
  try {
    // observe returns a tick (CITY-CONTROL-R004.1); until that method lands it answers HANDLE_METHOD_MISSING.
    const observed = await play(port, 'observe')
    if (observed.answer?.error === 'HANDLE_METHOD_MISSING') {
      expect(observed.answer).toEqual({ error: 'HANDLE_METHOD_MISSING', method: 'observe' })
      test.info().annotations.push({ type: 'planned', description: 'observe returns a tick once CITY-CONTROL-R004.1 lands' })
    } else {
      expect(observed.code).toBe(0)
      expect(typeof observed.answer.result.tick).toBe('number')
    }

    // state returns the snapshot.
    const state = await play(port, 'state')
    expect(state.code).toBe(0)
    expect(state.answer.result).toMatchObject({ source: 'demo', seed: 7 })

    // capture writes a non-empty PNG.
    const png = join(dir, 'city.png')
    const captured = await play(port, 'capture', png)
    expect(captured.code, captured.stderr).toBe(0)
    expect(statSync(png).size).toBeGreaterThan(0)

    // page saves the whole page; click and text address one element by CSS selector (CITY-PACKAGE-R014.7).
    const shot = join(dir, 'page.png')
    expect((await play(port, 'page', shot)).code).toBe(0)
    expect(statSync(shot).size).toBeGreaterThan(statSync(png).size)
    expect((await play(port, 'text', '.city-legend h2')).answer.result.text).toMatch(/legend/i)
    expect((await play(port, 'click', '.speed-btn[data-speed="2"]')).code).toBe(0)
    await expect.poll(async () => (await play(port, 'state')).answer.result.speed, { timeout: 10_000 }).toBe(2)
    const many = await play(port, 'text', '.speed-btn')
    expect(many.code).toBe(1)
    expect(many.answer).toMatchObject({ error: 'SELECTOR_NOT_UNIQUE', selector: '.speed-btn' })

    // A console error thrown on the page appears in `console` once.
    await play(port, 'console')
    await server.page.evaluate(() => {
      setTimeout(() => {
        throw new Error('play-probe-error')
      })
    })
    await expect
      .poll(async () => (await play(port, 'console')).answer.result.filter((m: { text: string }) => m.text.includes('play-probe-error')).length, {
        timeout: 10_000,
      })
      .toBe(1)
    const again = await play(port, 'console')
    expect(again.answer.result.filter((m: { text: string }) => m.text.includes('play-probe-error'))).toHaveLength(0)

    // stop exits 0 and closes the listener.
    const stopped = await play(port, 'stop')
    expect(stopped.code).toBe(0)
    await expect.poll(async () => (await play(port, 'state')).code).toBe(3)
  } finally {
    await server.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
