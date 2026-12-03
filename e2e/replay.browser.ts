/**
 * @file replay.browser.ts
 * @description CITY-RUNTIME-R002.7: the page records a run with `record=1` and
 * replays a bundle with `replay=<path>`.
 */
// spec: CITY-RUNTIME-R002.7
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page } from '@playwright/test'
import { openCity } from './support/openCity'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/** Serve `bundle` from `scenarios/` for the dev server, open the replay page and return its final state text. */
async function replayPage(page: Page, name: string, bundle: unknown): Promise<void> {
  writeFileSync(join(ROOT, 'scenarios', name), JSON.stringify(bundle))
  await page.goto(`/?source=demo&replay=${encodeURIComponent(`scenarios/${name}`)}`)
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
