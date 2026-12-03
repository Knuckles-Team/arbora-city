/**
 * @file scenarios.browser.ts
 * @description CITY-SOURCE-R011.5: every bundled scenario plays in the browser
 * through `openCity` at speed 4 and shows its forms.
 */
// spec: CITY-SOURCE-R011, CITY-SOURCE-R011.5
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { BUNDLED_SCENARIO_IDS } from '../src/embed/bundledScenarios'
import { openCity } from './support/openCity'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const scenario = (id: string): { duration_s: number; steps: { at_s: number; stream: string; entry: any }[] } =>
  JSON.parse(readFileSync(join(ROOT, 'scenarios', `${id}.json`), 'utf8'))

// spec: CITY-SOURCE-R011.5
test('every_bundled_scenario_plays_and_shows_its_forms', async ({ page }) => {
  test.setTimeout(900_000)
  for (const id of BUNDLED_SCENARIO_IDS) {
    const doc = scenario(id)
    const handle = await openCity(page, { seed: 42, scenario: id, speed: 4, quality: 'low' })
    expect((await handle.getState()).scenarioState).toBe('Playing')
    const ticks = Math.round(doc.duration_s * 20)
    const alerts = doc.steps.filter((s) => s.stream === 'events.list' && s.entry.kind === 'alert')
    const fires = alerts.filter((s) => s.entry.state === 'firing' && s.entry.attrs.severity !== 'info')
    if (fires.length > 0) {
      // The fire burns at its subject building from its step (CITY-MAPPING-R002.10) ...
      await expect.poll(async () => (await handle.getState()).burningBuildingIds.length, { timeout: 120_000 }).toBeGreaterThan(0)
    }
    await expect.poll(async () => (await handle.getState()).tick, { timeout: 300_000, intervals: [1000] }).toBeGreaterThanOrEqual(ticks)
    const end = await handle.getState()
    expect(end.scenarioState).toBe('Finished')
    // ... and is out at its end step.
    if (alerts.some((s) => s.entry.state === 'resolved')) expect(end.burningBuildingIds).toEqual([])
  }
  // The other forms of CITY-MAPPING-R002 and the DEMO badge of CITY-SOURCE-R006 are not in the scene state yet.
  test.skip(true, 'planned: the scene state carries only the alert fire of CITY-MAPPING-R002.10; the other forms and the DEMO badge (CITY-SOURCE-R006) are unbuilt')
})
