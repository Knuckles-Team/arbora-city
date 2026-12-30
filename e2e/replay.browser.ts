/**
 * @file replay.browser.ts
 * @description CITY-RUNTIME-R002.6: a browser run replays to the same digests
 * in Node, in every engine. CITY-RUNTIME-R002.7: the page records a run with
 * `record=1` and replays a bundle with `replay=<path>`.
 */
// spec: CITY-RUNTIME-R002.7
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'
import { openCity } from './support/openCity'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/** Serve `bundle` from `scenarios/` for the dev server, open the replay page and return its final state text. */
async function replayPage(page: Page, name: string, bundle: unknown): Promise<void> {
  writeFileSync(join(ROOT, 'scenarios', name), JSON.stringify(bundle))
  await page.goto(`/?source=demo&seed=7&replay=${encodeURIComponent(`scenarios/${name}`)}`)
  await expect(page.locator('.city-replay .badge')).toHaveText('REPLAY')
}

// spec: CITY-RUNTIME-R002.7
test('replay_param_replays_a_bundle_and_flags_a_divergent_one', async ({ page }) => {
  test.setTimeout(240_000)
  const handle = await openCity(page, { seed: 7, scenario: 'outage', speed: 4, time: '22:00', quality: 'low', extra: { record: '1' } })
  // Run past the critical alert and at least 5 digests.
  await expect.poll(async () => (await handle.getState()).tick, { timeout: 90_000 }).toBeGreaterThan(520)
  const [download] = await Promise.all([page.waitForEvent('download'), handle.dispatch({ type: 'exportBugReport' })])
  const path = await download.path()
  const bundle = JSON.parse(readFileSync(path, 'utf8'))
  expect(bundle.digests.length).toBeGreaterThanOrEqual(5)
  const stamp = Date.now()
  const names = [`.replay-ok-${stamp}.json`, `.replay-bad-${stamp}.json`, `.replay-live-${stamp}.json`]
  try {
    // A recorded outage run replays to Matched.
    await replayPage(page, names[0], bundle)
    await expect(page.locator('.city-replay-state')).toHaveText('Matched', { timeout: 120_000 })

    // A bundle with one altered input shows Diverged at the first digest after it.
    const altered = structuredClone(bundle)
    const entry = altered.inputLog.find((e: any) => e.kind === 'events' && e.payload.events.some((ev: any) => ev.attrs.severity === 'critical'))
    entry.payload.events = entry.payload.events.map((ev: any) => (ev.attrs.severity === 'critical' ? { ...ev, attrs: { ...ev.attrs, severity: 'info' } } : ev))
    const firstAfter = Math.ceil((entry.tick + 1) / 100) * 100
    await replayPage(page, names[1], altered)
    await expect(page.locator('.city-replay-state')).toHaveText('Diverged', { timeout: 120_000 })
    await expect(page.locator('.city-replay-detail')).toHaveText(`First divergent tick: ${firstAfter}`)

    // A live bundle refuses REPLAY_NEEDS_DEMO.
    await replayPage(page, names[2], { ...bundle, mode: 'live' })
    await expect(page.locator('.city-replay-state')).toHaveText('Refused')
    await expect(page.locator('.city-replay')).toHaveAttribute('data-code', 'REPLAY_NEEDS_DEMO')
  } finally {
    for (const name of names) rmSync(join(ROOT, 'scenarios', name), { force: true })
  }
})

// spec: CITY-RUNTIME-R002.6
/** The 60 s scripted input of test-spec T-015: one action at each simulation second mark. */
interface ReplayScript {
  /** Simulation ticks per second; a city tick is 50 ms of simulation time. */
  tickHz: number
  durationS: number
  inputs: { atS: number; action: { type: 'dispatch' } | { type: 'setActivity'; mode: 'quiet' | 'demo' } }[]
}

// spec: CITY-RUNTIME-R002.6
test('browser_run_replays_in_node', async ({ page }) => {
  // A CI software renderer saturates the page's main thread with fill work,
  // which slows every poll round-trip. The proof runs at a quarter-size
  // viewport (the simulation is viewport-blind: the worker steps fixed
  // ticks), which removes that load at its cause; the budgets stay those of
  // the 60 s scripted run.
  test.setTimeout(600_000)
  await page.setViewportSize({ width: 640, height: 360 })
  const script = JSON.parse(readFileSync(join(ROOT, 'e2e', 'fixtures', 'replay-input.json'), 'utf8')) as ReplayScript
  const handle = await openCity(page, { seed: 42, speed: 4, quality: 'low', extra: { record: '1' } })
  const tick = async (): Promise<number> => (await handle.getState()).tick
  const tickAt = (seconds: number): number => seconds * script.tickHz
  // Drive 60 s of scripted input: each action applies at its simulation second.
  for (const input of script.inputs) {
    await expect.poll(tick, { timeout: 120_000 }).toBeGreaterThanOrEqual(tickAt(input.atS))
    await handle.dispatch(input.action)
  }
  await expect.poll(tick, { timeout: 120_000 }).toBeGreaterThanOrEqual(tickAt(script.durationS))
  // Pause, then speed 4: the two clock entries the replay places exactly.
  await handle.dispatch({ type: 'setClock', action: 'pause' })
  await handle.dispatch({ type: 'setClock', action: 'speed', speed: 4 })
  const [download] = await Promise.all([page.waitForEvent('download'), handle.dispatch({ type: 'exportBugReport' })])
  const bundlePath = await download.path()
  const bundle = JSON.parse(readFileSync(bundlePath, 'utf8'))
  // The page posted one digest every 100 ticks across the run, from the boot tick on.
  expect(bundle.seed).toBe(42)
  expect(bundle.mode).toBe('demo')
  expect(bundle.digests.length).toBeGreaterThanOrEqual(tickAt(script.durationS) / 100)
  const digestTicks = bundle.digests.map((d: { tick: number }) => d.tick)
  expect(digestTicks).toEqual([...digestTicks].sort((a: number, b: number) => a - b))
  for (const tickOfDigest of digestTicks) expect(tickOfDigest % 100).toBe(0)
  // The scripted inputs are in the log, and so are the pause and the resume.
  const loggedInputs = bundle.inputLog.filter((e: { kind: string }) => e.kind === 'input').map((e: { payload: { action: { type: string } } }) => e.payload.action.type)
  for (const input of script.inputs) expect(loggedInputs).toContain(input.action.type)
  const clockSpeeds = bundle.inputLog.filter((e: { kind: string }) => e.kind === 'clock').map((e: { payload: { speed: number } }) => e.payload.speed)
  expect(clockSpeeds).toContain(0)
  expect(clockSpeeds[clockSpeeds.length - 1]).toBe(4)
  // `scripts/replay.mjs` replays the bundle in Node and exits 0 when every digest matches.
  if (!existsSync(join(ROOT, 'dist', 'engine', 'runtime', 'replay.js'))) {
    const built = spawnSync('pnpm', ['run', 'build'], { cwd: ROOT, stdio: 'inherit', timeout: 480_000 })
    expect(built.status, 'the engine build failed').toBe(0)
  }
  const result = spawnSync('node', [join(ROOT, 'scripts', 'replay.mjs'), bundlePath], { encoding: 'utf8', timeout: 480_000 })
  expect(result.status, result.stderr || undefined).toBe(0)
  expect(result.stdout.trim()).toBe(`MATCHED ${bundle.digests.length} digests`)
})
